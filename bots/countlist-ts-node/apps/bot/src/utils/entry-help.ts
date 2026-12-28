import { looksLikeEntryAttempt } from '@expense-tracker/shared';

const EXAMPLES =
  '• 50k taksi\n' +
  "• 15 000 so'm non\n" +
  '• +2 mln oylik (daromad)\n' +
  '• kecha 30k dori · 16 dekabr 24 ming avtobusga\n' +
  '• 6 marta 4 mingdan avtobusga';

export const GROUP_HELP = `🤔 Tushunmadim — yozilmadi. Summa va nimaga ketganini yozing:\n${EXAMPLES}`;

export const PRIVATE_HELP =
  "👋 Yozuvlar guruhda yuritiladi (o'zingiz uchun ham bitta guruh oching). Meni guruhga qo'shib, admin qiling va u yerda yozing:\n" +
  EXAMPLES;

export interface UnparsedContext {
  isPrivate: boolean;
  /** Xabar botning o'ziga qaratilgan: unga reply yoki @username bilan. */
  addressed: boolean;
}

/**
 * Yozuvga aylanmagan xabarga javob. Shaxsiy chatda doim javob beramiz; guruhda — faqat botga qaratilgan
 * yoki summa yozishga urinish bo'lsa: aks holda bot oiladagi har bir gapga javob qaytarardi.
 */
export function unparsedReply(text: string, ctx: UnparsedContext): string | null {
  if (ctx.isPrivate) return PRIVATE_HELP;
  return ctx.addressed || looksLikeEntryAttempt(text) ? GROUP_HELP : null;
}
