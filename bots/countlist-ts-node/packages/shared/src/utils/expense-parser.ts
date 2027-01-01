import { Currency, ExpenseParseResult } from '../types';
import { DateTokenError, LocalDate, extractDateToken } from './date-token';

const MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  ming: 1_000,
  мин: 1_000,
  минг: 1_000,
  тыс: 1_000,
  тысяч: 1_000,
  тысячи: 1_000,
  тысяча: 1_000,
  mln: 1_000_000,
  млн: 1_000_000,
  million: 1_000_000,
  milion: 1_000_000,
  mlrd: 1_000_000_000,
  миллиард: 1_000_000_000,
};

const CURRENCY_MAP: Record<string, Currency> = {
  som: 'UZS',
  "so'm": 'UZS',
  "so`m": 'UZS',
  'so‘m': 'UZS',
  'so’m': 'UZS',
  'soʻm': 'UZS',
  uzs: 'UZS',
  сум: 'UZS',
  usd: 'USD',
  dollar: 'USD',
  доллар: 'USD',
  '$': 'USD',
  eur: 'EUR',
  euro: 'EUR',
  евро: 'EUR',
  '€': 'EUR',
  rub: 'RUB',
  rubl: 'RUB',
  рубль: 'RUB',
  '₽': 'RUB',
};

// Qiymatlar packages/database/prisma/seed.ts dagi kategoriya NOMLARI bilan
// harfma-harf bir xil bo'lishi shart: bot kategoriyani name bo'yicha qidiradi,
// mos kelmasa xarajat kategoriyasiz saqlanadi (test shuni tekshiradi).
// Tartib muhim: birinchi mos kelgan kalit so'z yutadi.
const CATEGORY_KEYWORDS: Record<string, string> = {
  ovqat: 'Oziq-ovqat',
  taom: 'Oziq-ovqat',
  yeyish: 'Oziq-ovqat',
  non: 'Oziq-ovqat',
  "go'sht": 'Oziq-ovqat',
  gosht: 'Oziq-ovqat',
  sabzavot: 'Oziq-ovqat',
  meva: 'Oziq-ovqat',
  bozor: 'Oziq-ovqat',
  supermarket: 'Oziq-ovqat',
  "do'kon": 'Oziq-ovqat',
  mahsulot: 'Oziq-ovqat',
  qahva: 'Oziq-ovqat',
  choy: 'Oziq-ovqat',
  // "gaz" (Uy-joy) dan oldin turishi shart: "maGAZin" ichida "gaz" bor.
  magazin: 'Oziq-ovqat',
  transport: 'Transport',
  taksi: 'Transport',
  metro: 'Transport',
  avtobus: 'Transport',
  benzin: 'Transport',
  yoqilg: 'Transport',
  marshrutka: 'Transport',
  yandex: 'Transport',
  uber: 'Transport',
  telefon: 'Texnologiya',
  internet: 'Texnologiya',
  kompyuter: 'Texnologiya',
  remont: 'Uy-joy',
  ijara: 'Uy-joy',
  kvartira: 'Uy-joy',
  mebel: 'Uy-joy',
  kommunal: 'Uy-joy',
  elektr: 'Uy-joy',
  gaz: 'Uy-joy',
  suv: 'Uy-joy',
  uy: 'Uy-joy',
  kiyim: 'Kiyim-kechak',
  oyoq: 'Kiyim-kechak',
  poyabzal: 'Kiyim-kechak',
  "ko'ylak": 'Kiyim-kechak',
  kurtka: 'Kiyim-kechak',
  sumka: 'Kiyim-kechak',
  sport: 'Sport',
  gym: 'Sport',
  dori: "Sog'liq",
  kasalxona: "Sog'liq",
  shifoxona: "Sog'liq",
  klinika: "Sog'liq",
  shifokor: "Sog'liq",
  "o'qish": "Ta'lim",
  oqish: "Ta'lim",
  kurs: "Ta'lim",
  kitob: "Ta'lim",
  "ta'lim": "Ta'lim",
  talim: "Ta'lim",
  dars: "Ta'lim",
  repetitor: "Ta'lim",
  maktab: "Ta'lim",
  kino: "Ko'ngilochar",
  teatr: "Ko'ngilochar",
  konsert: "Ko'ngilochar",
  restoran: "Ko'ngilochar",
  cafe: "Ko'ngilochar",
  kafe: "Ko'ngilochar",
  sayohat: 'Sayohat',
  "sovg'a": "Sovg'a",
  sovga: "Sovg'a",
};

