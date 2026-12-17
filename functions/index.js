// Cloud Functions for FAST Track. One callable function: gradeAnswer (see grader.js and CLAUDE.md "AI grading").
// Deploy (needs the Blaze plan): firebase functions:secrets:set GEMINI_API_KEY   then   firebase deploy --only functions
// The hosting deploy (GitHub Actions) deploys hosting only, so functions are never deployed by accident.
'use strict';
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const admin = require('firebase-admin');
const grader = require('./grader');

admin.initializeApp();
const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');
const GEMINI_MODEL = defineString('GEMINI_MODEL', { default: grader.MODEL });
const DAILY_LIMIT = 300;   // answers per parent account per day: a safety cap on cost

exports.gradeAnswer = onCall({ secrets: [GEMINI_API_KEY], timeoutSeconds: 20, maxInstances: 3, memory: '256MiB' }, async (request) => {
  // the parent's sign-in stays on the child's device, so a signed-in caller is required (no anonymous use of the paid key)
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  const v = grader.validate(request.data);
  if (!v.ok) throw new HttpsError('invalid-argument', v.reason);

  // count today's use per parent (admin SDK: no client rules needed; the collection is not readable by apps)
  const day = new Date().toISOString().slice(0, 10), ref = admin.firestore().collection('AiGradeUsage').doc(request.auth.uid + '_' + day);
  const used = await admin.firestore().runTransaction(async (tx) => {
    const n = ((await tx.get(ref)).data() || {}).n || 0;
    if (n >= DAILY_LIMIT) return n;
    tx.set(ref, { n: n + 1, uid: request.auth.uid, day }, { merge: true });
    return n;
  });
  if (used >= DAILY_LIMIT) return { verdict: 'unclear', limited: true };

  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
  try {
    const out = await grader.judge(v.input, { fetch, apiKey: GEMINI_API_KEY.value(), model: GEMINI_MODEL.value(), signal: ctl.signal });
    if (out.error) console.warn('gradeAnswer: model call failed:', out.error);   // never log the answer itself
    return { verdict: out.verdict };
  } finally { clearTimeout(timer); }
});
