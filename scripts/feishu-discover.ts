// One-shot script: connect to Feishu and print the first message's chat_id
// Run: npx tsx scripts/feishu-discover.ts
import { Client, WSClient, EventDispatcher } from '@larksuiteoapi/node-sdk';
import { readEnvFile } from '../src/env.js';

const env = readEnvFile(['FEISHU_APP_ID', 'FEISHU_APP_SECRET']);
const appId = process.env.FEISHU_APP_ID ?? env.FEISHU_APP_ID;
const appSecret = process.env.FEISHU_APP_SECRET ?? env.FEISHU_APP_SECRET;

if (!appId || !appSecret) {
  console.error('FEISHU_APP_ID or FEISHU_APP_SECRET not set in .env');
  process.exit(1);
}

console.log('Connecting to Feishu via WebSocket...');
console.log('Please send any message to the bot in Feishu (group or DM).\n');

const wsClient = new WSClient({ appId, appSecret });

const dispatcher = new EventDispatcher({}).register({
  'im.message.receive_v1': async (data: Record<string, unknown>) => {
    const msg = data.message as Record<string, unknown>;
    const sender = data.sender as Record<string, unknown>;
    const senderId =
      (sender?.sender_id as Record<string, string> | undefined)?.open_id ??
      'unknown';
    console.log('\n========== Message Received ==========');
    console.log('chat_id    :', msg.chat_id);
    console.log('chat_type  :', msg.chat_type);
    console.log('sender     :', senderId);
    console.log('content    :', msg.content);
    console.log('mentions   :', JSON.stringify(msg.mentions, null, 2));
    console.log('\nFull raw data:');
    console.log(JSON.stringify(data, null, 2));
    console.log('\nUse this as your NanoClaw group JID:');
    console.log(`  ${msg.chat_id}@feishu`);
    console.log('======================================\n');
    process.exit(0);
  },
});

await wsClient.start({ eventDispatcher: dispatcher });
