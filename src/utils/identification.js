export function matchesIdentificationAnswer(input, answer) {
  const normalize = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  return Boolean(normalize(input)) && normalize(input) === normalize(answer);
}
