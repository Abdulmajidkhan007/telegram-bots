import { createServer, IncomingMessage } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { Telegram } from 'telegraf';
import { ExpenseService } from '../services/expense.service';
import { EntryUi } from '../handlers/entry.handler';
import { groupTimeZone } from '../utils/group-time';
import { logger } from '../utils/logger';
import { FAILED_RE, SAVINGS_RE, parseTezNotification, toQuickEntryText } from './tez-notification';

/**
 * Telefondan (MacroDroid) to'lov bildirishnomasi:
 *   POST /ingest/notification
 *   X-Ingest-Token: <INGEST_TOKEN>
 *   body: {"text": "..."} yoki oddiy matn
 * Faqat 127.0.0.1 da tinglaydi — tashqaridan Cloudflare tunnel orqali.
 */
export interface IngestDeps {
  token: string;
  port: number;
  chatId: string;
  ownerTelegramId: bigint | null;
  prisma: PrismaClient;
  expenseService: ExpenseService;
  entryUi: EntryUi;
  telegram: Telegram;
}

const MAX_BODY = 4096;
const DEDUPE_MS = 6 * 60 * 60 * 1000;

function tokenOk(given: string | undefined, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('katta')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function extractText(body: string): string {
  const t = body.trim();
  if (t.startsWith('{')) {
    try {
      const j = JSON.parse(t) as { text?: unknown };
      return typeof j.text === 'string' ? j.text.trim() : '';
    } catch {
      return t;
    }
  }
  return t;
}

/** Guruhga chiqadigan matnda telefon raqamlari yashiriladi. */
const maskPhones = (s: string) => s.replace(/\+?\d[\d\s-]{8,}\d/g, (m) => m.slice(0, 4) + '•••' + m.slice(-2));

export function startIngestServer(d: IngestDeps): void {
  if (!d.chatId || !d.ownerTelegramId) {
    logger.error('Ingest: INGEST_CHAT_ID va INGEST_OWNER_TELEGRAM_ID kerak — server ishga tushmadi');
    return;
  }

  async function handle(text: string): Promise<{ status: number; body: string }> {
    const group = await d.prisma.group.findUnique({ where: { telegramId: BigInt(d.chatId) } });
    const user = await d.prisma.user.findUnique({ where: { telegramId: d.ownerTelegramId! } });
    if (!group || !user) return { status: 503, body: "guruh yoki foydalanuvchi topilmadi (botga guruhda /start)" };

    const dup = await d.prisma.expense.findFirst({
      where: { groupId: group.id, rawText: text, createdAt: { gte: new Date(Date.now() - DEDUPE_MS) } },
      select: { id: true },
    });
    if (dup) return { status: 200, body: 'takror' };

    if (FAILED_RE.test(text)) return { status: 200, body: 'otmagan tolov' };
    if (SAVINGS_RE.test(text)) return { status: 200, body: 'jamgarma' };

    const n = parseTezNotification(text);
    if (!n) {
      await d.telegram.sendMessage(d.chatId, `📲 Bildirishnoma tanilmadi — kerak bo'lsa qo'lda yozing:\n\n${maskPhones(text)}`);
      return { status: 202, body: 'tanilmadi' };
    }

    const res = await d.expenseService.createFromText({
      rawText: text,
      entryText: toQuickEntryText(n),
      userId: user.id,
      groupId: group.id,
      timeZone: groupTimeZone(group.timezone),
    });
    if (!res || !res.ok) {
      await d.telegram.sendMessage(d.chatId, `📲 Yozib bo'lmadi — qo'lda yozing:\n\n${maskPhones(text)}`);
      return { status: 202, body: 'yozilmadi' };
    }

    const extra = [n.balance !== null ? `qoldiq ${n.balance.toLocaleString('ru-RU')}` : '', n.cashback ? `keshbek ${n.cashback}` : '']
      .filter(Boolean)
      .join(' · ');
    const prefix = `📲 Tez${extra ? ` (${extra})` : ''}\n${n.kind === 'income' ? 'Qayerdan keldi?' : 'Bu nima edi?'} Kategoriyani tanlang 👇\n✏️ Sabab: shu xabarga reply qilib yozing\n\n`;
    await d.entryUi.postNew(d.telegram, d.chatId, group.id, group.timezone, res.expense.id, prefix);
    return { status: 201, body: 'yozildi' };
  }

  const server = createServer(async (req, res) => {
    const send = (status: number, body: string) => {
      res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(body);
    };
    if (req.method === 'GET' && req.url === '/ingest/health') return send(200, 'ok');
    if (req.method !== 'POST' || req.url !== '/ingest/notification') return send(404, 'yo\'q');
    if (!tokenOk(req.headers['x-ingest-token'] as string | undefined, d.token)) return send(401, 'token');
    try {
      const text = extractText(await readBody(req));
      if (!text) return send(400, "matn bo'sh");
      const r = await handle(text);
      send(r.status, r.body);
    } catch (err) {
      logger.error('Ingest xatosi:', err);
      send(500, 'xato');
    }
  });
  server.listen(d.port, '127.0.0.1', () => logger.info(`Ingest: 127.0.0.1:${d.port}/ingest/notification`));
}
