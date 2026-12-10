import { shuffleIndices, correctIndices, evaluateSelection } from './modules/quiz-engine.js';
import { evaluateMockCard, summarizeMockResult } from './modules/mock-exam.js';
import { parseVocabulary, serializeVocabulary } from './modules/vocabulary.js';
import { hashText, hashData } from './modules/sync.js';

// Temporary compatibility bridge: the legacy UI is loaded after these
// modules in a deterministic order while feature migration continues.
window.QuizModules = Object.freeze({
  quiz: Object.freeze({ shuffleIndices, correctIndices, evaluateSelection }),
  mockExam: Object.freeze({ evaluateMockCard, summarizeMockResult }),
  vocabulary: Object.freeze({ parseVocabulary, serializeVocabulary }),
  sync: Object.freeze({ hashText, hashData })
});

const scripts = [
  './assets/js/data/questions.js',
  './assets/js/data/sets.js',
  './assets/js/data/explanations.js',
  './assets/js/core.js',
  './assets/js/groq.js',
  './assets/js/translation.js',
  './assets/js/app.js',
  './assets/js/mobile-ui.js'
];

for (const src of scripts) {
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Không tải được tài nguyên: ' + src));
    document.body.append(script);
  });
}
