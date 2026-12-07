// fluency.js — pure helpers for Fluency Practice (fluency.html): words-correct-per-minute, trend, grade-4 benchmarks, passage choices.
// The child reads a story passage aloud while a grown-up listens and counts missed words; nothing is recorded by microphone.
// Saved on StudentStats (no new collection): fluencyLog = last 40 readings [{ d: date, id: storyId, w: words, s: seconds, e: missed words, c: wcpm, r: 1|2|3 smoothness }].
(function () {
  var LOG_MAX = 40;
  // Typical 4th-grade medians (words correct per minute) from published oral-reading-fluency norms, rounded: fall / winter / spring.
  var NORMS = { fall: 94, winter: 112, spring: 123 };

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  // words correct per minute
  function wcpm(words, errors, secs) {
    words = Math.max(0, +words || 0); errors = clamp(+errors || 0, 0, words); secs = +secs || 0;
    if (secs <= 0 || !words) return 0;
    return Math.round((words - errors) / (secs / 60));
  }
  function accuracy(words, errors) {
    words = +words || 0;
    return words ? Math.round((words - clamp(+errors || 0, 0, words)) / words * 100) : 0;
  }

  // 'fall' (Aug–Nov), 'winter' (Dec–Mar), 'spring' (Apr–Jul)
  function season(dateStr) {
    var m = parseInt(String(dateStr).slice(5, 7), 10);
    return (m >= 8 && m <= 11) ? 'fall' : (m === 12 || m <= 3) ? 'winter' : 'spring';
  }
  function benchmark(dateStr) { var s = season(dateStr); return { season: s, target: NORMS[s] }; }

  // Add a reading to a log (newest last), keeping the most recent LOG_MAX.
  function addEntry(log, entry) { return (log || []).concat([entry]).slice(-LOG_MAX); }

  // Summary of a log: latest, best, change from the first to the latest reading, average of the last 3.
  function summary(log) {
    log = (log || []).filter(function (e) { return e && e.c > 0; });
    if (!log.length) return null;
    var last = log[log.length - 1], first = log[0];
    var tail = log.slice(-3), avg = Math.round(tail.reduce(function (n, e) { return n + e.c; }, 0) / tail.length);
    return { n: log.length, last: last.c, best: Math.max.apply(null, log.map(function (e) { return e.c; })), first: first.c, change: last.c - first.c, avg3: avg, lastDate: last.d, acc: accuracy(last.w, last.e) };
  }

  // Earlier readings of one passage, oldest first.
  function forPassage(log, id) { return (log || []).filter(function (e) { return e && e.id === id; }); }

  // Word-count window for a "short, readable-aloud" passage at each grade — older grades'
  // stories run longer overall, so a single grade-4-sized window leaves other grades empty.
  var GRADE_WINDOWS = { 1: [100, 280], 2: [130, 320], 3: [180, 350], 4: [180, 320], 5: [250, 450], 6: [220, 470], 7: [350, 550], 8: [350, 550] };
  function matchesGrade(s, grade) {
    var label = String(s.gradeLevel || '');
    if (label.indexOf('-') !== -1) {
      var parts = label.split('-').map(Number);
      return grade >= parts[0] && grade <= parts[1];
    }
    return Number(label) === grade;
  }

  // Passages to offer: non-chapter stories at the child's grade, in that grade's short-passage
  // word window. reread = finished stories, fresh = not yet read. Each list is shortest-reasonable first.
  function suggest(stories, doneIds, n, grade) {
    n = n || 6;
    grade = grade || 4;
    var win = GRADE_WINDOWS[grade] || GRADE_WINDOWS[4];
    var done = {}; (doneIds || []).forEach(function (id) { done[id] = 1; });
    var ok = (stories || []).filter(function (s) { return !s.book && matchesGrade(s, grade) && s.wordCount >= win[0] && s.wordCount <= win[1]; });
    var byLen = function (a, b) { return a.wordCount - b.wordCount; };
    return { reread: ok.filter(function (s) { return done[s.id]; }).sort(byLen).slice(0, n), fresh: ok.filter(function (s) { return !done[s.id]; }).sort(byLen).slice(0, n) };
  }

  // Plain-language comment on a reading.
  function comment(c, errors, words, target) {
    var acc = accuracy(words, errors);
    if (acc < 90) return 'Accuracy was ' + acc + '%. Slow down a little and sound out the tricky words. Reading the same passage again is a good next step.';
    if (c >= target) return 'Right on target for this time of year. Keep reading a little every day.';
    if (c >= target * 0.85) return 'Close to the target. Reading this passage again usually brings the speed up.';
    return 'Reading the same passage two or three times in a row is the best way to build speed and smoothness. Try it again.';
  }

  var api = { LOG_MAX: LOG_MAX, NORMS: NORMS, wcpm: wcpm, accuracy: accuracy, season: season, benchmark: benchmark, addEntry: addEntry, summary: summary, forPassage: forPassage, suggest: suggest, comment: comment, GRADE_WINDOWS: GRADE_WINDOWS };
  if (typeof window !== 'undefined') window.Fluency = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
