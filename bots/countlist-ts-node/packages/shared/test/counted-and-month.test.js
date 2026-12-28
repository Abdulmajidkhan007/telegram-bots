'use strict';

// "6 marta 4 mingdan" (soni × narxi) va oy nomi bilan sana. Kompilyatsiya qilingan dist/ sinaladi.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseQuickEntry, parseMultiEntry, looksLikeEntryAttempt } = require('../dist');

const TODAY = { year: 2026, month: 12, day: 28 };
const entry = (text) => {
  const r = parseQuickEntry(text, TODAY);
  assert.ok(r && r.ok, `tahlil qilinmadi: ${text}`);
  return r.entry;
};
const day = (d, month, year = 2026) => ({ year, month, day: d });

test('soni × narxi: summa ko\'paytiriladi, izohda hisob ko\'rinadi', () => {
  const e = entry('6 marta 4 mingdan avtobusga');
  assert.equal(e.amount, 24_000);
  assert.equal(e.description, 'avtobusga (6×4 000)');
  assert.equal(e.categoryHint, 'Transport');
  assert.equal(e.date, null);
  assert.deepEqual([entry('6ta 4mingdan').amount, entry('6ta 4mingdan').description], [24_000, '6×4 000']);
  assert.equal(entry('6ta 4mingdan avtobusga').description, 'avtobusga (6×4 000)');
  assert.equal(entry('avtobusga 6 marta 4 mingdan').description, 'avtobusga (6×4 000)');
  assert.equal(entry('3 dona 2 500 dan non').amount, 7_500);
  assert.equal(entry("2 ta 1,5 mln so'mdan stul").amount, 3_000_000);
  assert.equal(entry('6 марта 4 мингдан автобус').amount, 24_000);
  assert.equal(entry('3 раза по 5 тыс кофе').description, 'кофе (3×5 000)');
  assert.deepEqual([entry('2 ta 5$dan kitob').amount, entry('2 ta 5$dan kitob').currency], [10, 'USD']);
  assert.equal(entry('+4 ta 100 mingdan dars').kind, 'income');
});

test('soni × narxi: sana va bir nechta yozuv bilan', () => {
  const e = entry('kecha 6 marta 4 mingdan avtobusga');
  assert.deepEqual([e.amount, e.date], [24_000, day(27, 12)]);
  const many = parseMultiEntry('6 marta 4 mingdan avtobusga, 31000ga non', TODAY);
  assert.deepEqual(many.entries.map((x) => x.amount), [24_000, 31_000]);
});

test('"dan" bo\'lmasa ko\'paytirilmaydi, mayda son xarajat emas', () => {
  assert.equal(entry('2 ta non 15000').amount, 15_000);
  assert.equal(parseQuickEntry('3 ta 5 dan', TODAY), null);
  assert.equal(parseQuickEntry('3 kishi keladi', TODAY), null);
});

test('oy nomi: o\'zbek lotin va kirill, rus', () => {
  for (const text of [
    '16 dekabr 24ming avtobusga', '16 dekabrda 24ming avtobusga', '16-dekabr kuni 24ming avtobusga',
    '24ming avtobusga 16 dekabr', '16 Dekabr 2026 24ming avtobusga', '16 dekabr 2026-yil 24ming avtobusga',
    '16 декабрь 24 минг avtobusga', '16 декабрда 24 минг avtobusga', '16 декабря 24 тыс avtobusga',
    '16 декабря 2026 года 24 тыс avtobusga',
  ]) {
    const e = entry(text);
    assert.deepEqual([e.amount, e.date, e.description], [24_000, day(16, 12), 'avtobusga'], text);
  }
  const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const ru = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  months.forEach((m, i) => assert.deepEqual(entry(`5 ${m} 10k non`).date, day(5, i + 1), m));
  ru.forEach((m, i) => assert.deepEqual(entry(`5 ${m} 10 тыс хлеб`).date, day(5, i + 1), m));
  assert.deepEqual(entry('5 sentyabr 10k non').date, day(5, 9));
});

test('oy nomi: yil chegarasi, kelajak, noto\'g\'ri kun', () => {
  assert.deepEqual(entry('30 dekabr 10k non').date, day(30, 12, 2025)); // hali kelmagan — o'tgan yil
  assert.deepEqual(parseQuickEntry('30 dekabr 2026-yil 10k non', TODAY), { ok: false, error: 'future' });
  assert.equal(parseQuickEntry('31 fevral 10k non', TODAY)?.entry?.date ?? null, null);
});

test('oy nomiga o\'xshagan so\'zlar va summalar sana emas', () => {
  assert.equal(entry('10 mayka 50000').date, null);
  assert.deepEqual([entry('16 dekabr 2030 non').amount, entry('16 dekabr 2030 non').date], [2030, day(16, 12)]);
  assert.deepEqual([entry('50 000 5 dekabr non').amount, entry('50 000 5 dekabr non').date], [50_000, day(5, 12)]);
});

test('looksLikeEntryAttempt: urinishga ha, oddiy gapga yo\'q', () => {
  for (const t of ['15 ming', '50000', '20 mingga', 'taksi 15 mingggg', "5000 so'm"]) assert.ok(looksLikeEntryAttempt(t), t);
  for (const t of ['salom', 'soat 5 da kelaman', '3 kishi keladi', 'через 5 минут', '+998 90 123 45 67', 'https://t.me/a/50000']) {
    assert.ok(!looksLikeEntryAttempt(t), t);
  }
});
