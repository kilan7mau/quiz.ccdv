/** Pure quiz-domain helpers. No DOM, storage, or application globals. */
export function shuffleIndices(items, shouldShuffle = true, random = Math.random) {
  const indices = items.map((_, index) => index);
  if (!shouldShuffle) return indices;
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

export function correctIndices(card) {
  return card.options.flatMap((answer, index) => card.correct.includes(answer) ? [index] : []);
}

export function evaluateSelection(correct, selected) {
  const expected = Array.isArray(correct) ? correct : [];
  const actual = Array.isArray(selected) ? selected : [];
  const complete = actual.length === expected.length;
  const passed = complete && expected.every(index => actual.includes(index));
  return { passed, complete, selectedCount: actual.length, requiredCount: expected.length };
}
