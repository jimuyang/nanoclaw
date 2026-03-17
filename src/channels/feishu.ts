import { Client, WSClient, EventDispatcher } from '@larksuiteoapi/node-sdk';

import { readEnvFile } from '../env.js';
import { logger } from '../logger.js';
import type {
  Channel,
  NewMessage,
  OnChatMetadata,
  OnInboundMessage,
} from '../types.js';
import { registerChannel, type ChannelOpts } from './registry.js';

const log = logger.child({ channel: 'feishu' });

class FeishuChannel implements Channel {
  name = 'feishu';
  private client: Client;
  private wsClient: WSClient;
  private connected = false;
  private onMessage: OnInboundMessage;
  private onChatMetadata: OnChatMetadata;
  private processedMsgIds = new Set<string>();

  constructor(opts: ChannelOpts & { appId: string; appSecret: string }) {
    this.onMessage = opts.onMessage;
    this.onChatMetadata = opts.onChatMetadata;
    this.client = new Client({ appId: opts.appId, appSecret: opts.appSecret });
    this.wsClient = new WSClient({
      appId: opts.appId,
      appSecret: opts.appSecret,
    });
  }

  async connect(): Promise<void> {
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

    // Strip leading @mention that Feishu prepends in group chats (e.g. "@_user_xxx ")
    content = content.replace(/^@\S+\s*/, '').trim();
    if (!content) return;

    const chatId = msg.chat_id as string;
    const chatJid = `${chatId}@feishu`;
    const isGroup = msg.chat_type === 'group';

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
  const env = readEnvFile(['FEISHU_APP_ID', 'FEISHU_APP_SECRET']);
  const appId = process.env.FEISHU_APP_ID ?? env.FEISHU_APP_ID;
  const appSecret = process.env.FEISHU_APP_SECRET ?? env.FEISHU_APP_SECRET;

  if (!appId || !appSecret) {
    log.debug(
      'Feishu channel skipped: FEISHU_APP_ID or FEISHU_APP_SECRET not set',
    );
    return null;
  }

  return new FeishuChannel({ ...opts, appId, appSecret });
});
