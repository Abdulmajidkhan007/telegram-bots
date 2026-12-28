import { LANG_LABELS, LANG_PATHS, PANEL_URL } from '../config';
import type { Content, Lang } from '../content/types';

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold">
      <img src="/favicon.svg" alt="" width="32" height="32" />
      Countlist
    </span>
  );
}

export function Header({ c }: { c: Content }) {
  return (
    <header className="sticky top-0 z-10 bg-page/95 backdrop-blur-sm border-b border-line">
      <div className="wrap flex h-16 items-center gap-2 sm:gap-4">
        <a href={LANG_PATHS[c.lang]} className="mr-auto rounded-lg">
          <Logo />
        </a>
        <nav aria-label={c.nav.language} className="flex">
          {(Object.keys(LANG_PATHS) as Lang[]).map((lang) => (
            <a
              key={lang}
              href={LANG_PATHS[lang]}
              hrefLang={lang}
              lang={lang}
              title={LANG_LABELS[lang]}
              aria-label={LANG_LABELS[lang]}
              aria-current={lang === c.lang ? 'page' : undefined}
              className="grid h-11 min-w-10 place-items-center rounded-lg px-2 text-sm font-semibold text-muted hover:text-ink aria-[current=page]:bg-field aria-[current=page]:text-ink"
            >
              {lang === 'uz' ? "O'z" : lang === 'ru' ? 'Ру' : 'En'}
            </a>
          ))}
        </nav>
        <button
          type="button"
          id="theme-toggle"
          aria-label={c.nav.theme}
          title={c.nav.theme}
          className="grid h-11 w-11 place-items-center rounded-lg text-muted hover:text-ink"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
          </svg>
        </button>
        <a href={PANEL_URL} className="btn hidden border border-line hover:bg-field sm:inline-flex">
          {c.nav.panel}
        </a>
      </div>
    </header>
  );
}
