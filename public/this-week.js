// this-week.js — the parent's "This week" overview: one small card per child, built from data that is already saved.
// ThisWeek.build({ now, name, profile, read, math, acts, stats, week }) -> plain card data (see below). Pure, no DOM, no storage.
//   read / math / acts  Progress, MathProgress and StudentActivity docs        stats  the StudentStats doc
//   profile             the StudentProfiles doc (weeklyGoalStories, breakPlan, daily goal settings)
//   week                buildWeeklySummary(...) output (weekly-summary.js): counts, accuracy, XP
// Dates are the parent's LOCAL calendar days (the plan and the child's day use local dates too).
// Browser: window.ThisWeek. Node: require().
(function () {
  var DAY = 864e5;
  var BP = (typeof BreakPlan !== 'undefined') ? BreakPlan : (typeof require === 'function' ? require('./break-plan.js') : null);
  var FL = (typeof Fluency !== 'undefined') ? Fluency : (typeof require === 'function' ? require('./fluency.js') : null);

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function localIso(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function ms(d) {
    var t = d && (d.completedAt || d.timestamp);
    if (t && typeof t.toMillis === 'function') return t.toMillis();
    if (t && typeof t.seconds === 'number') return t.seconds * 1000;
    return typeof t === 'number' ? t : 0;
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  var LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // The last 7 days, oldest first, with how many things were finished on each (quizzes, math sets, skill rounds, plan blocks).
  function dots(now, docs, planLog) {
    var out = [], idx = {};
    for (var i = 6; i >= 0; i--) {
      var t = now - i * DAY, d = localIso(t);
      idx[d] = out.length;
      out.push({ date: d, label: LETTER[new Date(t).getDay()], count: 0, today: i === 0 });
    }
    docs.forEach(function (x) { var t = ms(x); if (t) { var k = idx[localIso(t)]; if (k !== undefined) out[k].count++; } });
    Object.keys(planLog || {}).forEach(function (d) {
      var k = idx[d]; if (k === undefined) return;
      var day = planLog[d] || {};
      Object.keys(day).forEach(function (b) { if (day[b] && (day[b].done || day[b].secs > 60)) out[k].count++; });
    });
    out.forEach(function (x) { x.active = x.count > 0; });
    return out;
  }

  function build(o) {
    var now = o.now || Date.now(), stats = o.stats || {}, profile = o.profile || {}, W = o.week || {};
    var read = o.read || [], math = o.math || [], acts = (o.acts || []).filter(function (a) { return a.type === 'skills'; });
    var wk = now - 7 * DAY;
    var recent = function (docs) { return docs.filter(function (d) { var t = ms(d); return t > wk && t <= now; }); };
    var ds = dots(now, recent(read).concat(recent(math), recent(acts)), stats.planLog);
    var activeDays = ds.filter(function (x) { return x.active; }).length, todayActive = ds[6].active;
    var last = 0; read.concat(math, o.acts || []).forEach(function (d) { var t = ms(d); if (t > last) last = t; });

    var goal = profile.weeklyGoalStories || 3;
    var nStories = (W.stories || {}).n || 0, nMath = (W.math || {}).n || 0, nRounds = (W.skills || {}).rounds || 0;

    // headline
    var head;
    if (activeDays === 0) head = { tone: 'quiet', text: 'No practice in the last 7 days' };
    else if (activeDays >= 5) head = { tone: 'good', text: 'Great week: practiced ' + activeDays + ' of 7 days' };
    else if (activeDays >= 3) head = { tone: 'ok', text: 'Steady: practiced ' + activeDays + ' of 7 days' };
    else head = { tone: 'low', text: 'Light week: practiced ' + activeDays + ' of 7 days' };

    // Winter Break Plan
    var plan = null, notes = [];
    var S = BP ? BP.settings(profile.breakPlan) : null;
    if (S) {
      var today = localIso(now), at = BP.where(S, today), cp = BP.checkupParts(stats), sm = BP.summarize(S, stats.planLog || {}, today);
      var todayRow = sm.rows.filter(function (r) { return r.date === today; })[0] || null;
      plan = {
        state: at.state, day: at.day, total: at.total, checkupDone: cp.doneCount, checkupTotal: cp.parts.length, checkupComplete: cp.complete,
        todayBlocks: todayRow ? todayRow.blocks.map(function (b) { return { label: b.label, done: b.done }; }) : BP.BLOCKS.map(function (b) { return { label: b.label, done: false }; }),
        todayDone: todayRow ? todayRow.done : 0, daysFull: sm.daysFull, blocksDone: sm.blocksDone, minutes: Math.round((sm.secs || 0) / 60), stuck: sm.stuck || []
      };
      // lesson names: the plan log keeps every block's goal (with titles); fall back to a readable version of the id
      var names = {};
      Object.keys(stats.planLog || {}).forEach(function (d) { Object.keys(stats.planLog[d] || {}).forEach(function (b) { var g = (stats.planLog[d][b] || {}).goal; ((g && g.items) || []).forEach(function (it) { if (it && it.setId && it.title) names[it.setId] = it.title; }); }); });
      plan.stuck = plan.stuck.map(function (id) { return names[id] || String(id).replace(/^g4-|^cp-/, '').replace(/-/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }); });
      if (plan.stuck.length) notes.push({ tone: 'act', text: 'Needs you: ' + plan.stuck.slice(0, 3).join(', ') + (plan.stuck.length > 3 ? ' and ' + (plan.stuck.length - 3) + ' more' : '') + '. ' + (o.name || profile.name || 'Your child') + ' tried ' + (BP.STUCK_TRIES || 3) + ' times without passing, so the plan moved on. Sit down together on it.' });
      if (at.state !== 'before' && at.state !== 'after' && !cp.complete) notes.push({ tone: 'act', text: 'Break plan check-up: ' + cp.doneCount + ' of ' + cp.parts.length + ' parts done. The daily blocks stay locked until it is finished.' });
      if (at.state === 'active' && cp.complete) {
        var yRow = sm.rows.filter(function (r) { return r.date < today; }).slice(-1)[0];
        if (yRow && yRow.done < 4) notes.push({ tone: 'info', text: 'Last plan day: ' + yRow.done + ' of 4 blocks finished.' });
      }
      if (S.lock && at.state !== 'before' && at.state !== 'after') {
        plan.breakMode = true;
        var ow = BP.makeupOwed(S, stats.planLog || {}, today), owedN = ow.reading + ow.math;
        if (owedN > 0) notes.push({ tone: 'act', text: 'Break mode: ' + (o.name || profile.name || 'your child') + ' still owes ' + owedN + ' block' + (owedN === 1 ? '' : 's') + ' from missed sessions (' + ow.reading + ' reading, ' + ow.math + ' math). They come back as make-up blocks on the next plan days, and the app stays locked until each day is done.' });
      }
      // rewards he earned but you have not handed over yet; and how the mid-break re-check went
      var rw = BP.rewardStatus(S, stats.planLog || {}, stats.rewardsGiven, today).list.filter(function (r) { return r.earned && !r.given; });
      if (rw.length) notes.push({ tone: 'act', text: (o.name || profile.name || 'Your child') + ' earned ' + (rw.length === 1 ? 'a reward' : rw.length + ' rewards') + ': ' + rw.slice(0, 3).map(function (r) { return r.title; }).join(', ') + '. Tap "Given" in the Parent page once you have handed ' + (rw.length === 1 ? 'it' : 'them') + ' over.' });
      var fr2 = BP.finalReport(stats);
      if (fr2) notes.push({ tone: 'good', text: 'FAST practice test: ' + fr2.before.pct + '% at the start, ' + fr2.after.pct + '% at the end of the break.' });
      var gr = BP.growth(stats);
      if (gr.up + gr.same + gr.down > 0 && BP.recheckParts(stats).complete) notes.push({ tone: 'good', text: 'Mid-break re-check: ' + (gr.pctBefore !== null ? gr.pctBefore + '% right at the start, ' + gr.pctAfter + '% now; ' : '') + gr.up + ' unit' + (gr.up === 1 ? '' : 's') + ' got stronger.' });
    }

    // practice notes, most useful first
    var sPct = (W.stories || {}).pct, mPct = (W.math || {}).pct, skPct = (W.skills || {}).pct;
    if (activeDays === 0) notes.push({ tone: 'act', text: 'Nothing was practiced this week. Even 10 minutes a day helps. ' + (plan ? 'Start with the Winter Break Plan on his home screen.' : 'The daily mission on his home screen is a good place to start.') });
    else {
      if (nStories < goal && !plan) notes.push({ tone: 'info', text: 'Reading: ' + plural(nStories, 'story', 'stories') + ' this week, goal is ' + goal + '.' });
      if (nStories >= 2 && sPct !== null && sPct !== undefined && sPct < 60) notes.push({ tone: 'act', text: 'Story quizzes averaged ' + sPct + '%. Reading the story aloud together first can help.' });
      if (nMath >= 2 && mPct !== null && mPct !== undefined && mPct < 60) notes.push({ tone: 'act', text: 'Math sets averaged ' + mPct + '%. Look at the toughest set in the full report.' });
      if (nRounds === 0 && !plan) notes.push({ tone: 'info', text: 'No Reading Skills rounds this week.' });
      if (skPct !== null && skPct !== undefined && (W.skills || {}).prevPct !== null && (W.skills || {}).prevPct !== undefined && skPct > W.skills.prevPct) notes.push({ tone: 'good', text: 'Reading Skills accuracy went up from ' + W.skills.prevPct + '% to ' + skPct + '%.' });
      if (nStories >= goal && !plan) notes.push({ tone: 'good', text: 'Weekly reading goal reached (' + nStories + ' of ' + goal + ' stories).' });
      if ((W.daily || {}).on && W.daily.days < 5) notes.push({ tone: 'info', text: 'Daily goal met on ' + W.daily.days + ' of the last 7 days.' });
      if ((W.words || {}).learnedThisWeek > 0) notes.push({ tone: 'good', text: plural(W.words.learnedThisWeek, 'spelling word', 'spelling words') + ' learned this week.' });
    }
    // weekly 1-minute fluency check (needs a grown-up to listen): a nudge from Thursday on if it is not done, good news when it is
    if (FL) {
      var wkToday = localIso(now), checks = stats.fluencyChecks || [], cst = FL.checkStatus(checks, wkToday), csum = FL.checkSummary(checks, wkToday);
      if (cst.done && csum) notes.push({ tone: 'good', text: 'Weekly reading-speed check: ' + csum.last + ' words per minute' + (csum.trend === 'up' ? ' (faster than the last few checks)' : csum.trend === 'down' ? ' (slower than the last few)' : '') + '.' });
      else if (!cst.done && new Date(now).getDay() !== 1 && new Date(now).getDay() !== 2 && new Date(now).getDay() !== 3) notes.push({ tone: 'info', text: 'Weekly 1-minute reading check not done yet (3 minutes, you listen: Test Prep, then Fluency Practice).' });
    }
    // things that need you first, then the rest; at most 4 lines
    var rank = { act: 0, info: 1, good: 2 };
    notes = notes.map(function (n, i) { n.i = i; return n; }).sort(function (a, b) { return rank[a.tone] - rank[b.tone] || a.i - b.i; }).slice(0, 4).map(function (n) { return { tone: n.tone, text: n.text }; });

    return {
      name: o.name || profile.name || '', headline: head, dots: ds, activeDays: activeDays, todayActive: todayActive,
      lastActive: last || null, daysSince: last ? Math.floor((now - last) / DAY) : null,
      stats: { stories: nStories, math: nMath, rounds: nRounds, xp: W.xp || 0, streak: W.streak || stats.currentStreak || 0 },
      plan: plan, notes: notes
    };
  }

  var api = { build: build, localIso: localIso, dots: dots };
  if (typeof window !== 'undefined') window.ThisWeek = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
