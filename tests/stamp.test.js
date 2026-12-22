import test from 'node:test';
import assert from 'node:assert/strict';
import { readPage, stamped } from '../tools/stamp.js';

test('Versionskennung in index.html passt zu den Dateien (sonst: npm run stamp)', () => {
  assert.equal(readPage(), stamped(readPage()));
});
