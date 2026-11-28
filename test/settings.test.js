'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const settings = require('../src/settings');

test('returns defaults when no file exists, then round-trips', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clock-'));
  settings.init(dir);
  assert.deepStrictEqual(settings.read(), { ...settings.DEFAULTS });
  settings.write({ ...settings.DEFAULTS, size: 'large', position: { x: 10, y: 20 } });
  assert.strictEqual(settings.read().size, 'large');
  assert.deepStrictEqual(settings.read().position, { x: 10, y: 20 });
});

test('falls back to defaults on a corrupt file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clock-'));
  fs.writeFileSync(path.join(dir, 'settings.json'), '{not json');
  settings.init(dir);
  assert.deepStrictEqual(settings.read(), { ...settings.DEFAULTS });
});
