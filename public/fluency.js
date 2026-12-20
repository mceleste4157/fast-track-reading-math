// fluency.js — pure helpers for Fluency Practice (fluency.html): words-correct-per-minute, trend, grade-4 benchmarks, passage choices.
// The child reads a story passage aloud while a grown-up listens and counts missed words; nothing is recorded by microphone.
// Saved on StudentStats (no new collection): fluencyLog = last 40 readings [{ d: date, id: storyId, w: words, s: seconds, e: missed words, c: wcpm, r: 1|2|3 smoothness }].
// WEEKLY CHECK: once a week a fresh (never-practised) passage is read cold for one minute; the child taps the last word reached and the grown-up counts
// missed words. Same format every week, so the numbers can be compared. Saved apart from practice (re-reading the same passage raises the practice number):
// fluencyChecks = last 30 checks, same entry shape as fluencyLog; fluencyCheckXpWeek = the Monday of the week XP was last given.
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

  // Passages to offer: grade-4 stories of 180-320 words (not chapters). reread = finished stories, fresh = not yet read. Each list is shortest-reasonable first.
  function suggest(stories, doneIds, n) {
    n = n || 6;
    var done = {}; (doneIds || []).forEach(function (id) { done[id] = 1; });
    var ok = (stories || []).filter(function (s) { return !s.book && s.level === 'grade4' && s.wordCount >= 180 && s.wordCount <= 320; });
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

  // ── Weekly one-minute check ──────────────────────────────────────────────────
  var CHECK_SECS = 60, CHECK_MAX = 30, CHECK_MIN_WORDS = 220, CHECK_MAX_WORDS = 420;
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  // the Monday (local date, 'YYYY-MM-DD') of the week a date falls in
  function weekStart(dateStr) {
    var p = String(dateStr).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function addCheck(list, entry) { return (list || []).concat([entry]).slice(-CHECK_MAX); }
  function hash(str) { var h = 7; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }

  // The passage for this week: a grade-4 story (not a chapter) of 220-420 words that has not been used for a check and, when possible, has not been read
  // before (a cold read) and is at an on-level reading grade. The choice depends only on the week, so every visit that week gets the same passage.
  function pickCheck(stories, checks, doneIds, today, rgById) {
    var used = {}, done = {}; (checks || []).forEach(function (e) { used[e.id] = 1; }); (doneIds || []).forEach(function (id) { done[id] = 1; });
    var ok = (stories || []).filter(function (s) { return !s.book && s.level === 'grade4' && s.wordCount >= CHECK_MIN_WORDS && s.wordCount <= CHECK_MAX_WORDS; });
    // a check should be an on-level read: when reading grades are known (STORIES_META rg), keep to 4.8 and under, if enough passages qualify
    if (rgById) { var easy = ok.filter(function (s) { return rgById[s.id] !== undefined && rgById[s.id] <= 4.8; }); if (easy.length >= 8) ok = easy; }
    var wk = weekStart(today);
    var rank = function (list) { return list.slice().sort(function (a, b) { return hash(wk + a.id) - hash(wk + b.id); }); };
    var fresh = ok.filter(function (s) { return !used[s.id] && !done[s.id]; });
    if (fresh.length) return rank(fresh)[0];
    var unused = ok.filter(function (s) { return !used[s.id]; });
    if (unused.length) return rank(unused)[0];
    return ok.length ? rank(ok)[0] : null;
  }

  // Where the weekly check stands: did one happen this week, and what was it?
  function checkStatus(checks, today) {
    var wk = weekStart(today), mine = (checks || []).filter(function (e) { return e && e.c > 0 && weekStart(e.d) === wk; });
    return { weekStart: wk, done: mine.length > 0, thisWeek: mine.length ? mine[mine.length - 1] : null };
  }

  // The trend over the weekly checks: latest vs the average of up to 3 checks before it (5+ words per minute either way counts).
  function checkSummary(checks, today) {
    var list = (checks || []).filter(function (e) { return e && e.c > 0; });
    if (!list.length) return null;
    var last = list[list.length - 1], before = list.slice(-4, -1), avgBefore = null, trend = 'first';
    if (before.length) {
      avgBefore = Math.round(before.reduce(function (n, e) { return n + e.c; }, 0) / before.length);
      trend = last.c - avgBefore >= 5 ? 'up' : last.c - avgBefore <= -5 ? 'down' : 'steady';
    }
    var B = benchmark(last.d || today);
    return { n: list.length, last: last.c, lastDate: last.d, avgBefore: avgBefore, change: avgBefore === null ? 0 : last.c - avgBefore, trend: trend,
      target: B.target, season: B.season, pctOfTarget: Math.round(last.c / B.target * 100), acc: accuracy(last.w, last.e), recent: list.slice(-8) };
  }

  function checkComment(sum) {
    if (!sum) return '';
    if (sum.trend === 'up') return 'Faster than the last few checks. Keep reading a little every day.';
    if (sum.trend === 'down') return 'A little slower than usual this week. One check is a snapshot (tired, a hard passage, a bumpy day), so look at the next one too.';
    if (sum.trend === 'steady') return 'Steady. Reading the same short passage two or three times in Fluency Practice is the best way to build speed.';
    return sum.pctOfTarget >= 100 ? 'First check done, and already at the typical speed for this time of year.' : 'First check done. This is the starting point, and next week\'s check will show how much it has changed.';
  }

  var api = { CHECK_SECS: CHECK_SECS, weekStart: weekStart, addCheck: addCheck, pickCheck: pickCheck, checkStatus: checkStatus, checkSummary: checkSummary, checkComment: checkComment, LOG_MAX: LOG_MAX, NORMS: NORMS, wcpm: wcpm, accuracy: accuracy, season: season, benchmark: benchmark, addEntry: addEntry, summary: summary, forPassage: forPassage, suggest: suggest, comment: comment };
  if (typeof window !== 'undefined') window.Fluency = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
