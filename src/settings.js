'use strict';

const fs = require('fs');
const path = require('path');

const DEFAULTS = Object.freeze({
  alwaysOnTop: true,
  openAtLogin: true,
  size: 'medium',
  position: null,
});

let file = null;

function init(dir) {
  file = path.join(dir, 'settings.json');
}

function read() {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return { ...DEFAULTS, ...(data && typeof data === 'object' ? data : {}) };
  } catch {
    return { ...DEFAULTS };
  }
}

function write(config) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(config, null, 2));
    fs.renameSync(tmp, file);
  } catch (err) {
    console.error('Ayarlar kaydedilemedi:', err);
  }
}

module.exports = { DEFAULTS, init, read, write };
