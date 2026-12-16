export function matchesIdentificationAnswer(input, answer) {
  const normalize = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  return Boolean(normalize(input)) && normalize(input) === normalize(answer);
}

export function identificationFeedback(chosen, answer, locked, revealed) {
  if (locked) return chosen === answer ? 'correct' : 'wrong';
  return revealed ? 'revealed' : 'pending';
}
