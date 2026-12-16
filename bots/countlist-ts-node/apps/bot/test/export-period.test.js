'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { exportRange, isExportPeriod } = require('../dist/utils/export-period');

const iso = (d) => (d ? d.toISOString().slice(0, 10) : null);

test('bu oy va shu yil', () => {
  const r = exportRange('m0', { year: 2026, month: 12, day: 16 });
  assert.deepEqual([iso(r.from), iso(r.to), r.tag], ['2026-12-01', '2027-01-01', '2026-12']);
  const y = exportRange('y0', { year: 2026, month: 12, day: 16 });
  assert.deepEqual([iso(y.from), iso(y.to), y.tag], ['2026-01-01', '2027-01-01', '2026']);
});

test("o'tgan oy yanvarda dekabrga o'tadi", () => {
  const r = exportRange('m1', { year: 2027, month: 1, day: 5 });
  assert.deepEqual([iso(r.from), iso(r.to), r.tag], ['2026-12-01', '2027-01-01', '2026-12']);
});

test('hammasi chegarasiz; noto\'g\'ri davr rad etiladi', () => {
  const r = exportRange('all', { year: 2026, month: 12, day: 16 });
  assert.equal(r.from, null);
  assert.equal(r.to, null);
  assert.ok(isExportPeriod('m1'));
  assert.ok(!isExportPeriod('clx0abc123'));
  assert.ok(!isExportPeriod(undefined));
});
