import { Client, WSClient, EventDispatcher } from '@larksuiteoapi/node-sdk';

import { ASSISTANT_NAME } from '../config.js';
import { readEnvFile } from '../env.js';
import { logger } from '../logger.js';
import type {
  Channel,
  NewMessage,
  OnChatMetadata,
  OnInboundMessage,
} from '../types.js';
import { registerChannel, type ChannelOpts } from './registry.js';

// LOCAL: upstream's built-in logger has no .child() — fall back to root logger
const log = logger;

class FeishuChannel implements Channel {
  name = 'feishu';
  private client: Client;
  private wsClient: WSClient;
  private connected = false;
  private onMessage: OnInboundMessage;
  private onChatMetadata: OnChatMetadata;
  private processedMsgIds = new Set<string>();
  private botOpenId: string | null = null;

  constructor(
    opts: ChannelOpts & {
      appId: string;
      appSecret: string;
      botOpenId?: string;
    },
  ) {
    this.onMessage = opts.onMessage;
    this.onChatMetadata = opts.onChatMetadata;
    this.botOpenId = opts.botOpenId ?? null;
    this.client = new Client({ appId: opts.appId, appSecret: opts.appSecret });
    this.wsClient = new WSClient({
      appId: opts.appId,
      appSecret: opts.appSecret,
    });
  }

  async connect(): Promise<void> {
    if (this.botOpenId) {
      log.info(
        { botOpenId: this.botOpenId },
        'Using configured bot open_id for @mention detection',
      );
    } else {
      log.warn(
        'FEISHU_BOT_OPEN_ID not set; falling back to leading-mention heuristic',
      );
    }

    const dispatcher = new EventDispatcher({}).register({
      'im.message.receive_v1': async (data: Record<string, unknown>) => {
        try {
          await this.handleMessage(data);
        } catch (err) {
          log.error({ err }, 'Error handling Feishu message');
        }
      },
    });

    await this.wsClient.start({ eventDispatcher: dispatcher });
    this.connected = true;
    log.info('Feishu channel connected via WebSocket long connection');
  }

  private async handleMessage(data: Record<string, unknown>): Promise<void> {
    const msg = data.message as Record<string, unknown>;
    if (!msg) return;

    const msgId = msg.message_id as string;
    if (!msgId) return;

    // Deduplicate
    if (this.processedMsgIds.has(msgId)) return;
    this.processedMsgIds.add(msgId);
    if (this.processedMsgIds.size > 1000) {
      const first = this.processedMsgIds.values().next().value!;
      this.processedMsgIds.delete(first);
    }

    if (msg.message_type !== 'text') return;

    let content = '';
    try {
      const parsed = JSON.parse(msg.content as string) as { text?: string };
      content = (parsed.text ?? '').trim();
    } catch {
      return;
    }

    const chatId = msg.chat_id as string;
    const chatJid = `${chatId}@feishu`;
    const isGroup = msg.chat_type === 'group';

    // In group chats, only process messages where the bot is @mentioned.
    // Check the structured mentions array first (accurate), then fall back to
    // scanning the raw text for "@_user_<open_id>" (works even without botOpenId).
    if (isGroup) {
      type MentionEntry = { id?: { open_id?: string } };
      const mentions = msg.mentions as MentionEntry[] | undefined;
      let botMentioned = false;

      if (this.botOpenId && mentions?.length) {
        botMentioned = mentions.some((m) => m.id?.open_id === this.botOpenId);
      } else {
        // Fallback: any @_user_ mention at the start means the bot was addressed
        botMentioned = /^@_user_\S+/.test(content);
        if (mentions?.length) {
          log.info(
            { mentions: mentions.map((m) => m.id?.open_id) },
            'Group message mentions — set FEISHU_BOT_OPEN_ID to one of these',
          );
        }
      }

      if (!botMentioned) return;
    }

    // Resolve all @_user_<N> placeholders to @<name> via the mentions array.
    // Trigger detection (index.ts) does a contains-check on @<ASSISTANT_NAME>,
    // so the bot's own mention is preserved here like any other user's.
    type MentionEntry = {
      key?: string;
      id?: { open_id?: string };
      name?: string;
    };
    const mentionMap = new Map<string, MentionEntry>();
    for (const m of (msg.mentions as MentionEntry[] | undefined) ?? []) {
      if (m.key) mentionMap.set(m.key, m);
    }
    content = content
      .replace(/@_user_\S+/g, (token) => {
        const m = mentionMap.get(token);
        return m?.name ? `@${m.name}` : '';
      })
      .replace(/\s+/g, ' ')
      .trim();
    if (!content) return;

    // create_time can be seconds (10 digits) or milliseconds (13 digits)
    const createTimeRaw = msg.create_time as string;
    const createTimeMs =
      createTimeRaw.length <= 10
        ? parseInt(createTimeRaw) * 1000
        : parseInt(createTimeRaw);
    const timestamp = new Date(createTimeMs).toISOString();

    const sender = data.sender as Record<string, unknown>;
    const senderId =
      (sender?.sender_id as Record<string, string> | undefined)?.open_id ??
      'unknown';
    const senderJid = `${senderId}@feishu`;

    this.onChatMetadata(chatJid, timestamp, undefined, 'feishu', isGroup);

    const message: NewMessage = {
      id: msgId,
      chat_jid: chatJid,
      sender: senderJid,
      sender_name: senderId,
      content,
      timestamp,
      is_from_me: false,
      is_bot_message: false,
    };

    log.debug({ chatJid, content: content.slice(0, 80) }, 'Received message');
    this.onMessage(chatJid, message);
  }

