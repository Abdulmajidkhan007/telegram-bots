'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
// config modul yuklanganda o'qiladi.
process.env.BOT_TOKEN ??= 'test';
process.env.DATABASE_URL ??= 'postgresql://test';
const { registerMessageHandlers } = require('../dist/handlers/message.handler');

/** Soxta bot: on() ga berilgan ishlovchilarni yig'adi. */
function setup(result) {
  const handlers = {};
  const calls = [];
  const replies = [];
  registerMessageHandlers(
    { on: (name, fn) => (handlers[name] = fn) },
    {
      createManyFromText: async () => null,
      createFromText: async (p) => { calls.push(p); return result; },
    },
    {},
    { reply: async (_ctx, id) => replies.push(id) },
    {},
    {},
  );
  const send = async (message, type = 'supergroup') => {
    let passed = false;
    await handlers.photo(
      {
        chat: { type },
        message: { message_id: 7, ...message },
        dbGroup: { id: 'g', timezone: 'Asia/Tashkent' },
        dbUser: { id: 'u' },
        reply: async (t) => replies.push(t),
      },
      () => { passed = true; },
    );
    return passed;
  };
  return { send, calls, replies };
}

test('rasm ostidagi summa yoziladi', async () => {
  const s = setup({ ok: true, expense: { id: 'e1' } });
  await s.send({ caption: '55ming' });
  assert.equal(s.calls.length, 1);
  assert.equal(s.calls[0].rawText, '55ming');
  assert.equal(s.calls[0].telegramMsgId, 7n);
  assert.deepEqual(s.replies, ['e1']);
});

test('yozuvsiz, uzatilgan va shaxsiy chatdagi rasm otkazib yuboriladi', async () => {
  const s = setup(null);
  assert.equal(await s.send({}), true);
  assert.equal(await s.send({ caption: 'telefon 5 mln', forward_origin: {} }), true);
  assert.equal(await s.send({ caption: '55ming' }, 'private'), true);
  assert.equal(s.calls.length, 0);
});

test('tushunilmagan rasm ostiga bot javob bermaydi', async () => {
  const s = setup(null);
  await s.send({ caption: '2026 yil bahor' });
  assert.deepEqual(s.replies, []);
});
