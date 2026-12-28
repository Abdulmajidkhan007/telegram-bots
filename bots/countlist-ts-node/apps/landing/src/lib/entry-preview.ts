// Paketning umumiy index'i emas, aynan kerakli modullar: index login-link orqali node `crypto` ni
// olib keladi, u brauzerda yo'q.
import type { Currency } from '../../../../packages/shared/src/types';
import { addDays, compareLocalDate, formatShortDate, localDateInTz } from '../../../../packages/shared/src/utils/date-token';
import type { LocalDate } from '../../../../packages/shared/src/utils/date-token';
import { formatAmount, parseQuickEntry } from '../../../../packages/shared/src/utils/expense-parser';
import { parseMultiEntry } from '../../../../packages/shared/src/utils/multi-entry';

const CATEGORY_ICONS: Record<string, string> = {
  'Oziq-ovqat': '🍕', Transport: '🚗', 'Uy-joy': '🏠', 'Kiyim-kechak': '👗', "Sog'liq": '💊', "Ta'lim": '📚',
  "Ko'ngilochar": '🎮', Texnologiya: '💻', Sayohat: '✈️', "Sovg'a": '🎁',
};

export interface EntryPreview {
  kind: 'expense' | 'income';
  amount: string;
  /** Yaxlitlanmagan: bot bir nechta yozuvni shunday ko'rsatadi ("27 000 so'm"). */
  exactAmount: string;
  description: string;
  /** Avtomatik topilgan kategoriya; topilmasa null. */
  category: string | null;
  /** "Bugun" / "Kecha" / "16.12" — botdagi kabi. */
  day: string;
  /** Matnda sana ko'rsatilganmi. */
  dated: boolean;
}

export type PreviewResult = { ok: true; entries: EntryPreview[] } | { ok: false; reason: 'future' | 'unknown' };

export function tashkentToday(now = new Date()): LocalDate {
  return localDateInTz(now, 'Asia/Tashkent');
}

function dayLabel(day: LocalDate, today: LocalDate): string {
  if (compareLocalDate(day, today) === 0) return 'Bugun';
  if (compareLocalDate(day, addDays(today, -1)) === 0) return 'Kecha';
  return formatShortDate(day, today);
}

function exactAmount(amount: number, currency: Currency): string {
  if (currency !== 'UZS') return formatAmount(amount, currency);
  return `${Math.round(amount).toString().replace(/\B(?=(\d{3})+$)/g, ' ')} so'm`;
}

/** Botdagi tartib bilan bir xil: avval bir nechta yozuv, keyin bitta. */
export function previewEntry(text: string, today: LocalDate): PreviewResult {
  const many = parseMultiEntry(text, today);
  const single = many ? null : parseQuickEntry(text, today);
  const parsed = many ?? single;
  if (!parsed) return { ok: false, reason: 'unknown' };
  if (!parsed.ok) return { ok: false, reason: 'future' };
  const entries = 'entries' in parsed ? parsed.entries : [parsed.entry];
  return {
    ok: true,
    entries: entries.map((e) => ({
      kind: e.kind,
      amount: formatAmount(e.amount, e.currency),
      exactAmount: exactAmount(e.amount, e.currency),
      description: e.description,
      category: e.categoryHint ? `${CATEGORY_ICONS[e.categoryHint] ?? '📦'} ${e.categoryHint}` : null,
      day: dayLabel(e.date ?? today, today),
      dated: e.date !== null,
    })),
  };
}

/** Bot javobining matni (apps/bot entry-format bilan bir xil ko'rinish). */
export function replyLines(result: Extract<PreviewResult, { ok: true }>, author: string): string[] {
  const [first] = result.entries;
  if (!first) return [];
  if (result.entries.length > 1) {
    return [
      `✅ ${result.entries.length} ta yozuv saqlandi`,
      ...result.entries.map((e) => `${e.kind === 'income' ? '➕ Kirim' : '🔴 Chiqim'}: ${e.exactAmount} — ${e.description}`),
      `📅 ${first.day}`,
    ];
  }
  const income = first.kind === 'income';
  return [
    `✅ ${income ? 'Daromad' : 'Xarajat'} yozildi`,
    `${income ? '➕' : '💵'} ${first.amount} — ${first.description}`,
    ...(income ? [] : [`🏷 ${first.category ?? '📦 Kategoriyasiz'}`]),
    `📅 ${first.day}`,
    `👤 ${author}`,
  ];
}
