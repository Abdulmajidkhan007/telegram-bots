import type { Content } from '../content/types';
import { previewEntry, replyLines, tashkentToday } from '../lib/entry-preview';

/** Boshlang'ich holat HTML'da tayyor turadi; client.ts forma yuborilganda shu bloklarni yangilaydi. */
export function ChatDemo({ c }: { c: Content }) {
  const sample = c.demo.examples[0] ?? '';
  const result = previewEntry(sample, tashkentToday());
  if (!result.ok) throw new Error(`Namuna matnni parser tushunmadi (${c.lang}): ${sample}`);

  return (
    <div className="mx-auto w-full max-w-md rounded-[28px] bg-panel p-3 text-ink shadow-[0_24px_60px_-20px_rgba(10,6,50,.55)]">
      <div className="flex items-center gap-3 px-3 py-2">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-coin text-xl" aria-hidden="true">🏠</span>
        <div>
          <p className="font-semibold leading-tight">{c.demo.group}</p>
          <p className="text-sm text-muted">{c.demo.members}</p>
        </div>
      </div>
      <div className="mt-2 flex min-h-[17.5rem] flex-col justify-end gap-3 rounded-2xl bg-field p-3" aria-live="polite">
        <p id="demo-text" className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-white [overflow-wrap:anywhere]">
          {sample}
        </p>
        <div className="mr-auto max-w-[92%] rounded-2xl rounded-bl-md bg-panel px-4 py-3">
          <p className="mb-1 text-sm font-semibold text-brand dark:text-coin">Countlist</p>
          <p id="demo-reply" lang="uz" className="whitespace-pre-line leading-relaxed [overflow-wrap:anywhere]">
            {replyLines(result, c.demo.author).join('\n').replace(/(\d) (\d{3})/g, '$1\u00a0$2')}
          </p>
        </div>
      </div>
      <form
        id="demo-form"
        className="mt-3 flex gap-2"
        data-author={c.demo.author}
        data-failed={c.demo.failed}
        data-future={c.demo.future}
      >
        <label htmlFor="demo-input" className="sr-only">{c.demo.inputLabel}</label>
        <input
          id="demo-input"
          maxLength={120}
          autoComplete="off"
          placeholder={c.demo.inputLabel}
          className="h-12 w-full min-w-0 rounded-xl border border-line bg-page px-4 text-base placeholder:text-muted"
        />
        <button type="submit" aria-label={c.demo.send} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand text-white">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12 20 4l-5 16-4-6z" fill="currentColor" /></svg>
        </button>
      </form>
      <div className="mt-2 flex flex-wrap gap-2">
        {c.demo.examples.map((text) => (
          <button key={text} type="button" data-example={text} className="min-h-11 rounded-xl border border-line px-3 text-sm hover:bg-field">
            {text}
          </button>
        ))}
      </div>
      <p className="px-1 pb-1 pt-3 text-sm text-muted">{c.demo.note}</p>
    </div>
  );
}
