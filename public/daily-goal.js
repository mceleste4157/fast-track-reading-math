// daily-goal.js — the parent-set Daily Goal: read for N minutes, then pass a short test (typed or multiple-choice) with at least X%.
// Pure functions (no Firebase calls except markDone), covered by scripts/check.js section 2g.
//
//   Profile settings (set in the parent portal):
//     dailyReadMinutes   minutes of reading wanted each day (0 = none)
//     dailyTestMode      'off' | 'type' (child types the answers) | 'choice' (multiple choice)
//     dailyTestPass      percent needed to pass (default 80)
//     dailyTestQuestions how many questions (default 10)
//   Saved on StudentStats: goalDoneDate, goalStreak, goalStreakDate, goalLastPct, goalHistory.<date> = {pct, c, n, tries}
(function () {
  var GOAL_XP = 30;
  var STOP = {};
  ('a an the and or but of to in on at for with by from as is are was were be been it its he she they them his her their that this these ' +
   'those i you we my our so because very just then than also had has have do did does will would can could to into about up out too').split(' ')
    .forEach(function (w) { STOP[w] = 1; });

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  // The goal as the parent set it, with safe defaults.
  function settings(p) {
    p = p || {};
    var mins = parseInt(p.dailyReadMinutes, 10) || 0;
    var mode = (p.dailyTestMode === 'type' || p.dailyTestMode === 'choice') ? p.dailyTestMode : 'off';
    var pass = clamp(parseInt(p.dailyTestPass, 10) || 80, 50, 100);
    var nq = clamp(parseInt(p.dailyTestQuestions, 10) || 10, 3, 20);
    return { mins: mins, mode: mode, pass: pass, nq: nq, enabled: mins > 0 || mode !== 'off' };
  }

  // Where the child is today. secs = reading seconds today, stats = StudentStats doc.
  function status(o) {
    var s = settings(o.profile), stats = o.stats || {}, today = o.today, secs = o.secs || 0;
    var timeMet = s.mins === 0 || secs >= s.mins * 60;
    var testNeeded = s.mode !== 'off';
    var testDone = stats.goalDoneDate === today;
    var done = s.enabled && timeMet && (testNeeded ? testDone : true);
    return {
      enabled: s.enabled, mins: s.mins, minsDone: Math.floor(secs / 60), timeMet: timeMet,
      pctTime: s.mins ? Math.min(100, Math.round(secs / (s.mins * 60) * 100)) : 100,
      testNeeded: testNeeded, testDone: testDone, done: done, mode: s.mode, pass: s.pass, nq: s.nq,
      streak: stats.goalStreak || 0, lastPct: stats.goalLastPct == null ? null : stats.goalLastPct
    };
  }

  // ── Typed answers ─────────────────────────────────────────────────────────
  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 4 && /es$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function tokens(text) {
    var seen = {}, out = [];
    String(text || '').toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/['’]/g, '').split(/[\s-]+/).forEach(function (w) {
      if (!w || STOP[w]) return;
      w = stem(w);
      if (!w || seen[w]) return;
      seen[w] = 1; out.push(w);
    });
    return out;
  }
  function lev1(a, b) {   // true when the words differ by at most one letter (typo-friendly)
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, diff = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++diff > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return diff + (a.length - i) + (b.length - j) <= 1;
  }
  function same(a, b) { return a === b || (a.length >= 5 && b.length >= 5 && lev1(a, b)); }
  function has(list, w) { return list.some(function (x) { return same(x, w); }); }

  // Grades a typed answer against the multiple-choice options by finding which option's *distinguishing* words it uses.
  // Returns 'correct' | 'wrong' | 'unclear' (unclear: the child can tap "Show choices" instead).
  function gradeTyped(answer, options, correctIndex) {
    var A = tokens(answer);
    if (!A.length) return 'unclear';
    var toks = options.map(tokens);
    var scored = [];
    toks.forEach(function (T, i) {
      var U = T.filter(function (w) { return !toks.some(function (O, k) { return k !== i && has(O, w); }); });
      if (!U.length) U = T;
      if (!U.length) return;
      var hits = U.filter(function (w) { return has(A, w); });
      scored.push({ i: i, matched: hits.length, frac: hits.length / U.length, long: hits.some(function (w) { return w.length >= 5; }) });
    });
    scored = scored.filter(function (x) { return x.matched > 0; }).sort(function (x, y) { return y.matched - x.matched || y.frac - x.frac; });
    if (!scored.length) return 'unclear';
    var top = scored[0];
    // hedging ("nervous or proud"): the answer uses words that belong to two different options
    // (a stray short word like "felt" that happens to appear in another option does not count as hedging)
    var rival = scored.slice(1).filter(function (x) { return x.long || x.frac >= 0.5; })[0];
    if (rival && top.matched < rival.matched + 2) return 'unclear';
    // one tiny shared word ("big") is not enough to decide; a real key word, two words, or half the option is
    if (!(top.frac >= 0.5 || top.matched >= 2 || top.long)) return 'unclear';
    return top.i === correctIndex ? 'correct' : 'wrong';
  }

  // ── Questions ─────────────────────────────────────────────────────────────
  function shuffle(a, rand) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rand || Math.random)() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // n questions drawn evenly from the given stories (ids in order of preference); `avoid` = keys already asked this visit.
  function pickQuestions(stories, ids, n, rand, avoid) {
    avoid = avoid || {};
    var byId = {}; (stories || []).forEach(function (s) { byId[s.id] = s; });
    var groups = shuffle(ids.filter(function (id, i) { return byId[id] && ids.indexOf(id) === i; }), rand).map(function (id) {
      var st = byId[id];
      var items = (st.questions || []).map(function (q, qi) { return { key: id + '#' + qi, st: st, q: q }; });
      items = shuffle(items, rand);
      return items.filter(function (x) { return !avoid[x.key]; }).concat(items.filter(function (x) { return avoid[x.key]; }));
    });
    var out = [];
    while (out.length < n && groups.some(function (g) { return g.length; })) {
      groups.forEach(function (g) { if (out.length < n && g.length) out.push(g.shift()); });
    }
    // Ask about one story at a time (all of its questions together), stories in the order they were given
    // (today's reading first), so a child is not bounced between stories question by question.
    var order = [], by = {};
    out.forEach(function (x) { if (!by[x.st.id]) { by[x.st.id] = []; order.push(x.st.id); } by[x.st.id].push(x); });
    order.sort(function (a, b) { return ids.indexOf(a) - ids.indexOf(b); });
    var arranged = [];
    order.forEach(function (id) { arranged = arranged.concat(shuffle(by[id], rand)); });
    return arranged.map(function (x) {
      var order = shuffle([0, 1, 2, 3].slice(0, x.q.options.length), rand);
      return {
        key: x.key, storyId: x.st.id, storyTitle: x.st.title, emoji: x.st.coverEmoji || '📖',
        question: x.q.question, options: order.map(function (i) { return x.q.options[i]; }),
        correctIndex: order.indexOf(x.q.correctIndex), explanation: x.q.explanation || ''
      };
    });
  }

  // ── Done-for-the-day bookkeeping ─────────────────────────────────────────
  function yesterday(today) { return new Date(Date.parse(today + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10); }
  function nextStreak(prevStreak, prevDate, today) {
    if (prevDate === today) return prevStreak || 1;
    return prevDate === yesterday(today) ? (prevStreak || 0) + 1 : 1;
  }
  // Fields to save when the goal is met today. firstTime = true only once per day (that is when the bonus XP is paid).
  function doneFields(stats, today, pct) {
    stats = stats || {};
    var first = stats.goalDoneDate !== today;
    var f = { goalDoneDate: today, goalStreak: nextStreak(stats.goalStreak, stats.goalStreakDate, today), goalStreakDate: today };
    if (pct != null) f.goalLastPct = pct;
    return { fields: f, firstTime: first, xp: first ? GOAL_XP : 0 };
  }
  function markDone(db, readerId, stats, today, pct, extra) {
    var d = doneFields(stats, today, pct);
    var rec = Object.assign({ readerId: readerId }, d.fields, extra || {});
    var FV = firebase.firestore.FieldValue;
    if (d.xp) { rec.skillsXp = FV.increment(d.xp); rec.totalXp = FV.increment(d.xp); }
    rec.lastUpdated = FV.serverTimestamp();
    return db.collection('StudentStats').doc(readerId).set(rec, { merge: true }).then(function () { return d; });
  }

  // Today's reading seconds on this device (the reading page keeps these up to date).
  function readSecsToday(readerId, today) {
    try {
      return localStorage.getItem('readTimeDate_' + readerId) === today ? (parseInt(localStorage.getItem('readTimeSecs_' + readerId), 10) || 0) : 0;
    } catch (e) { return 0; }
  }
  // Story ids opened today on this device.
  function storiesReadToday(readerId, today) {
    try { var v = JSON.parse(localStorage.getItem('goalStories_' + readerId)); return v && v.date === today ? v.ids || [] : []; } catch (e) { return []; }
  }

  // How well typed answers are being understood: stats.typedStats = { n: typed tries, unclear, ok, bad, fallback: "Show choices" taps }
  // and stats.typedSamples = the last few answers the app could not place ({ q, a, d }).
  function typedSummary(stats) {
    var t = (stats && stats.typedStats) || {}, n = t.n || 0, un = t.unclear || 0;
    return { tries: n, unclear: un, unclearPct: n ? Math.round(un / n * 100) : null, fallback: t.fallback || 0, ai: t.ai || 0, samples: (stats && stats.typedSamples) || [] };
  }

  window.DailyGoal = {
    typedSummary: typedSummary,
    GOAL_XP: GOAL_XP, settings: settings, status: status, gradeTyped: gradeTyped, pickQuestions: pickQuestions,
    nextStreak: nextStreak, doneFields: doneFields, markDone: markDone, readSecsToday: readSecsToday, storiesReadToday: storiesReadToday
  };
})();
