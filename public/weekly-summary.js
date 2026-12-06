// weekly-summary.js — turns a child's last 7 days of activity into the parent's "Weekly Summary" (parent.html).
// buildWeeklySummary({ read, math, acts, stats, skills, mathSets, goal, name, now }) -> plain data + a copy-able text version.
//   read     Progress docs (reading quizzes)        math   MathProgress docs
//   acts     StudentActivity docs (only type 'skills' is used here: starsEarned = first-try right, quizTotal = questions)
//   stats    the StudentStats doc (streak, wordStats)    skills  SKILLS from skills-data.js (in "work on this first" order)
// Every number is something already saved; nothing here is guessed. Covered by scripts/check.js.
(function () {
  var DAY = 864e5, MASTER = 3;

  function ms(d) {
    var t = d && (d.completedAt || d.timestamp);
    if (t && typeof t.toMillis === 'function') return t.toMillis();
    return typeof t === 'number' ? t : 0;
  }
  function pct(a, b) { return b > 0 ? Math.round(a / b * 100) : null; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }

  function window7(docs, from, to) { return docs.filter(function (d) { var t = ms(d); return t > from && t <= to; }); }

  function share(d) { return (d.quizScore || 0) / (d.quizTotal || 5); }

  window.buildWeeklySummary = function (o) {
    var now = o.now || Date.now(), wk = now - 7 * DAY, prev = now - 14 * DAY;
    var read = o.read || [], math = o.math || [], acts = (o.acts || []).filter(function (a) { return a.type === 'skills'; });
    var stats = o.stats || {}, skills = o.skills || [], sets = o.mathSets || [];

    var rNow = window7(read, wk, now), rPrev = window7(read, prev, wk);
    var mNow = window7(math, wk, now), mPrev = window7(math, prev, wk);
    var sNow = window7(acts, wk, now), sPrev = window7(acts, prev, wk);

    function avgPct(docs) { var a = 0, b = 0; docs.forEach(function (d) { a += (d.quizScore || 0); b += (d.quizTotal || 5); }); return pct(a, b); }
    function skillPct(docs) { var a = 0, b = 0; docs.forEach(function (d) { a += (d.starsEarned || 0); b += (d.quizTotal || 0); }); return pct(a, b); }

    // per-skill first-try accuracy this week
    var by = {};
    sNow.forEach(function (a) { var s = by[a.setId] || (by[a.setId] = { c: 0, t: 0, rounds: 0 }); s.c += a.starsEarned || 0; s.t += a.quizTotal || 0; s.rounds++; });
    var perSkill = skills.filter(function (sk) { return by[sk.id]; }).map(function (sk) {
      return { id: sk.id, title: sk.title, emoji: sk.emoji, c: by[sk.id].c, t: by[sk.id].t, rounds: by[sk.id].rounds, pct: pct(by[sk.id].c, by[sk.id].t) };
    }).sort(function (a, b) { return a.pct - b.pct; });
    var weakSkill = perSkill.filter(function (s) { return s.t >= 4 && s.pct < 80; })[0] || null;
    var untouched = skills.filter(function (sk) { return !by[sk.id]; });

    // math: lowest-scoring set this week
    var title = {}; sets.forEach(function (s) { title[s.id] = s.title; });
    var weakMath = mNow.slice().sort(function (a, b) { return share(a) - share(b); })[0] || null;

    // active days across everything
    var days = {};
    rNow.concat(mNow, sNow).forEach(function (d) { days[iso(ms(d))] = 1; });

    // XP earned this week
    var xp = 0;
    rNow.concat(mNow, sNow).forEach(function (d) { xp += d.xpEarned || 0; });

    // spelling list
    var ws = stats.wordStats || {}, weekIso = iso(wk), words = Object.keys(ws);
    var toLearn = words.filter(function (w) { return ws[w].m > 0 && ws[w].s < MASTER; }).length;
    var learnedWk = words.filter(function (w) { return ws[w].m > 0 && ws[w].s >= MASTER && (ws[w].t || '') >= weekIso; }).length;

    // daily goal (parent-set reading time + test): days it was met in the last 7
    var gh = stats.goalHistory || {}, gDays = Object.keys(gh).filter(function (d) { return d > iso(wk) && d <= iso(now) && gh[d] && gh[d].passed; }).length;
    var goalOn = !!o.goalOn || gDays > 0;

    var goal = o.goal || 3;
    var S = {
      days: Object.keys(days).length, streak: stats.currentStreak || 0, xp: xp, goal: goal,
      stories: { n: rNow.length, prev: rPrev.length, pct: avgPct(rNow), prevPct: avgPct(rPrev) },
      math: { n: mNow.length, prev: mPrev.length, pct: avgPct(mNow), weak: weakMath ? { title: title[weakMath.setId] || weakMath.setId, pct: Math.round(share(weakMath) * 100) } : null },
      skills: { rounds: sNow.length, prevRounds: sPrev.length, pct: skillPct(sNow), prevPct: skillPct(sPrev), per: perSkill, weak: weakSkill },
      words: { toLearn: toLearn, learnedThisWeek: learnedWk },
      daily: { on: goalOn, days: gDays, streak: stats.goalStreak || 0 }
    };

    // ── talking points, most useful first ───────────────────────────────────
    var tips = [];
    if (S.days === 0) {
      tips.push('No practice in the last 7 days. Even 10 minutes a day makes a difference. The "Up next" card in Reading Skills is a good place to start.');
    } else {
      if (S.stories.n < goal) tips.push('Reading: ' + plural(S.stories.n, 'story', 'stories') + ' read this week, goal is ' + goal + '. Reading ' + plural(goal - S.stories.n, 'more story', 'more stories') + ' would reach it.');
      if (S.skills.weak) tips.push('Reading Skills: the hardest was ' + S.skills.weak.title + ' (' + S.skills.weak.pct + '% right on the first try). Practice it again, and read the tips card at the top together.');
      else if (S.skills.rounds === 0 && untouched.length) tips.push('No Reading Skills practice this week. Try ' + untouched[0].title + ' first.');
      if (S.stories.n > 0 && S.stories.pct !== null && S.stories.pct < 60) tips.push('Story quiz scores averaged ' + S.stories.pct + '%. Reading the story aloud together first, or turning on "Easier Foundation stories" in Edit your child, can help.');
      if (S.math.weak && S.math.weak.pct < 60) tips.push('Math: ' + S.math.weak.title + ' was the toughest set (' + S.math.weak.pct + '%). It has new questions each time, so more practice will help.');
      if (goalOn && gDays < 5) tips.push('Daily goal: met on ' + gDays + ' of the last 7 days. It is done when the reading time is finished and the Daily Check score is reached.');
      if (S.words.toLearn > 0) tips.push('Spelling: ' + plural(S.words.toLearn, 'word is', 'words are') + ' on the spelling list. A few minutes in Spelling → My Spelling List helps them stick.');
    }
    if (S.skills.pct !== null && S.skills.prevPct !== null && S.skills.pct > S.skills.prevPct) tips.push('Good news: Reading Skills first-try accuracy went up from ' + S.skills.prevPct + '% to ' + S.skills.pct + '%.');
    if (goalOn && gDays >= 5) tips.push('Great: the daily goal was met on ' + gDays + ' of the last 7 days.');
    if (S.words.learnedThisWeek > 0) tips.push('Good news: ' + plural(S.words.learnedThisWeek, 'spelling word', 'spelling words') + ' learned this week.');
    if (S.days >= 5) tips.push('Great routine: practiced on ' + S.days + ' of the last 7 days.');
    S.tips = tips;

    var L = [];
    L.push((o.name ? o.name + '\'s' : 'Weekly') + ' week in review (last 7 days)');
    L.push('Active days: ' + S.days + ' of 7 · Streak: ' + S.streak + ' · XP earned: ' + S.xp);
    L.push('Stories read: ' + S.stories.n + (S.stories.pct !== null ? ' (quiz average ' + S.stories.pct + '%)' : ''));
    L.push('Math sets: ' + S.math.n + (S.math.pct !== null ? ' (average ' + S.math.pct + '%)' : ''));
    L.push('Reading Skills rounds: ' + S.skills.rounds + (S.skills.pct !== null ? ' (' + S.skills.pct + '% right on the first try)' : ''));
    S.skills.per.forEach(function (s) { L.push('  - ' + s.title + ': ' + s.pct + '% (' + s.c + '/' + s.t + ')'); });
    if (goalOn) L.push('Daily goal met: ' + gDays + ' of 7 days' + (S.daily.streak > 1 ? ' (current streak ' + S.daily.streak + ')' : ''));
    L.push('Spelling words to learn: ' + S.words.toLearn);
    if (tips.length) { L.push(''); L.push('Next steps:'); tips.forEach(function (t) { L.push('• ' + t); }); }
    S.text = L.join('\n');
    return S;
  };
})();
