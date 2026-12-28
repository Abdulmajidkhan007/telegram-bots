'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { AnalyticsService } = require('../dist/modules/analytics/analytics.service');

test('kunlik grafik: bir kundagi yozuvlar qo\'shiladi, oxirgisi qolib ketmaydi', async () => {
  const at = (hour, minute) => new Date(2026, 11, 28, hour, minute);
  const prisma = {
    expense: {
      findMany: async () => [
        { date: at(9, 0), amount: 24000 }, { date: at(9, 5), amount: 27000 }, { date: at(12, 0), amount: 31000 },
        { date: new Date(2026, 11, 27, 12), amount: 5000 },
      ],
    },
  };
  const days = await new AnalyticsService(prisma).getDailyData('g', new Date(2026, 11, 26), new Date(2026, 11, 28));
  assert.deepEqual(days.map((d) => [d.date, d.amount, d.count]), [
    ['2026-12-26', 0, 0], ['2026-12-27', 5000, 1], ['2026-12-28', 82000, 3],
  ]);
});
