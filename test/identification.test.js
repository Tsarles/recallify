import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesIdentificationAnswer, identificationFeedback } from '../src/utils/identification.js';

test('typed identification answers ignore case and repeated spacing', () => {
  assert.equal(matchesIdentificationAnswer('  CELL   WALL ', 'cell wall'), true);
  assert.equal(matchesIdentificationAnswer('cell membrane', 'cell wall'), false);
  assert.equal(matchesIdentificationAnswer('   ', 'cell wall'), false);
});

test('identification feedback distinguishes a wrong answer from a reveal', () => {
  assert.equal(identificationFeedback(null, 'Mitochondria', true, false), 'wrong');
  assert.equal(identificationFeedback('Mitochondria', 'Mitochondria', true, false), 'correct');
  assert.equal(identificationFeedback(null, 'Mitochondria', false, true), 'revealed');
});
