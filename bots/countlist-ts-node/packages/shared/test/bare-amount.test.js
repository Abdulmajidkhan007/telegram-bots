'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseBareAmount, parseQuickEntry, NO_NOTE } = require('../dist');

const TODAY = { year: 2026, month: 12, day: 28 };
const entry = (t) => parseBareAmount(t, TODAY)?.entry;

test('izohsiz summa: kopaytiruvchi yoki valyuta bilan', () => {
  for (const [t, amount, currency] of [
    ['55ming', 55_000, 'UZS'],
    ['10 ming', 10_000, 'UZS'],
    ['1,5 mln', 1_500_000, 'UZS'],
    ["15 000 so'm", 15_000, 'UZS'],
    ['10$', 10, 'USD'],
    ['50k', 50_000, 'UZS'],
  ]) {
    const e = entry(t);
    assert.deepEqual([e?.amount, e?.currency, e?.kind, e?.description], [amount, currency, 'expense', NO_NOTE], t);
  }
});

test('ishora va sana', () => {
  assert.equal(entry('+2 mln').kind, 'income');
  assert.equal(entry('- 10 ming').kind, 'expense');
  assert.deepEqual(entry('kecha 55ming').date, { year: 2026, month: 12, day: 27 });
});

test('yolgiz son, gap va izohli yozuv bu yerga tushmaydi', () => {
  for (const t of ['55000', '5', 'salom', 'soat 5', '0 ming', '+', '998901234567', '55ming meva', '10 ming kishi']) {
    assert.equal(parseBareAmount(t, TODAY), null, t);
  }
});

test('oddiy parser ozgarmagan: izohsiz summa unda null', () => {
  assert.equal(parseQuickEntry('10 ming', TODAY), null);
});
