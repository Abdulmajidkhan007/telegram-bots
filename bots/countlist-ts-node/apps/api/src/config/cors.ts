const ALLOWED_ORIGIN = 'https://countlist.nafisoft.uz';
const LOCALHOST_RE = /^https?:\/\/localhost(?::\d{1,5})?$/;

/** Origin'siz so'rov (curl, server, health tekshiruvi) — brauzer CORS'iga aloqasi yo'q, o'tadi. */
export function isAllowedOrigin(origin: string | undefined): boolean {
  return !origin || origin === ALLOWED_ORIGIN || LOCALHOST_RE.test(origin);
}
