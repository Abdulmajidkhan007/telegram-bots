'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseQuickEntry } = require('@expense-tracker/shared');
const { unparsedReply, GROUP_HELP, PRIVATE_HELP } = require('../dist/utils/entry-help');

const group = (addressed = false) => ({ isPrivate: false, addressed });

test('guruh: summa urinishi va botga qaratilgan xabar javobsiz qolmaydi', () => {
  assert.equal(unparsedReply('15 ming', group()), GROUP_HELP);
  assert.equal(unparsedReply('taksi 15 mingggg', group()), GROUP_HELP);
  assert.equal(unparsedReply('salom', group(true)), GROUP_HELP);
});

test('guruh: oddiy suhbatga aralashmaydi', () => {
  for (const t of ['salom', 'soat 5 da kelaman', '3 kishi keladi']) assert.equal(unparsedReply(t, group()), null, t);
});

test('shaxsiy chat: doim yo\'l ko\'rsatadi', () => {
  assert.equal(unparsedReply('salom', { isPrivate: true, addressed: false }), PRIVATE_HELP);
});

test('yordamdagi har bir misolni parser haqiqatan tushunadi', () => {
  const lines = GROUP_HELP.split('\n').filter((l) => l.startsWith('•')).flatMap((l) => l.slice(1).replace(/\(.*\)/, '').split('·'));
  assert.ok(lines.length >= 5);
  for (const l of lines) assert.ok(parseQuickEntry(l.trim(), { year: 2026, month: 12, day: 28 })?.ok, l);
});
