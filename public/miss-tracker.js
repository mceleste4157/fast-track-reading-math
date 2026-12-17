// miss-tracker.js — remembers which story-quiz QUESTIONS a child missed, so "Fix My Misses" (review.html) can bring
// them back after a day or two (spaced review) until they are answered correctly twice in a row.
// Stored on StudentStats (no new collection, so no rules change):
//   StudentStats/{readerId}.missedQs = { "<storyId>#<questionIndex>": { m: total misses, s: right-in-a-row, t: last date, d: next review date } }
//   StudentStats/{readerId}.missBackfill = true once the child's older quiz results have been read in (done once, by review.html).
// A question is "active" while m > 0 and s < MASTER_STREAK. It is "due" when its review date d is today or earlier.
// A question that was never missed is not stored when answered correctly (keeps the document small).
(function () {
  var MASTER_STREAK = 2;        // correct this many times in a row (on different days) = learned
  var GAPS = [1, 3];            // days until the next review: after a miss (s=0) → 1 day, after one right (s=1) → 3 days
  var cache = null, loading = null, rid = null, dirty = {}, timer = null;

  function today() { return new Date().toISOString().slice(0, 10); }
  function addDays(date, n) { return new Date(Date.parse(date + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function key(storyId, qi) { return storyId + '#' + qi; }
  function parseKey(k) { var i = String(k).lastIndexOf('#'); return { storyId: k.slice(0, i), qi: parseInt(k.slice(i + 1), 10) }; }

  // pure: the new state for one answer
  function apply(prev, correct, date) {
    var m = (prev && prev.m) || 0, s = (prev && prev.s) || 0;
    if (!correct) return { m: m + 1, s: 0, t: date, d: addDays(date, GAPS[0]) };
    s += 1;
    return { m: m, s: s, t: date, d: s >= MASTER_STREAK ? '' : addDays(date, GAPS[Math.min(s, GAPS.length - 1)]) };
  }
  function mastered(st) { return !!st && st.m > 0 && st.s >= MASTER_STREAK; }
  function active(st) { return !!st && st.m > 0 && st.s < MASTER_STREAK; }
  function isDue(st, date) { return active(st) && (!st.d || st.d <= date); }

  // pure: fold answers into a map (mutates it). items: [{ key, correct }]. Returns the keys that changed.
  function applyAll(map, items, date) {
    var changed = [];
    (items || []).forEach(function (it) {
      if (!it || !it.key) return;
      if (it.correct && !map[it.key]) return;                  // never missed: nothing to track
      map[it.key] = apply(map[it.key], !!it.correct, date);
      changed.push(it.key);
    });
    return changed;
  }

  // pure: rebuild the map from old quiz results. docs: [{ storyId, date: 'YYYY-MM-DD', answers: [{correct, attempts}] }]
  // A question counts as missed when it was not right on the first try. Oldest result first.
  function fromProgress(docs, validQ) {
    var map = {};
    (docs || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).forEach(function (p) {
      var items = [];
      (p.answers || []).forEach(function (a, i) {
        if (!a) return;
        var qi = p.qidx && p.qidx[i] != null ? p.qidx[i] : i;   // a quiz that showed a story's second question set says which questions it asked
        var k = key(p.storyId, qi);
        if (validQ && !validQ(p.storyId, qi)) return;
        items.push({ key: k, correct: a.correct === true && a.attempts === 1 });
      });
      applyAll(map, items, p.date || today());
    });
    return map;
  }

  // pure: due keys, longest-waiting first (ties shuffled by rand)
  function pickDue(map, date, n, rand) {
    rand = rand || Math.random;
    return Object.keys(map || {}).filter(function (k) { return isDue(map[k], date); })
      .map(function (k) { return { k: k, d: map[k].d || '', r: rand() }; })
      .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.r - b.r; })
      .slice(0, n).map(function (x) { return x.k; });
  }

  function summary(map, date) {
    var out = { tracked: 0, due: 0, upcoming: 0, mastered: 0 };
    Object.keys(map || {}).forEach(function (k) {
      var st = map[k]; if (!st || !st.m) return;
      out.tracked++;
      if (mastered(st)) out.mastered++; else if (isDue(st, date)) out.due++; else out.upcoming++;
    });
    return out;
  }

  // ── persistence ──────────────────────────────────────────────────────────
  function load(readerId) {
    if (cache && rid === readerId) return Promise.resolve(cache);
    if (loading && rid === readerId) return loading;
    rid = readerId;
    loading = firebase.firestore().collection('StudentStats').doc(readerId).get()
      .then(function (snap) { cache = (snap.exists && snap.data().missedQs) || {}; return cache; })
      .catch(function () { cache = cache || {}; return cache; });
    return loading;
  }
  function flush() {
    timer = null;
    var out = dirty; dirty = {};
    if (!Object.keys(out).length || !rid) return Promise.resolve();
    return firebase.firestore().collection('StudentStats').doc(rid).set(
      { missedQs: out, lastUpdated: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }
    ).catch(function (err) {
      console.warn('missed-question save failed:', err && err.message);
      Object.keys(out).forEach(function (k) { if (!dirty[k]) dirty[k] = out[k]; });
    });
  }
  // items: [{ key, correct }]
  function record(readerId, items) {
    return load(readerId).then(function (map) {
      applyAll(map, items, today()).forEach(function (k) { dirty[k] = map[k]; });
      clearTimeout(timer);
      timer = setTimeout(flush, 1200);
    });
  }
  // set the whole map at once (used by the one-time backfill); resolves when saved
  function saveBackfill(readerId, map) {
    cache = map; rid = readerId;
    return firebase.firestore().collection('StudentStats').doc(readerId).set(
      { missedQs: map, missBackfill: true, lastUpdated: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
  }

  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pagehide', function () { if (timer) { clearTimeout(timer); flush(); } });

  var api = { MASTER_STREAK: MASTER_STREAK, key: key, parseKey: parseKey, addDays: addDays, apply: apply, applyAll: applyAll, mastered: mastered, active: active,
    isDue: isDue, fromProgress: fromProgress, pickDue: pickDue, summary: summary, load: load, record: record, saveBackfill: saveBackfill, flush: flush };
  if (typeof window !== 'undefined') window.MissTracker = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
