export type Lang = 'uz' | 'ru' | 'en';

export interface Phrase {
  /** Botga yoziladigan matn — natijasini parserning o'zi hisoblaydi. */
  text: string;
  note: string;
}

export interface TitledText {
  title: string;
  text: string;
}

export interface Content {
  lang: Lang;
  meta: { title: string; description: string; ogAlt: string };
  nav: { language: string; theme: string; panel: string };
  hero: { title: string; lead: string; openBot: string; openPanel: string; free: string };
  demo: { group: string; members: string; author: string; inputLabel: string; send: string; examples: string[]; note: string; failed: string; future: string };
  phrases: { title: string; lead: string; written: string; saved: string; rows: Phrase[]; expense: string; income: string };
  family: { title: string; lead: string; points: TitledText[] };
  reports: { title: string; lead: string; points: TitledText[]; chartTitle: string; sample: string; limit: string; bars: { icon: string; name: string; amount: number; limit?: number }[] };
  steps: { title: string; items: TitledText[] };
  faq: { title: string; items: { q: string; a: string }[] };
  final: { title: string; text: string };
  footer: { madeBy: string; site: string };
}
