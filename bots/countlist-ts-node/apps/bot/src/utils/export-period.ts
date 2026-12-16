import { LocalDate } from '@expense-tracker/shared';

export type ExportPeriod = 'm0' | 'm1' | 'y0' | 'all';
export const EXPORT_PERIODS: readonly ExportPeriod[] = ['m0', 'm1', 'y0', 'all'];
export const EXPORT_PERIOD_LABELS: Record<ExportPeriod, string> = {
  m0: '📅 Bu oy', m1: "📅 O'tgan oy", y0: '🗓 Shu yil', all: '♾ Hammasi',
};

export function isExportPeriod(v: string | undefined): v is ExportPeriod {
  return !!v && (EXPORT_PERIODS as readonly string[]).includes(v);
}

export interface ExportRange {
  /** null — chegarasiz. Yozuv sanasi kunning 12:00 UTC si, shuning uchun 00:00 UTC chegara yetadi. */
  from: Date | null;
  to: Date | null;
  /** Fayl nomi qismi: 2026-12 / 2026 / hammasi. */
  tag: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Guruh vaqt mintaqasidagi "bugun" ga nisbatan davr chegaralari [from, to). */
export function exportRange(period: ExportPeriod, today: LocalDate): ExportRange {
  const { year, month } = today;
  switch (period) {
    case 'm0':
      return { from: new Date(Date.UTC(year, month - 1, 1)), to: new Date(Date.UTC(year, month, 1)), tag: `${year}-${pad(month)}` };
    case 'm1': {
      const y = month === 1 ? year - 1 : year;
      const m = month === 1 ? 12 : month - 1;
      return { from: new Date(Date.UTC(y, m - 1, 1)), to: new Date(Date.UTC(y, m, 1)), tag: `${y}-${pad(m)}` };
    }
    case 'y0':
      return { from: new Date(Date.UTC(year, 0, 1)), to: new Date(Date.UTC(year + 1, 0, 1)), tag: String(year) };
    case 'all':
      return { from: null, to: null, tag: 'hammasi' };
  }
}
