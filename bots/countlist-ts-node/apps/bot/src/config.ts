import * as dotenv from 'dotenv';
import { resolve } from 'path';
import { pickVoiceProvider } from './services/voice.service';
import { loadBillingConfig } from './services/billing.logic';

dotenv.config({ path: resolve(__dirname, '../../../.env') });

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export const config = {
  bot: {
    token: required('BOT_TOKEN'),
    webhookUrl: process.env.BOT_WEBHOOK_URL,
    adminId: process.env.ADMIN_TELEGRAM_ID && /^\d+$/.test(process.env.ADMIN_TELEGRAM_ID)
      ? BigInt(process.env.ADMIN_TELEGRAM_ID)
      : null,
  },
  database: {
    url: required('DATABASE_URL'),
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  api: {
    url: process.env.API_URL || 'http://localhost:3001',
  },
  // Ixtiyoriy: GEMINI_API_KEY yoki OPENAI_API_KEY. Ikkalasi ham bo'lmasa ovozli
  // xabarlar e'tiborsiz qoladi (ishga tushishda log'ga yoziladi).
  voice: pickVoiceProvider(process.env),
  // BILLING_ENABLED=1 bo'lmasa paketlar/limitlar butunlay o'chiq (standart).
  billing: loadBillingConfig(process.env),
  // Ixtiyoriy: telefondagi to'lov bildirishnomalari (MacroDroid → POST /ingest/notification).
  // INGEST_TOKEN bo'lmasa server ishga tushmaydi.
  ingest: {
    token: process.env.INGEST_TOKEN || '',
    port: parseInt(process.env.INGEST_PORT || '4320'),
    chatId: process.env.INGEST_CHAT_ID || '',
    ownerTelegramId: process.env.INGEST_OWNER_TELEGRAM_ID && /^\d+$/.test(process.env.INGEST_OWNER_TELEGRAM_ID)
      ? BigInt(process.env.INGEST_OWNER_TELEGRAM_ID)
      : null,
  },
  nodeEnv: process.env.NODE_ENV || 'development',
} as const;
