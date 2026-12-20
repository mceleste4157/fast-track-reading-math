// Checks your Gemini key and model against the real API with three made-up questions (no child data is used or sent).
//   GEMINI_API_KEY=your-key node functions/smoke-test.js            (optional: GEMINI_MODEL=...)
// Expected: correct, wrong, unclear. If it prints an error, fix the model name (functions/grader.js MODEL) before deploying.
'use strict';
const grader = require('./grader');
const key = process.env.GEMINI_API_KEY, model = process.env.GEMINI_MODEL || grader.MODEL;
if (!key) { console.error('Set GEMINI_API_KEY first.'); process.exit(1); }
const base = { question: 'Why did Mia put a blanket over the plants?', correct: 'To protect them from the frost', wrong: ['To keep them dry', 'To hide them from the dog', 'To make them grow taller'] };
const cases = [
  ['correct (different wording)', 'so they would not freeze at night'],
  ['wrong', 'she wanted them to grow taller'],
  ['unclear', 'because of the weather or the dog']
];
(async () => {
  console.log('model:', model);
  for (const [want, answer] of cases) {
    const r = await grader.judge(Object.assign({ answer }, base), { fetch, apiKey: key, model });
    console.log((r.verdict === want.split(' ')[0] ? 'OK  ' : 'DIFF') + ' wanted ' + want + ' -> ' + r.verdict + (r.error ? '  (' + r.error + ')' : ''));
  }
})();
