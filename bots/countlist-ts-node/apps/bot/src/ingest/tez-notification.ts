/**
 * Tez (to'lov ilovasi) bildirishnomasi → xarajat/daromad. Toza mantiq, tarmoq yo'q.
 *
 * Namuna (Android bildirishnoma matni):
 *   💸 4 000.00 uzs
 *   Beeline
 *   +998xxxxxxxxx
 *   Balans 7 778.00 uzs 🎁 Keshbek 40.00 uzs
 *
 * Birinchi summa — to'lov; "Balans"/"Keshbek" summalari to'lov emas.
 * Tanilmasa null — bot xabarni o'zgartirmasdan guruhga "qo'lda yozing" deb chiqaradi.
 */
export interface TezNotification {
  kind: 'expense' | 'income';
  amount: number;
  currency: 'UZS' | 'USD';
  merchant: string;
  balance: number | null;
  cashback: number | null;
}

const MONEY = String.raw`([+-]?)\s*(\d{1,3}(?:[   ]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(uzs|so['‘’]?m|сум|usd|\$)`;
const MONEY_RE = new RegExp(MONEY, 'i');
const INCOME_HINT = /(kirim|tushdi|tushum|qabul qilindi|to['‘’]ldirildi|пополн|зачисл|поступ)/i;
const PHONE_RE = /^\+?\d[\d\s()-]{8,}$/;
// O'tmagan to'lov: pul yechilmagan — xarajat emas.
export const FAILED_RE = /(amalga oshmadi|rad etildi|bekor qilindi|не выполнен|отклон|отмен)/i;
// O'z jamg'armasiga o'tkazma — pul o'zida qoladi, xarajat emas.
export const SAVINGS_RE = /jamg['‘’`]?arma|копилк|накоплен/i;
const SKIP_LINE = /^(balans|keshbek|cashback|баланс|кешбэк)\b/i;

function toNumber(intPart: string, frac?: string): number {
  const n = Number(intPart.replace(/[   ]/g, '') + (frac ? '.' + frac : ''));
  return Number.isFinite(n) ? n : NaN;
}

function labelled(text: string, label: RegExp): number | null {
  const m = new RegExp(label.source + String.raw`\s*:?\s*` + MONEY, 'i').exec(text);
  return m ? toNumber(m[2], m[3]) : null;
}

export function parseTezNotification(raw: string): TezNotification | null {
  const text = raw.replace(/\r/g, '').trim();
  if (!text) return null;
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // To'lov summasi: Balans/Keshbek qatoridan OLDINGI birinchi summa.
  let amountLine = -1;
  let m: RegExpExecArray | null = null;
  for (let i = 0; i < lines.length; i++) {
    if (SKIP_LINE.test(lines[i])) break;
    m = MONEY_RE.exec(lines[i]);
    if (m) { amountLine = i; break; }
  }
  if (!m || amountLine < 0) return null;

  const amount = toNumber(m[2], m[3]);
  if (!(amount > 0)) return null;
  const currency = /usd|\$/i.test(m[4]) ? 'USD' : 'UZS';
  const kind = m[1] === '+' || INCOME_HINT.test(text) ? 'income' : 'expense';

  // Oluvchi: summadan keyingi birinchi "oddiy" qator (telefon, balans emas).
  const merchant =
    lines.slice(amountLine + 1).find((l) => !PHONE_RE.test(l) && !SKIP_LINE.test(l) && !MONEY_RE.test(l)) ?? 'Tez';

  return {
    kind,
    amount,
    currency,
    merchant: merchant.replace(/\s+/g, ' ').slice(0, 60),
    balance: labelled(text, /(?:balans|баланс)/),
    cashback: labelled(text, /(?:keshbek|cashback|кешбэк)/),
  };
}

/** Mavjud tezkor kiritish parseri tushunadigan matn: "4000 Beeline" yoki "+4000 Beeline". */
export function toQuickEntryText(n: TezNotification): string {
  const sum = Number.isInteger(n.amount) ? String(n.amount) : n.amount.toFixed(2);
  return `${n.kind === 'income' ? '+' : ''}${sum}${n.currency === 'USD' ? '$' : ''} ${n.merchant}`;
}
