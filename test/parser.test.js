import test from 'node:test';
import assert from 'node:assert/strict';
import { parseQuizText, parseQuizTextWithErrors } from '../src/utils/parser.js';

test('parses Recallify multiple-choice format', () => {
  const cards = parseQuizText(`1. What is 2 + 2?
A. 3
B. 4
C. 5
D. 6
// correct answer B`);

  assert.equal(cards.length, 1);
  assert.equal(cards[0].question, 'What is 2 + 2?');
  assert.equal(cards[0].answerId, 'B');
  assert.equal(cards[0].options.length, 4);
});

test('rejects multiple-choice cards without a matching answer and reports their source line', () => {
  const result = parseQuizTextWithErrors(`1. Missing answer?\nA. Yes\nB. No\n\n2. Wrong letter?\nA. Yes\nB. No\n// correct answer C`);
  assert.equal(result.cards.length, 0);
  assert.equal(result.errors.length, 2);
  assert.match(result.errors[0], /Line 1/);
  assert.match(result.errors[1], /Line 5/);
});

test('keeps full identification answers beginning with A through D', () => {
  const cards = parseQuizText('Identify this element?\nAnswer: Carbon');
  assert.equal(cards[0].answerId, 'Carbon');
});
