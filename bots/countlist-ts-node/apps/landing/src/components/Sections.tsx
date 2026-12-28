import { BOT_URL, LANG_PATHS, PANEL_URL } from '../config';
import type { Content } from '../content/types';
import { previewEntry, tashkentToday } from '../lib/entry-preview';
import { formatAmount } from '../../../../packages/shared/src/utils/expense-parser';
import { ChatDemo } from './ChatDemo';
import { Logo } from './Header';

function BotButton({ c, className = '' }: { c: Content; className?: string }) {
  return (
    <a href={BOT_URL} className={`btn bg-coin px-6 text-night hover:brightness-95 ${className}`}>
      {c.hero.openBot}
    </a>
  );
}

export function Hero({ c }: { c: Content }) {
  return (
    <section className="hero text-white">
      <div className="wrap grid items-center gap-10 py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-16">
        <div>
          <h1 className="text-balance text-[clamp(2.1rem,5.2vw,3.5rem)] font-extrabold leading-[1.06] tracking-tight">{c.hero.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">{c.hero.lead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <BotButton c={c} />
            <a href={PANEL_URL} className="btn border border-white/50 px-6 hover:bg-white/10">{c.hero.openPanel}</a>
          </div>
          <p className="mt-4 text-white/80">{c.hero.free}</p>
        </div>
        <ChatDemo c={c} />
      </div>
    </section>
  );
}

export function Phrases({ c }: { c: Content }) {
  const today = tashkentToday();
  return (
    <section className="wrap band">
      <h2>{c.phrases.title}</h2>
      <p className="lead">{c.phrases.lead}</p>
      <div className="mt-8 hidden gap-6 border-b-2 border-ink pb-2 text-sm font-semibold text-muted md:grid md:grid-cols-2" aria-hidden="true">
        <span>{c.phrases.written}</span>
        <span>{c.phrases.saved}</span>
      </div>
      <ul className="mt-6 md:mt-0">
        {c.phrases.rows.map(({ text, note }) => {
          const r = previewEntry(text, today);
          const e = r.ok ? r.entries[0] : undefined;
          // Saytdagi misolni parser tushunmasa build yiqiladi — sahifa botga mos kelmay qolmasin.
          if (!e) throw new Error(`Misolni parser tushunmadi (${c.lang}): ${text}`);
          const income = e.kind === 'income';
          return (
            <li key={text} className="grid gap-x-6 gap-y-1 border-b border-line py-4 md:grid-cols-2 md:items-baseline">
              <div>
                <p className="text-xl font-semibold">{text}</p>
                <p className="text-muted">{note}</p>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <span className={`text-xl font-bold tabular-nums ${income ? 'text-emerald-700 dark:text-emerald-400' : ''}`}>
                  {income ? '+' : ''}{e.amount}
                </span>
                <span className="text-muted" lang="uz">
                  {[income ? c.phrases.income : c.phrases.expense, e.description, e.category, e.dated ? e.day : null].filter(Boolean).join(' · ')}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Family({ c }: { c: Content }) {
  return (
    <section className="bg-coin text-night">
      <div className="wrap band grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
        <div>
          <h2>{c.family.title}</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">{c.family.lead}</p>
        </div>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {c.family.points.map((p) => (
            <div key={p.title}>
              <dt className="text-xl font-bold leading-snug">{p.title}</dt>
              <dd className="mt-2 leading-relaxed">{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function CategoryChart({ c }: { c: Content }) {
  const max = Math.max(...c.reports.bars.flatMap((b) => [b.amount, b.limit ?? 0]));
  const pct = (n: number) => `${(n / max) * 100}%`;
  return (
    <figure className="rounded-3xl border border-line bg-panel p-6 sm:p-8">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xl font-bold">{c.reports.chartTitle}</span>
        <span className="text-sm text-muted">{c.reports.sample}</span>
      </figcaption>
      <ul className="mt-6 space-y-6">
        {c.reports.bars.map((b) => {
          const over = b.limit !== undefined && b.amount > b.limit;
          return (
            <li key={b.name}>
              <div className="flex flex-wrap justify-between gap-x-4">
                <span className="font-semibold">{b.icon} {b.name}</span>
                <span className="tabular-nums">
                  <b className={over ? 'text-red-700 dark:text-red-400' : ''}>{formatAmount(b.amount)}</b>
                  {b.limit !== undefined && <span className="text-muted"> / {c.reports.limit} {formatAmount(b.limit)}</span>}
                </span>
              </div>
              <div className="relative mt-2 h-4 rounded bg-field">
                <div className={`h-full rounded ${over ? 'bg-red-600' : 'bg-brand'}`} style={{ width: pct(b.amount) }} />
                {b.limit !== undefined && <span className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `calc(${pct(b.limit)} - 2px)` }} />}
              </div>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

export function Reports({ c }: { c: Content }) {
  return (
    <section className="wrap band">
      <h2>{c.reports.title}</h2>
      <p className="lead">{c.reports.lead}</p>
      <div className="mt-10 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <CategoryChart c={c} />
        <dl className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
          {c.reports.points.map((p) => (
            <div key={p.title}>
              <dt className="text-xl font-bold">{p.title}</dt>
              <dd className="mt-2 leading-relaxed text-muted">{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Steps({ c }: { c: Content }) {
  return (
    <section className="bg-panel">
      <div className="wrap band">
        <h2>{c.steps.title}</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {c.steps.items.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-lg font-bold text-white" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="pt-1.5 text-xl font-bold leading-snug">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Faq({ c }: { c: Content }) {
  return (
    <section className="wrap band grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
      <h2>{c.faq.title}</h2>
      <div className="border-t border-line">
        {c.faq.items.map(({ q, a }, i) => (
          <details key={q} open={i === 0} className="group border-b border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold">
              {q}
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="shrink-0 text-muted group-open:rotate-180">
                <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" />
              </svg>
            </summary>
            <p className="max-w-2xl pb-5 leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Final({ c }: { c: Content }) {
  return (
    <section className="hero text-white">
      <div className="wrap band flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2>{c.final.title}</h2>
          <p className="mt-3 text-lg text-white/85">{c.final.text}</p>
        </div>
        <BotButton c={c} />
      </div>
    </section>
  );
}

export function Footer({ c }: { c: Content }) {
  return (
    <footer className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 py-8 text-muted">
      <a href={LANG_PATHS[c.lang]} className="mr-auto text-ink"><Logo /></a>
      <span>{c.footer.madeBy}</span>
      <a href="https://nafisoft.uz/" className="link">{c.footer.site}</a>
      <a href={BOT_URL} className="link">@HISOBOTCHIM_BOT</a>
      <a href={PANEL_URL} className="link">{c.nav.panel}</a>
    </footer>
  );
}