// Uzunrog'i oldin: "минг" "мин" dan, "тысяч" "тыс" dan oldin turmasa, regex
// qisqasini olib qolardi va "10 тысяч такси" 10 so'm deb yozilardi.
// Oxiridagi (?![\\p{L}]) — "k" "kitob" ning boshini ko'paytiruvchi deb olmasin.
const MULT_WORDS = 'mlrd|миллиард|million|milion|mln|млн|тысячи|тысяча|тысяч|тыс|минг|мин|ming|k';
const MULT = `(?:${MULT_WORDS})(?![\\p{L}])`;
// Apostrof turlari: ' ` ‘ ’ ʻ — telefon klaviaturalari har xil belgi qo'yadi.
const CUR = "so['`‘’ʻ]?m|uzs|usd|dollar|доллар|\\$|eur|euro|евро|€|rub|rubl|рубль|₽|сум";
const NUM = '\\d[\\d\\s,.]*';

// Summa valyuta va ko'paytiruvchisiz yozilganda (boshida ham, oxirida ham)
// shundan kichik son xarajat hisoblanmaydi: guruhdagi "soat 5", "xona 12" kabi gaplar yozilib
// qolmasin. 500 so'mdan kichik xarajat amalda bo'lmaydi.
const MIN_BARE_TRAILING_AMOUNT = 500;

/**
 * "1,5" -> 1.5 (o'nlik), "1,500,000" / "15 000" -> 1500000 (minglik ajratgich).
 * Avval vergul butunlay o'chirilardi va "1,5 mln" 15 mln bo'lib qolardi.
 */
function parseNumber(raw: string): number {
  const s = raw.replace(/\s/g, '');
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return parseFloat(s.replace(/[.,]/g, ''));
  return parseFloat(s.replace(',', '.'));
}

function build(
  rawAmount: string,
  multiplierKey: string | undefined,
  currencyKey: string | undefined,
  description: string,
): ExpenseParseResult | null {
  let amount = parseNumber(rawAmount);
  if (isNaN(amount)) return null;

  const mult = multiplierKey?.toLowerCase();
  if (mult && MULTIPLIERS[mult]) amount *= MULTIPLIERS[mult];
  if (amount <= 0) return null;

  const cur = currencyKey?.toLowerCase();
  const currency: Currency = cur && CURRENCY_MAP[cur] ? CURRENCY_MAP[cur] : 'UZS';

  const desc = description.trim().replace(/\s+(uchun|ga)$/i, '').trim();
  if (!desc) return null;
  // "10 ming" — izoh emas, ko'paytiruvchi: regex uni tashlab ketsa 10 so'm
  // "ming" nomli xarajat yozilardi.
  if (new RegExp(`^(?:${MULT}|${CUR})$`, 'iu').test(desc)) return null;

  return { amount, currency, description: desc, categoryHint: detectCategory(desc) };
}

export type TransactionKind = 'expense' | 'income';

export interface TransactionParseResult extends ExpenseParseResult {
  kind: TransactionKind;
}

// Boshidagi ishora: "- 10 ming taksiga" — xarajat, "+ 5 mln oylik" — daromad.
// Telefonlar "-" o'rniga tire (–, —) yoki minus (−) qo'yadi.
const SIGN_RE = /^([-−–—+])\s*(?=\d)/;

/**
 * Tezkor kiritish: istalgan xabardan tranzaksiya. Ishora bo'lmasa — xarajat
 * (eski xatti-harakat). Daromad faqat aniq "+" bilan — tasodifiy son daromad
 * bo'lib qolmasin.
 */
export function parseTransactionText(text: string): TransactionParseResult | null {
  const trimmed = text.trim();
  const sign = trimmed.match(SIGN_RE);
  const kind: TransactionKind = sign && sign[1] === '+' ? 'income' : 'expense';
  const parsed = parseAmountAndDescription(sign ? trimmed.slice(sign[0].length) : trimmed);
  return parsed ? { kind, ...parsed } : null;
}

/** Faqat xarajat (bazada daromad turi hali yo'q). "+" bilan yozilgan matn — null. */
export function parseExpenseText(text: string): ExpenseParseResult | null {
  const r = parseTransactionText(text);
  if (!r || r.kind !== 'expense') return null;
  const { kind: _kind, ...expense } = r;
  return expense;
}

