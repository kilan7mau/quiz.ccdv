/** Mock-exam domain rules. Depends only on quiz-engine. */
import { correctIndices, evaluateSelection } from './quiz-engine.js';

export function evaluateMockCard(card, selected = []) {
  const correct = correctIndices(card);
  return { correct, ...evaluateSelection(correct, selected) };
}

export function summarizeMockResult(result) {
  const total = result.ids.length;
  const correctCount = total - result.missed.length;
  return {
    total,
    correctCount,
    percentage: total ? correctCount * 100 / total : 0,
    passMark: 72,
    passed: total > 0 && correctCount * 100 >= 72 * total
  };
}
