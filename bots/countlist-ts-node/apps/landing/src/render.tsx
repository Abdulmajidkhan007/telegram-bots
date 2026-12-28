import { renderToStaticMarkup } from 'react-dom/server';
import { BOT_URL, LANG_PATHS, SITE } from './config';
import { Header } from './components/Header';
import { Faq, Family, Final, Footer, Hero, Phrases, Reports, Steps } from './components/Sections';
import { en } from './content/en';
import { ru } from './content/ru';
import type { Content, Lang } from './content/types';
import { uz } from './content/uz';

const CONTENT: Record<Lang, Content> = { uz, ru, en };

function Page({ c }: { c: Content }) {
  return (
    <>
      <Header c={c} />
      <main>
        <Hero c={c} />
        <Phrases c={c} />
        <Family c={c} />
        <Reports c={c} />
        <Steps c={c} />
        <Faq c={c} />
        <Final c={c} />
      </main>
      <Footer c={c} />
    </>
  );
}

function structuredData(c: Content): string {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication', name: 'Countlist', url: SITE + LANG_PATHS[c.lang], sameAs: BOT_URL,
        applicationCategory: 'FinanceApplication', operatingSystem: 'Telegram', description: c.meta.description, inLanguage: c.lang,
        publisher: { '@type': 'Organization', name: 'NafiSoft', url: 'https://nafisoft.uz/' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: c.faq.items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };
  // "</script>" matn ichida uchrasa blokni yopib yubormasin.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// Birinchi bo'yoqdan OLDIN ishlaydi, aks holda qorong'i rejimda sahifa oq bo'lib miltillaydi.
// Kalit panel (/app) bilan bitta: bir joyda tanlangan rejim ikkalasida ham ishlaydi.
const THEME_SCRIPT = `try{var t=localStorage.getItem('theme')}catch(e){}
document.documentElement.classList.toggle('dark',t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches)`;

function Head({ c }: { c: Content }) {
  const url = SITE + LANG_PATHS[c.lang];
  return (
    <>
      <title>{c.meta.title}</title>
      <meta name="description" content={c.meta.description} />
      <link rel="canonical" href={url} />
      {(Object.keys(LANG_PATHS) as Lang[]).map((l) => <link key={l} rel="alternate" hrefLang={l} href={SITE + LANG_PATHS[l]} />)}
      <link rel="alternate" hrefLang="x-default" href={`${SITE}/`} />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <meta name="theme-color" content="#4338ca" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Countlist" />
      <meta property="og:title" content={c.meta.title} />
      <meta property="og:description" content={c.meta.description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE}/og-${c.lang}.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={c.meta.ogAlt} />
      <meta name="twitter:card" content="summary_large_image" />
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(c) }} />
    </>
  );
}

export function renderPage(lang: Lang): { head: string; body: string } {
  const c = CONTENT[lang];
  return { head: renderToStaticMarkup(<Head c={c} />), body: renderToStaticMarkup(<Page c={c} />) };
}
