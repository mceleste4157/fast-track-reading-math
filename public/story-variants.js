// story-variants.js — a story can carry a SECOND set of quiz questions (`set: 2` on each question, stored after the original five in stories.js),
// so reading a story again does not just test remembering the old answers. This module decides which set a quiz shows.
//   • Question indexes stay the same everywhere: set 1 = the original questions (no `set` field), set 2 = the ones with `set: 2`. Features that look
//     at ALL of a story's questions (Fix My Misses keys `storyId#index`, the daily test, trivia) simply see a bigger pool.
//   • A quiz records which indexes it showed (`qidx`, saved on the Progress doc) so the results page, Fix My Misses and the skills report map each answer
//     back to the right question. Old Progress docs have no `qidx`, which means "0, 1, 2…".
//   • Which set: first read = set 1; each later read on a LATER DAY alternates; a retry on the same day repeats the set just taken
//     (so the child can learn from the mistakes). Runs are counted per device in localStorage `storyRuns_<readerId>` = { storyId: { n, s, d } }
//     and topped up from the Progress docs the Library already loads (so a new device still knows the story was read).
// Pure functions (also loaded by Node for scripts/check.js). Dates are LOCAL ISO dates 'YYYY-MM-DD'.
(function () {
  function hasAlt(story) { return !!(story && story.questions && story.questions.some(function (q) { return q && q.set === 2; })); }

  // the question indexes of one set (0 = original, 1 = second); a story without a second set always gives the originals
  function indices(story, set) {
    var qs = (story && story.questions) || [], out = [];
    var want2 = set === 1 && hasAlt(story);
    for (var i = 0; i < qs.length; i++) { if ((qs[i] && qs[i].set === 2) === want2) out.push(i); }
    return out;
  }

  // rec = { n: finished runs, s: set of the last run, d: date of the last run } or undefined
  function pickSet(story, rec, today) {
    if (!hasAlt(story) || !rec || !(rec.n > 0)) return 0;
    if (rec.d === today && (rec.s === 0 || rec.s === 1)) return rec.s;     // same-day retry: same questions
    return rec.n % 2;                                                        // 1 run -> second set, 2 runs -> first, …
  }

  function record(map, storyId, set, today) {
    map = map || {};
    var cur = map[storyId] || { n: 0 };
    map[storyId] = { n: (cur.n || 0) + 1, s: set, d: today };
    return map;
  }

  // fold run counts read from Progress docs into the local map (the bigger count wins; the set is inferred from the count)
  // fromDocs: { storyId: { n, d } }
  function merge(map, fromDocs) {
    map = map || {};
    Object.keys(fromDocs || {}).forEach(function (id) {
      var f = fromDocs[id], cur = map[id];
      if (!f || !(f.n > 0)) return;
      if (!cur || f.n > (cur.n || 0)) map[id] = { n: f.n, s: (f.n - 1) % 2, d: f.d || '' };
    });
    return map;
  }

  // which story question does answer i belong to? (a Progress doc / quiz result with no qidx = the first answers.length questions)
  function questionIndex(doc, i) { return doc && Array.isArray(doc.qidx) && doc.qidx[i] != null ? doc.qidx[i] : i; }

  var api = { hasAlt: hasAlt, indices: indices, pickSet: pickSet, record: record, merge: merge, questionIndex: questionIndex };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.StoryVariants = api;
})();
