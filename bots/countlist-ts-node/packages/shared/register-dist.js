'use strict';

// Paket main'i src/index.ts (bot dev'da ts-node uchun) — oddiy node uni o'qiy olmaydi.
// `node --require ../../packages/shared/register-dist.js dist/main.js` kompilyatsiya qilingan
// dist/ ga yo'naltiradi. Docker'da main'ning o'zi dist/ ga almashtiriladi, u yerda kerak emas.
const Module = require('node:module');
const path = require('node:path');

const SHARED_DIST = path.join(__dirname, 'dist', 'index.js');
const original = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request === '@expense-tracker/shared') return SHARED_DIST;
  return original.call(this, request, ...rest);
};