// "6 marta 4 mingdan avtobusga", "6ta 4mingdan", "3 раза по 5 тыс кофе". "dan"/"по" shart:
// "2 ta non 15000" da 15 000 — jami summa bo'lishi mumkin, ko'paytirib yubormaymiz.
const COUNT_WORD = '(?:marta|ta|dona|марта|та|дона|раза?|шт(?:ук[иа]?)?)(?![\\p{L}])';
const UNIT_PRICE = `(${NUM})\\s*(${MULT_WORDS})?\\s*(${CUR})?`;
const COUNTED_RE = new RegExp(
  `^(.*?)(?<![\\p{L}\\d.,])(\\d{1,3})\\s*${COUNT_WORD}\\s*` +
    `(?:${UNIT_PRICE}\\s*(?:dan|дан)|по\\s+${UNIT_PRICE})(?![\\p{L}])(.*)$`,
  'iu',
);

/** 4000 → "4 000", 1.5 → "1.5" */
function groupDigits(n: number): string {
  const [int, frac] = String(n).split('.');
  return int.replace(/\B(?=(\d{3})+$)/g, ' ') + (frac ? `.${frac}` : '');
}

/** Soni × dona narxi. Izohga hisob qo'shiladi: "avtobusga (6×4 000)". */
function parseCounted(t: string): ExpenseParseResult | null {
  const m = COUNTED_RE.exec(t);
  if (!m) return null;
  const count = Number(m[2]);
  const [rawPrice, multKey, curKey] = m[3] ? m.slice(3, 6) : m.slice(6, 9);
  const price = parseNumber(rawPrice) * (multKey ? MULTIPLIERS[multKey] ?? 1 : 1);
  const amount = Math.round(count * price * 100) / 100;
  if (!(amount > 0)) return null;
  // Valyutasiz mayda son ("3 ta 5 dan") — boshqa yozuvlardagi kabi xarajat emas.
  if (!multKey && !curKey && amount < MIN_BARE_TRAILING_AMOUNT) return null;

  const note = `${count}×${groupDigits(price)}`;
  const what = `${m[1]} ${m[9]}`.replace(/\s+/g, ' ').trim();
  return {
    amount,
    currency: (curKey && CURRENCY_MAP[curKey]) || 'UZS',
    description: what ? `${what} (${note})` : note,
    categoryHint: detectCategory(what),
  };
}

// Imlo xatosi ("minggga") ham o'tsin, lekin "3 kishi" dagi "k" va "5 минут" dagi "мин" emas.
const ATTEMPT_RE = new RegExp(
  `\\d\\s*(?:${MULT_WORDS.split('|').filter((w) => w !== 'k' && w !== 'мин').join('|')}|${CUR}|(?:k|мин)(?![\\p{L}]))`,
  'iu',
);

/**
 * Tahlil qilinmagan matn summa yozishga urinishga o'xshaydimi. Guruhdagi oddiy gapga ("soat 5 da
 * kelaman") javob berilmasin, "taksi 15 minggga" kabi xato yozuv esa javobsiz qolmasin.
 */
export function looksLikeEntryAttempt(text: string): boolean {
  if (ATTEMPT_RE.test(text)) return true;
  // Telefon, karta raqami va havola summa emas.
  if (/https?:|\+?\d[\d\s()-]{8,}\d/iu.test(text)) return false;
  return (text.match(/\d[\d\s]*/g) ?? []).some((n) => Number(n.replace(/\s/g, '')) >= MIN_BARE_TRAILING_AMOUNT);
}

function parseAmountAndDescription(text: string): ExpenseParseResult | null {
  const t = text.toLowerCase().trim();

  const counted = parseCounted(t);
  if (counted) return counted;

  // 1) Summa boshida: "500000 so'm ovqatga", "2 mln remontga", "50k non"
  const lead = t.match(new RegExp(`^(${NUM})\\s*(${MULT})?\\s*(${CUR})?\\s+(.+)$`, 'iu'));
  if (lead) {
    const bare = !lead[2] && !lead[3];
    const r = build(lead[1], lead[2], lead[3], lead[4]);
    // Boshida ham xuddi oxiridagi kabi: "3 kishi keladi" 3 so'mlik xarajat emas.
    if (r && !(bare && r.amount < MIN_BARE_TRAILING_AMOUNT)) return r;
  }

  // 2) Summa oxirida: "taksi 15000", "remont uchun 2 mln", "kitob 10$"
  const trail = t.match(new RegExp(`^(.*?\\D)\\s*(${NUM})\\s*(${MULT})?\\s*(${CUR})?$`, 'iu'));
  if (trail) {
    const bare = !trail[3] && !trail[4];
    const r = build(trail[2], trail[3], trail[4], trail[1]);
    if (r && !(bare && r.amount < MIN_BARE_TRAILING_AMOUNT)) return r;
  }

  return null;
}

