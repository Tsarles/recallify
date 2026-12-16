import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesIdentificationAnswer } from '../src/utils/identification.js';

test('typed identification answers ignore case and repeated spacing', () => {
  assert.equal(matchesIdentificationAnswer('  CELL   WALL ', 'cell wall'), true);
  assert.equal(matchesIdentificationAnswer('cell membrane', 'cell wall'), false);
  assert.equal(matchesIdentificationAnswer('   ', 'cell wall'), false);
});
