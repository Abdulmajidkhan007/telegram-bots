'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isAllowedOrigin } = require('../dist/config/cors');

test('ruxsat: jonli domen, localhost va Origin\'siz so\'rov', () => {
  for (const o of ['https://countlist.nafisoft.uz', 'http://localhost:3000', 'http://localhost', undefined]) {
    assert.equal(isAllowedOrigin(o), true, String(o));
  }
});

test('rad: o\'xshash va begona domenlar', () => {
  for (const o of [
    'http://countlist.nafisoft.uz', 'https://countlist.nafisoft.uz.evil.com', 'https://nafisoft.uz',
    'https://localhost.evil.com', 'http://evil-localhost', 'https://x.railway.app', 'null',
  ]) assert.equal(isAllowedOrigin(o), false, o);
});