  async sendMessage(jid: string, text: string): Promise<void> {
    const chatId = jid.endsWith('@feishu') ? jid.slice(0, -7) : jid;

    // If the agent output is a Feishu message spec JSON (has msg_type), send it directly
    if (text.trimStart().startsWith('{')) {
      try {
        const spec = JSON.parse(text.trim()) as {
          msg_type: string;
          content: unknown;
        };
        if (spec.msg_type && spec.content !== undefined) {
          await this.client.im.message.create({
            params: { receive_id_type: 'chat_id' },
            data: {
              receive_id: chatId,
              msg_type: spec.msg_type,
              content: JSON.stringify(spec.content),
            },
          });
          return;
        }
      } catch {
        // Not valid JSON, fall through to plain text
      }
    }

    // Auto-wrap structured Markdown (contains # headings) as interactive card
    if (/(?:^|\n)#+\s/.test(text)) {
      await this.client.im.message.create({
        params: { receive_id_type: 'chat_id' },
        data: {
          receive_id: chatId,
          msg_type: 'interactive',
          content: JSON.stringify({
            schema: '2.0',
            body: { elements: [{ tag: 'markdown', content: text }] },
          }),
        },
      });
      return;
    }

    // Feishu text limit is 4000 chars
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += 4000) {
      chunks.push(text.slice(i, i + 4000));
    }

    for (const chunk of chunks) {
      await this.client.im.message.create({
        params: { receive_id_type: 'chat_id' },
        data: {
          receive_id: chatId,
          msg_type: 'text',
          content: JSON.stringify({ text: chunk }),
        },
      });
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  ownsJid(jid: string): boolean {
    return jid.endsWith('@feishu');
  }

  async disconnect(): Promise<void> {
    this.connected = false;
    log.info('Feishu channel disconnected');
  }
}

registerChannel('feishu', (opts: ChannelOpts) => {
  const env = readEnvFile([
    'FEISHU_APP_ID',
    'FEISHU_APP_SECRET',
    'FEISHU_BOT_OPEN_ID',
  ]);
  const appId = process.env.FEISHU_APP_ID ?? env.FEISHU_APP_ID;
  const appSecret = process.env.FEISHU_APP_SECRET ?? env.FEISHU_APP_SECRET;
  const botOpenId = process.env.FEISHU_BOT_OPEN_ID ?? env.FEISHU_BOT_OPEN_ID;

  if (!appId || !appSecret) {
    log.debug(
      'Feishu channel skipped: FEISHU_APP_ID or FEISHU_APP_SECRET not set',
    );
    return null;
  }

  return new FeishuChannel({ ...opts, appId, appSecret, botOpenId });
});
