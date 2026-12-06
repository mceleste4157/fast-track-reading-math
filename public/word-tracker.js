// word-tracker.js — remembers which vocabulary words a child misses, so "My Spelling List" (spelling-practice.html)
// can drill exactly those words. Stored on StudentStats (no new collection, so no rules change):
//   StudentStats/{readerId}.wordStats = { "<word>": { m: total misses, s: right-in-a-row since the last miss, t: last date } }
// A word is "on the list" while m > 0 and s < MASTER_STREAK. Pages call WordTracker.record(readerId, [{word, correct}]).
// A word that was never missed is not stored when answered correctly (keeps the document small).
(function () {
  var MASTER_STREAK = 3;
  var cache = null, loading = null, rid = null, dirty = {}, timer = null;

  function norm(w) { return String(w || '').toLowerCase().replace(/[^a-z' \-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function today() { return new Date().toISOString().slice(0, 10); }

  // pure: the new stats for one answer
  function apply(prev, correct, date) {
    var m = (prev && prev.m) || 0, s = (prev && prev.s) || 0;
    return correct ? { m: m, s: s + 1, t: date } : { m: m + 1, s: 0, t: date };
  }
  function onList(st) { return !!st && st.m > 0 && st.s < MASTER_STREAK; }

  function load(readerId) {
    if (cache && rid === readerId) return Promise.resolve(cache);
    if (loading && rid === readerId) return loading;
    rid = readerId;
    loading = firebase.firestore().collection('StudentStats').doc(readerId).get()
      .then(function (snap) { cache = (snap.exists && snap.data().wordStats) || {}; return cache; })
      .catch(function () { cache = cache || {}; return cache; });
    return loading;
  }

  function flush() {
    timer = null;
    var out = dirty; dirty = {};
    if (!Object.keys(out).length || !rid) return Promise.resolve();
    return firebase.firestore().collection('StudentStats').doc(rid).set(
      { wordStats: out, lastUpdated: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }
    ).catch(function (err) {
      console.warn('word list save failed:', err && err.message);
      Object.keys(out).forEach(function (k) { if (!dirty[k]) dirty[k] = out[k]; });   // try again with the next batch
    });
  }

  // items: [{ word, correct }]
  function record(readerId, items) {
    return load(readerId).then(function (stats) {
      var d = today();
      (items || []).forEach(function (it) {
        var k = norm(it.word);
        if (!k) return;
        if (it.correct && !stats[k]) return;            // never missed: nothing to track
        stats[k] = apply(stats[k], !!it.correct, d);
        dirty[k] = stats[k];
      });
      clearTimeout(timer);
      timer = setTimeout(flush, 1200);
    });
  }

  // The vocabulary word a story-quiz question is asking about, or '' (only "what does X mean" style questions count).
  function vocabWordFor(story, questionText) {
    if (!story || !story.vocabulary || !/\b(mean|means|meaning|definition|describes?)\b/i.test(questionText || '')) return '';
    var q = String(questionText).toLowerCase();
    for (var i = 0; i < story.vocabulary.length; i++) {
      var w = typeof story.vocabulary[i] === 'string' ? story.vocabulary[i] : story.vocabulary[i].word;
      if (w && new RegExp('(^|[^a-z])' + w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(q)) return w;
    }
    return '';
  }

  window.addEventListener('pagehide', function () { if (timer) { clearTimeout(timer); flush(); } });

  window.WordTracker = { MASTER_STREAK: MASTER_STREAK, norm: norm, apply: apply, onList: onList, load: load, record: record, vocabWordFor: vocabWordFor, flush: flush };
})();
