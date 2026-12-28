'use strict';

// Tez bildirishnomasini o'qish — toza mantiq. Ishga tushirish: npm test.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { FAILED_RE, SAVINGS_RE, parseTezNotification, toQuickEntryText } = require('../dist/ingest/tez-notification');

const BEELINE = '💸 4 000.00 uzs\nBeeline\n+998900000000\nBalans 7 778.00 uzs 🎁 Keshbek 40.00 uzs';
const UMS = '💸 4 000.00 uzs\nUMS\n+998900000000\nBalans 2 838.00 uzs 🎁 Keshbek 40.00 uzs';

test("to'lov: summa, oluvchi, balans, keshbek", () => {
  assert.deepEqual(parseTezNotification(BEELINE), {
    kind: 'expense', amount: 4000, currency: 'UZS', merchant: 'Beeline', balance: 7778, cashback: 40,
  });
  assert.equal(parseTezNotification(UMS).merchant, 'UMS');
  assert.equal(parseTezNotification(UMS).balance, 2838);
});

test("balans va keshbek to'lov summasi deb olinmaydi", () => {
  assert.equal(parseTezNotification('Balans 7 778.00 uzs 🎁 Keshbek 40.00 uzs'), null);
});

test("telefon raqami oluvchi bo'lmaydi; oluvchi yo'q bo'lsa 'Tez'", () => {
  assert.equal(parseTezNotification('💸 12 500.00 uzs\n+998900000000').merchant, 'Tez');
});

test('katta summa va bo\'sh joysiz yozuv', () => {
  assert.equal(parseTezNotification('💸 1 250 000.00 uzs\nKorzinka').amount, 1250000);
  assert.equal(parseTezNotification('💸 15000 uzs\nYandex Go').amount, 15000);
});

test('daromad: + belgisi yoki kirim so\'zi', () => {
  assert.equal(parseTezNotification('+ 200 000.00 uzs\nKartaga\nBalans 210 000.00 uzs').kind, 'income');
  assert.equal(parseTezNotification('Hisob to\'ldirildi\n50 000.00 uzs').kind, 'income');
});

test('tanilmagan matn → null', () => {
  assert.equal(parseTezNotification(''), null);
  assert.equal(parseTezNotification('Yangi aksiya! Keshbek 5%'), null);
});

test('tezkor kiritish matni', () => {
  assert.equal(toQuickEntryText(parseTezNotification(BEELINE)), '4000 Beeline');
  assert.equal(toQuickEntryText(parseTezNotification('+ 200 000.00 uzs\nKartaga')), '+200000 Kartaga');
});

test('boshqa emoji, ruscha Баланс, telefonsiz oluvchi', () => {
  const a = parseTezNotification('💊 184 000.00 uzs\nOOO MUMIYO ORIGINA\nBalans 17 898.00 uzs');
  assert.equal(a.amount, 184000);
  assert.equal(a.merchant, 'OOO MUMIYO ORIGINA');
  assert.equal(a.balance, 17898);
  const b = parseTezNotification('💸 16 000.00 uzs\nSHAMSUTDINOV SHERZOD\nБаланс 840.00 uzs');
  assert.equal(b.amount, 16000);
  assert.equal(b.balance, 840);
});

test("o'tmagan to'lov tanib olinadi", () => {
  assert.ok(FAILED_RE.test('🚫 -35 990uzs to‘lov amalga oshmadi\nTelegram'));
  assert.ok(!FAILED_RE.test('💸 4 000.00 uzs\nBeeline\nBalans 7 778.00 uzs'));
});

test("jamg'armaga o'tkazma tanib olinadi", () => {
  assert.ok(SAVINGS_RE.test('💸 15 000.00 uzs\nJamg‘armani to‘ldirish "LENOVO"\nBalans 2 678.00 uzs'));
  assert.ok(!SAVINGS_RE.test('💊 184 000.00 uzs\nOOO MUMIYO ORIGINA'));
});
