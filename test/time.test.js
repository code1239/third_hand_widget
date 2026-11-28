'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { formatTime, msToNextSecond } = require('../src/time');

test('formats 24-hour time with leading zeros', () => {
  assert.deepStrictEqual(formatTime(new Date(2026, 0, 1, 7, 5, 9)), { hours: '07', minutes: '05', seconds: '09' });
  assert.deepStrictEqual(formatTime(new Date(2026, 0, 1, 23, 59, 59)), { hours: '23', minutes: '59', seconds: '59' });
  assert.deepStrictEqual(formatTime(new Date(2026, 0, 1, 0, 0, 0)), { hours: '00', minutes: '00', seconds: '00' });
});

test('schedules the next tick on the next whole second', () => {
  assert.strictEqual(msToNextSecond(new Date(2026, 0, 1, 0, 0, 0, 250)), 750);
  assert.strictEqual(msToNextSecond(new Date(2026, 0, 1, 0, 0, 0, 0)), 1000);
});