function detectCategory(description: string): string | undefined {
  const lower = description.toLowerCase();
  for (const [keyword, category] of Object.entries(CATEGORY_KEYWORDS)) {
    if (lower.includes(keyword)) return category;
  }
  return undefined;
}

export function formatAmount(amount: number, currency: Currency = 'UZS'): string {
  if (currency === 'UZS') {
    if (amount >= 1_000_000) {
      return `${(amount / 1_000_000).toFixed(1)} mln so'm`;
    }
    if (amount >= 1_000) {
      return `${(amount / 1_000).toFixed(0)}k so'm`;
    }
    return `${amount.toLocaleString()} so'm`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export interface QuickEntryResult extends TransactionParseResult {
  /** Matnda sana ko'rsatilgan bo'lsa ("kecha", "12.10"); aks holda null — hozir. */
  date: LocalDate | null;
}

export type QuickEntryParse =
  | { ok: true; entry: QuickEntryResult }
  | { ok: false; error: DateTokenError }
  | null;

/**
 * Tezkor kiritish: ishora + summa + izoh + ixtiyoriy sana. Sana so'zi summadan
 * oldin ajratiladi — aks holda "12.10 non 8000" dagi 12.10 summa bo'lib qolardi.
 * Sanali talqin summa topmasa, matn sanasiz qayta tekshiriladi ("kecha" so'zi
 * izohning o'zi bo'lishi mumkin emas, lekin "12.10" summa bo'lishi mumkin).
 */
export function parseQuickEntry(text: string, today: LocalDate): QuickEntryParse {
  const token = extractDateToken(text.trim(), today);
  if (token.date || token.error) {
    const parsed = parseTransactionText(token.text);
    if (parsed) {
      return token.error ? { ok: false, error: token.error } : { ok: true, entry: { ...parsed, date: token.date } };
    }
  }
  const plain = parseTransactionText(text);
  return plain ? { ok: true, entry: { ...plain, date: null } } : null;
}

/** Izohsiz summaga qo'yiladigan nom ("55 ming"). */
export const NO_NOTE = 'Izohsiz';

const BARE_RE = new RegExp(`^(${NUM})\\s*(${MULT})?\\s*(${CUR})?$`, 'iu');

/**
 * Faqat summa: "55ming", "kecha 10 ming", "+2 mln". Ko'paytiruvchi yoki valyuta shart: yolg'iz
 * "55000" kod yoki raqam bo'lishi mumkin. parseQuickEntry ga qo'shilmagan: ko'p yozuvli xabarda
 * izohsiz bo'lak alohida yozuv bo'lib ketmasin.
 */
export function parseBareAmount(text: string, today: LocalDate): QuickEntryParse {
  const token = extractDateToken(text.trim(), today);
  const t = token.text.trim();
  const sign = t.match(SIGN_RE);
  const m = (sign ? t.slice(sign[0].length) : t).match(BARE_RE);
  if (!m || (!m[2] && !m[3])) return null;
  const parsed = build(m[1], m[2], m[3], NO_NOTE);
  if (!parsed) return null;
  if (token.error) return { ok: false, error: token.error };
  return { ok: true, entry: { ...parsed, kind: sign?.[1] === '+' ? 'income' : 'expense', date: token.date } };
}

/**
 * "Humo 1,5 mln" → { name: "Humo", amount: 1500000 }. Hisob qo'shishda
 * boshlang'ich balans uchun. Nom harf registri saqlanadi (parser kichik
 * harfga o'tkazadi — hisob nomi uchun bu yaramaydi).
 */
export function splitTrailingAmount(text: string): { rest: string; amount: number | null } {
  const t = text.trim();
  const m = t.match(new RegExp(`^(.*?)\\s+(-?${NUM})\\s*(${MULT})?\\s*(?:${CUR})?$`, 'iu'));
  if (!m) return { rest: t, amount: null };
  const negative = m[2].startsWith('-');
  let amount = parseNumber(negative ? m[2].slice(1) : m[2]);
  if (isNaN(amount)) return { rest: t, amount: null };
  const mult = m[3]?.toLowerCase();
  if (mult && MULTIPLIERS[mult]) amount *= MULTIPLIERS[mult];
  return { rest: m[1].trim(), amount: negative ? -amount : amount };
}
