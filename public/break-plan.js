// break-plan.js — the Winter Break Plan: a timed morning and afternoon session each day, with a reading block and a math block in each.
//
//   A BLOCK is finished only when BOTH are true:
//     1. GOAL met  — real evidence in his saved results (a lesson passed, skill-round questions answered at 70%+, a new story quiz at 80%+ ...), and
//     2. TIME done — ALL of the block's minutes worked (active time; idle and hidden-tab time does not count). Two blocks a session, so blockMin 23 = at least 46 active minutes per session.
//   The timer running out does NOT finish a block. If time is up and the goal is not met, the block stays open.
//   A lesson he has tried 3 times without passing counts as "needs a grown-up" (it is handled, and flagged for the parent), so one hard lesson cannot trap him.
//
//   The plan never pre-assigns a calendar of lessons. Each block takes the next unfinished items from a queue, so a missed day just means the queue waits.
//   The math queue comes from the check-up (placement), the school's current unit first; the reading blocks come from the Reading Course.
//
// All dates are LOCAL dates (YYYY-MM-DD), not UTC, so an afternoon session never lands on "tomorrow".
// Pure functions (no DOM, no Firebase). Browser: window.BreakPlan. Node: require().
(function () {
  var MIN_SHARE = 1;                         // share of the block's minutes that must be worked (the whole block, so a session is never shorter than 2 x blockMin)
  var READ_Q = 8, READ_PCT = 0.7;            // skill round goal: 8 questions answered, 70% right on the first try
  var STORY_PCT = 0.8;                       // new story quiz goal
  var MATH_ITEMS = 2;                        // lessons/checkpoint sets per math block
  var STUCK_TRIES = 3;                       // tries without passing = needs a grown-up
  var GRACE_MS = 30000;                      // clock difference allowed between this device and the server's timestamps
  var STRONG = 0.8, REVIEW = 0.6;            // placement levels

  var BLOCKS = [
    { id: 'am-reading', session: 'morning', subject: 'reading', label: 'Morning reading', emoji: '📖' },
    { id: 'am-math', session: 'morning', subject: 'math', label: 'Morning math', emoji: '🔢' },
    { id: 'pm-reading', session: 'afternoon', subject: 'reading', label: 'Afternoon reading', emoji: '📚' },
    { id: 'pm-math', session: 'afternoon', subject: 'math', label: 'Afternoon math', emoji: '➗' }
  ];

  // The check-up: what he is placed on. Math is 4 questions per unit; vocabulary is 4 per bank skill; plus FAST Practice Test 2.
  var CHECKUP_PARTS = [
    { id: 'mathA', title: 'Math check-up 1', sub: 'Units 1 to 6: numbers, multiplication, division, equations, factors, fractions', minutes: 12, units: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6'], per: 4 },
    { id: 'mathB', title: 'Math check-up 2', sub: 'Units 7 to 12: fraction operations, decimals, measurement, angles, area, data', minutes: 12, units: ['u7', 'u8', 'u9', 'u10', 'u11', 'u12'], per: 4 },
    { id: 'vocab', title: 'Word skills check-up', sub: 'Context clues, word parts and figurative language', minutes: 8, skills: ['context-clues', 'word-parts', 'figurative'], per: 4 },
    { id: 'readTest', title: 'FAST Practice Test 2', sub: 'Two passages and 10 questions, like the real test', minutes: 20, testId: 'pt-2' }
  ];

  // ── dates ────────────────────────────────────────────────────────────────────
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0) : null; }
  function addDays(s, n) { var d = parseIso(s); d.setDate(d.getDate() + n); return iso(d); }
  function isWeekend(s) { var g = parseIso(s).getDay(); return g === 0 || g === 6; }

  // ── breaks, rewards and the mid-break re-check (settings) ─────────────────────
  var REST_OPTIONS = [0, 3, 5, 10];            // minutes of break offered between the reading and math block of a session (0 = never offered)
  function restMin(v) { if (v === undefined || v === null || v === '') return 5; var n = parseInt(v, 10); return REST_OPTIONS.indexOf(n) >= 0 ? n : 5; }
  var REST_FRESH_MS = 30 * 60000;              // a break is only offered right after the first block of the session was finished
  var RECHECK_MIN_DAYS = 6;                    // shorter breaks get no re-check
  var REWARD_MAX = 4;
  function rewardKey(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'reward'; }
  // rewards the parent promises (no money): [{ t: 'Pizza night', d: 5 }] = after 5 FULL days (all 4 blocks finished). Progress never goes backwards.
  function rewardList(raw) {
    var out = [], seen = {};
    (Array.isArray(raw) ? raw : []).forEach(function (r) {
      if (!r || out.length >= REWARD_MAX) return;
      var t = String(r.t || '').replace(/\s+/g, ' ').trim().slice(0, 40), d = parseInt(r.d, 10), k = rewardKey(t);
      if (t && d >= 1 && d <= 60 && !seen[k]) { seen[k] = 1; out.push({ t: t, d: d, key: k }); }
    });
    return out.sort(function (a, b) { return a.d - b.d; });
  }

  // days the parent excused (sick day, a trip): [YYYY-MM-DD] inside the break. An excused day is simply not a plan day: no sessions, no lock, no make-up owed, nothing missed
  // for the money or the rewards, and the money rates are worked out over the remaining plan days.
  function cleanDates(list, start, end) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (d) { if (parseIso(d) && d >= start && d <= end && out.indexOf(d) < 0 && out.length < 60) out.push(d); });
    return out.sort();
  }

  // raw = StudentProfiles.breakPlan -> normalised settings, or null when the plan is not set up
  function settings(raw) {
    raw = raw || {};
    var a = parseIso(raw.start), b = parseIso(raw.end);
    if (!raw.on || !a || !b || a > b) return null;
    var min = parseInt(raw.blockMin, 10);
    var lockSince = parseIso(raw.lockSince) ? raw.lockSince : null, unlockedOn = parseIso(raw.unlockedOn) ? raw.unlockedOn : null;
    var ex = cleanDates(raw.excused, raw.start, raw.end);
    if (!planDays({ start: raw.start, end: raw.end, weekends: raw.weekends === true, excused: [] }).filter(function (d) { return ex.indexOf(d) < 0; }).length) ex = [];   // never excuse every day
    var out = { start: raw.start, end: raw.end, weekends: raw.weekends === true, excused: ex, blockMin: (min >= 10 && min <= 40) ? min : 23, schoolUnit: /^u([1-9]|1[0-2])$/.test(raw.schoolUnit) ? raw.schoolUnit : 'u6',
      lock: raw.lock === true, makeup: raw.makeup === true, lockSince: lockSince, unlockedOn: unlockedOn, pay: payRates(raw.pay, { start: raw.start, end: raw.end, weekends: raw.weekends === true, excused: ex }),
      rest: restMin(raw.rest), recheck: raw.recheck !== false, rewards: rewardList(raw.rewards), recheckDate: null };
    var days = planDays(out);
    if (out.recheck && days.length >= RECHECK_MIN_DAYS) out.recheckDate = days[Math.floor(days.length / 2)];   // the middle of the break
    return out;
  }
  function planDays(s) {
    var out = [], d = s.start;
    for (var i = 0; i < 120 && d <= s.end; i++, d = addDays(d, 1)) if ((s.weekends || !isWeekend(d)) && (s.excused || []).indexOf(d) < 0) out.push(d);
    return out;
  }
  // where are we? state: before | active | rest (a weekend off) | after
  function where(s, today) {
    var days = planDays(s);
    if (!days.length) return { state: 'after', total: 0, day: 0, next: null };
    if (today < s.start) return { state: 'before', total: days.length, day: 0, next: days[0] };
    if (today > s.end) return { state: 'after', total: days.length, day: days.length, next: null };
    var idx = days.indexOf(today);
    if (idx < 0) return { state: 'rest', total: days.length, day: days.filter(function (d) { return d < today; }).length, next: days.filter(function (d) { return d > today; })[0] || null };
    return { state: 'active', total: days.length, day: idx + 1, next: null };
  }
  function blockSpecs(s) {
    return BLOCKS.map(function (b) { var minutes = s.blockMin; return { id: b.id, session: b.session, subject: b.subject, label: b.label, emoji: b.emoji, minutes: minutes, minSecs: Math.round(minutes * 60 * MIN_SHARE) }; });
  }

  // ── money (optional): the child earns for questions right on the FIRST try and loses for questions wrong on the first try ─────────────
  //   rates are whole cents. A block also pays a bonus when it is finished. Each BLOCK is floored at $0 (he can never owe money, a bad block never cancels a good one, and a bad day never eats an earlier day),
  //   and the saved total is paid out by the parent at the end of the break. A question counts once however many tries it took.
  var PAY_DEFAULT = { right: 2, wrong: 5, block: 25 };
  function cents(v, d) { var n = parseInt(v, 10); return n >= 0 && n <= 500 ? n : d; }
  // The parent sets ONE number: the most he can ever be paid for the whole break (budget, in cents). The per-answer amounts are worked out from it and
  // the number of plan days left, assuming about PAY_QS questions a day: half of a perfect day's pay comes from the four block bonuses, half from first-try answers,
  // and a miss costs 2.5x a right answer. The saved total is also capped at the budget (see wallet), so the payout can never pass it.
  var PAY_QS = 45;
  function deriveRates(budget, days) {
    var perDay = budget / Math.max(1, days);
    var right = Math.max(1, Math.round(perDay * 0.5 / PAY_QS));
    return { right: right, wrong: Math.max(2, Math.round(right * 2.5)), block: Math.round(perDay * 0.5 / 4) };
  }
  function payRates(raw, plan) {
    var off = { on: false, right: PAY_DEFAULT.right, wrong: PAY_DEFAULT.wrong, block: PAY_DEFAULT.block, since: null, budget: 0 };
    if (!raw || raw.on !== true) return off;
    var since = parseIso(raw.since) ? raw.since : null, budget = parseInt(raw.budget, 10);
    budget = budget >= 100 && budget <= 100000 ? budget : 0;
    if (budget && plan && parseIso(plan.start) && parseIso(plan.end)) {
      var days = planDays({ start: plan.start, end: plan.end, weekends: plan.weekends, excused: plan.excused }).filter(function (d) { return d >= (since || plan.start); }).length;
      var r = deriveRates(budget, days);
      return { on: true, right: r.right, wrong: r.wrong, block: r.block, since: since, budget: budget };
    }
    return { on: true, right: cents(raw.right, PAY_DEFAULT.right), wrong: cents(raw.wrong, PAY_DEFAULT.wrong), block: cents(raw.block, PAY_DEFAULT.block), since: since, budget: budget };
  }
  // saved results -> [{ ts, r, w }] (first-try right, first-try wrong). Results saved without first-try detail (older math sets) are skipped, never guessed.
  // ev: { mathAll:[{ts,total,firstTry}], progressDocs:[{ts,answers:[{correct,attempts}]}], activity:[{ts,n,firstTry}] }
  function payDocs(ev) {
    var out = [];
    (ev.mathAll || []).forEach(function (d) { if (typeof d.firstTry === 'number' && d.total > 0) out.push({ ts: d.ts, r: Math.min(d.firstTry, d.total), w: Math.max(0, d.total - d.firstTry) }); });
    (ev.progressDocs || []).forEach(function (p) {
      var a = p.answers; if (!a || !a.length) return;
      var r = a.filter(function (x) { return x && x.correct !== false && x.attempts === 1; }).length; out.push({ ts: p.ts, r: r, w: a.length - r });
    });
    (ev.activity || []).forEach(function (d) { if (d.n > 0) out.push({ ts: d.ts, r: Math.min(d.firstTry || 0, d.n), w: Math.max(0, d.n - (d.firstTry || 0)) }); });
    return out;
  }
  // one plan day. recs = { blockId: { startedAt, done, doneAt } }  -> { blockId: { r, w, c } } for the blocks that started.
  // A result belongs to the LATEST-started block whose window contains it (from its start to when it was finished, or to the end of that day while it is open),
  // so nothing is counted twice and work done after the day's blocks were finished (the app is open then) earns and costs nothing.
  function blockPays(rates, date, recs, docs) {
    var end = parseIso(date); end.setHours(24, 0, 0, 0); var dayEnd = end.getTime();
    var ids = Object.keys(recs || {}).filter(function (id) { return recs[id] && recs[id].startedAt; }), out = {};
    ids.forEach(function (id) { out[id] = { r: 0, w: 0, c: 0 }; });
    (docs || []).forEach(function (d) {
      var best = null;
      ids.forEach(function (id) {
        var rec = recs[id], from = rec.startedAt - GRACE_MS, to = rec.done && rec.doneAt ? rec.doneAt + GRACE_MS : dayEnd;
        if (d.ts >= from && d.ts <= to && (best === null || rec.startedAt > recs[best].startedAt)) best = id;
      });
      if (best !== null) { out[best].r += d.r; out[best].w += d.w; }
    });
    ids.forEach(function (id) { var p = out[id]; p.c = p.r * rates.right - p.w * rates.wrong + (recs[id].done ? rates.block : 0); });
    return out;
  }
  // planLog (every block rec may carry `pay` = { r, w, c, f }) -> the wallet, folded day by day:
  //   a day adds the sum of its blocks, each floored at $0 (a bad block or day never goes below $0), and a MISSED plan day then HALVES everything saved so far (rounded down).
  //   A plan day is missed when fewer than all 4 regular blocks were finished by the end of it. Only days after the day the money was switched on (pay.since) can be missed,
  //   today is never missed yet, rest days and weekends that are off are not plan days. paid = cents the parent already paid out (the plan expects one payout at the end).
  function wallet(S, planLog, paid, today) {
    planLog = planLog || {};
    var since = S && S.pay && S.pay.since, cap = (S && S.pay && S.pay.budget) || 0, dates = {}, planSet = {}, days = [], bal = 0, earned = 0, lostTotal = 0;
    if (S) planDays(S).forEach(function (d) { planSet[d] = 1; if (since && d > since && d < today) dates[d] = 1; });
    Object.keys(planLog).forEach(function (d) { dates[d] = 1; });
    Object.keys(dates).sort().forEach(function (date) {
      var day = planLog[date] || {}, r = 0, w = 0, c = 0, raw = 0, any = false, done = 0;
      BLOCKS.forEach(function (b) { if ((day[b.id] || {}).done) done++; });
      Object.keys(day).forEach(function (id) { var p = (day[id] || {}).pay; if (p) { r += p.r || 0; w += p.w || 0; raw += p.c || 0; c += Math.max(0, p.c || 0); any = true; } });   // each BLOCK is floored at $0: a bad block earns nothing but never cancels a good one
      var cs = c, missed = !!(S && since && planSet[date] && date > since && date < today && done < BLOCKS.length), lost = 0;
      bal += cs; earned += cs;
      if (cap && bal > cap) bal = cap;                       // never more than the budget
      if (missed) { lost = bal - Math.floor(bal / 2); bal -= lost; lostTotal += lost; }
      if (any || missed) days.push({ date: date, r: r, w: w, net: raw, cents: cs, missed: missed, lost: lost, saved: bal });
    });
    paid = paid || 0;
    return { days: days, earned: earned, lost: lostTotal, paid: paid, balance: Math.max(0, bal - paid) };
  }
  function money(c) { c = Math.round(c || 0); return (c < 0 ? '-' : '') + '$' + (Math.abs(c) / 100).toFixed(2); }

  // ── make-up work (break mode) ───────────────────────────────────────────────
  // With the app lock on, a block that was not finished on a plan day (from the day the lock was switched on, `lockSince`) is owed: it comes back the next
  // plan day as an extra "make-up" block of the same subject (ids mu1-reading, mu1-math, mu2-reading ...). Make-up blocks done on earlier days pay the debt off.
  // At most MAKEUP_MAX make-up blocks per subject on one day, so a long absence is worked off over several days instead of in one sitting.
  var MAKEUP_MAX = 2;
  // -> { reading, math (blocks still owed), slots: { reading, math } (make-up blocks for today), days: [{ date, missed: [blockId] }] }
  function makeupOwed(s, planLog, today, voluntary) {
    planLog = planLog || {};
    var out = { reading: 0, math: 0, slots: { reading: 0, math: 0 }, days: [] };
    if (!s || (!voluntary && (!s.lock || !s.lockSince || !s.makeup))) return out;
    var since = voluntary ? s.start : s.lockSince;   // optional rest-day make-up counts every missed plan day since the break began (not only since Break mode was switched on)   // make-up work is OFF on plan days unless breakPlan.makeup === true; on rest days (weekends, days off) `voluntary` offers it as optional extra work
    var missed = { reading: 0, math: 0 }, paid = { reading: 0, math: 0 };
    planDays(s).forEach(function (d) {
      if (d >= today || d < since) return;
      var day = planLog[d] || {}, miss = [];
      BLOCKS.forEach(function (b) { if (!(day[b.id] || {}).done) { miss.push(b.id); missed[b.subject]++; } });
      if (miss.length) out.days.push({ date: d, missed: miss });
    });
    Object.keys(planLog).forEach(function (d) {
      if (d >= today) return;
      var day = planLog[d] || {};
      Object.keys(day).forEach(function (id) { var m = /^mu\d+-(reading|math)$/.exec(id); if (m && day[id] && day[id].done) paid[m[1]]++; });
    });
    out.reading = Math.max(0, missed.reading - paid.reading); out.math = Math.max(0, missed.math - paid.math);
    out.slots = { reading: Math.min(MAKEUP_MAX, out.reading), math: Math.min(MAKEUP_MAX, out.math) };
    return out;
  }
  // the extra blocks for today, same shape as blockSpecs
  function makeupSpecs(s, slots) {
    var out = [], n = Math.max(slots.reading || 0, slots.math || 0);
    for (var i = 1; i <= n; i++) ['reading', 'math'].forEach(function (sub) {
      if (i > (slots[sub] || 0)) return;
      out.push({ id: 'mu' + i + '-' + sub, session: 'makeup', subject: sub, label: 'Make-up ' + sub, emoji: sub === 'reading' ? '🔁' : '🔂', minutes: s.blockMin, minSecs: Math.round(s.blockMin * 60 * MIN_SHARE) });
    });
    return out;
  }
  // goals for the make-up blocks: new stories / lessons that today's own blocks do not use. A block that already started keeps its goal (frozen = { id: goal }).
  // o: { course, RC, meta, readIds, grade, queue, usedStories: [ids], usedSetIds: [ids], frozen: {} }
  function makeupGoals(o, specs) {
    var goals = {}, skipStories = (o.usedStories || []).slice(), used = (o.usedSetIds || []).slice(), frozen = o.frozen || {};
    specs.forEach(function (sp) {
      if (frozen[sp.id]) {
        goals[sp.id] = frozen[sp.id];
        if (frozen[sp.id].type === 'story') frozen[sp.id].picks.forEach(function (p) { skipStories.push(p.id); });
        if (frozen[sp.id].type === 'math') frozen[sp.id].items.forEach(function (i) { used.push(i.setId); });
        return;
      }
      if (sp.subject === 'reading') {
        var g = storyGoal({ course: o.course, RC: o.RC, meta: o.meta, readIds: o.readIds, grade: o.grade }, skipStories);
        g.picks.forEach(function (p) { skipStories.push(p.id); });
        goals[sp.id] = g;
      } else {
        var left = ((o.queue && o.queue.items) || []).filter(function (i) { return used.indexOf(i.setId) < 0; });
        var g2 = mathGoal({ items: left }, 0);
        if (g2.type === 'math') g2.items.forEach(function (i) { used.push(i.setId); });
        goals[sp.id] = g2;
      }
    });
    return goals;
  }
  // Is the app open right now? `unlockedDay` = the local date plan.html saved when everything was done (or the parent opened the day). Pure, shared with plan-lock.js.
  function locked(s, today, unlockedDay) {
    if (!s || !s.lock) return false;
    if (where(s, today).state !== 'active') return false;
    if (s.unlockedOn === today || unlockedDay === today) return false;
    return true;
  }

  // ── check-up and placement ───────────────────────────────────────────────────
  function levelOf(c, t) { if (!t) return null; var r = c / t; return r >= STRONG ? 'strong' : r >= REVIEW ? 'review' : 'weak'; }

  // stats = StudentStats. -> [{ ...part, done, date }] and whether all are finished
  function checkupParts(stats) {
    stats = stats || {};
    var parts = ((stats.checkup || {}).parts) || {}, hist = stats.ptHistory || [];
    var list = CHECKUP_PARTS.map(function (p) {
      var rec = parts[p.id], done = !!rec;
      if (p.testId) { var h = hist.filter(function (x) { return x.id === p.testId; })[0]; done = !!h; rec = h ? { d: h.d } : null; }
      return { id: p.id, title: p.title, sub: p.sub, minutes: p.minutes, done: done, date: rec ? (rec.d || '') : '', href: p.testId ? 'practice-test.html?test=' + p.testId : 'checkup.html?part=' + p.id, test: !!p.testId };
    });
    return { parts: list, complete: list.every(function (p) { return p.done; }), doneCount: list.filter(function (p) { return p.done; }).length };
  }
  // -> { math: { u1: { c, t, pct, level } }, vocab: { skillId: {...} } }
  // The mid-break re-check (StudentStats.recheck) is POOLED with the first check-up: 8 answers a unit instead of 4 is a steadier picture, and a unit he has fixed stops being queued.
  function placement(stats) {
    var cu = (stats && stats.checkup) || {}, rc = (stats && stats.recheck) || {}, out = { math: {}, vocab: {} };
    ['math', 'vocab'].forEach(function (k) {
      var ids = Object.keys(cu[k] || {}); Object.keys(rc[k] || {}).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
      ids.forEach(function (id) {
        var v = (cu[k] || {})[id] || {}, w = (rc[k] || {})[id] || {}, c = (v.c || 0) + (w.c || 0), t = (v.t || 0) + (w.t || 0);
        out[k][id] = { c: c, t: t, pct: t ? Math.round(100 * c / t) : null, level: levelOf(c, t) };
      });
    });
    return out;
  }

  // ── mid-break re-check ──────────────────────────────────────────────────────
  // Halfway through the plan the afternoon math block becomes the re-check: the same math and word-skill parts as the check-up (new questions), on checkup.html?round=2.
  // Saved in StudentStats.recheck = { parts: { mathA: { d, at, secs } }, math: { u1: { c, t } }, vocab: { skillId: { c, t } } }; `at` (ms) is how the block sees it was done since it started.
  function recheckParts(stats) {
    var done = ((stats && stats.recheck) || {}).parts || {};
    var list = CHECKUP_PARTS.filter(function (p) { return !p.testId; }).map(function (p) {
      var r = done[p.id];
      return { id: p.id, title: p.title, sub: p.sub, minutes: p.minutes, done: !!r, at: r ? (r.at || 0) : 0, date: r ? (r.d || '') : '', href: 'checkup.html?round=2&part=' + p.id };
    });
    return { parts: list, complete: list.every(function (p) { return p.done; }), doneCount: list.filter(function (p) { return p.done; }).length };
  }
  // is the afternoon math block today the re-check? (the check-up must be done; once it is missed it stays due on every later plan day until it is taken)
  function recheckDue(s, today, stats) {
    if (!s || !s.recheckDate || today < s.recheckDate) return false;
    return checkupParts(stats).complete && !recheckParts(stats).complete;
  }
  function recheckGoal(stats) {
    var rp = recheckParts(stats);
    return { type: 'recheck', parts: rp.parts.map(function (p) { return { id: p.id, label: p.title, minutes: p.minutes }; }),
      title: 'Mid-break re-check: see how much you have grown', href: 'checkup.html?round=2' };
  }
  var RANK = { weak: 0, review: 1, strong: 2 };
  // before (check-up) vs after (re-check) for every unit / skill that has both -> { math: [{ id, before, after, change }], vocab: [...], up, same, down, pctBefore, pctAfter }
  function growth(stats) {
    var cu = (stats && stats.checkup) || {}, rc = (stats && stats.recheck) || {}, out = { math: [], vocab: [], up: 0, same: 0, down: 0, pctBefore: null, pctAfter: null };
    var cb = 0, tb = 0, ca = 0, ta = 0;
    ['math', 'vocab'].forEach(function (k) {
      Object.keys(rc[k] || {}).forEach(function (id) {
        var a = (cu[k] || {})[id], b = rc[k][id];
        if (!a || !a.t || !b || !b.t) return;
        var la = levelOf(a.c, a.t), lb = levelOf(b.c, b.t), ch = RANK[lb] > RANK[la] ? 'up' : RANK[lb] < RANK[la] ? 'down' : 'same';
        out[k].push({ id: id, before: { c: a.c, t: a.t, level: la }, after: { c: b.c, t: b.t, level: lb }, change: ch });
        out[ch]++; cb += a.c; tb += a.t; ca += b.c; ta += b.t;
      });
    });
    if (tb && ta) { out.pctBefore = Math.round(100 * cb / tb); out.pctAfter = Math.round(100 * ca / ta); }
    return out;
  }

  // ── final practice test (the last plan day) ─────────────────────────────────
  // On the LAST plan day the afternoon reading block is a full FAST practice test he has not taken yet (a different one from the check-up's Practice Test 2), so the parent has
  // one more real number next to the first. If the last day is missed or excused it is simply not given (excused days are not plan days, so the last day moves back).
  var FINAL_TESTS = ['pt-7', 'pt-6', 'pt-4'];
  function finalTest(stats) {
    var h = (stats && stats.ptHistory) || [];
    for (var i = 0; i < FINAL_TESTS.length; i++) if (!h.some(function (x) { return x.id === FINAL_TESTS[i]; })) return FINAL_TESTS[i];
    return null;
  }
  function finalDue(s, today, stats) {
    var days = s ? planDays(s) : [];
    return !!(days.length >= 3 && days[days.length - 1] === today && finalTest(stats));
  }
  function finalGoal(stats) {
    var id = finalTest(stats);
    return { type: 'test', testId: id, final: true, title: 'Final FAST practice test: see how much you have grown', href: 'practice-test.html?test=' + id, emoji: '📝' };
  }
  // first practice test (the check-up's pt-2) against the latest final one -> { before, after, change, skills: [{ id, before, after }] } or null
  function finalReport(stats) {
    var h = (stats && stats.ptHistory) || [], pre = null, fin = null;
    h.forEach(function (x) { if (x.id === 'pt-2') pre = x; if (FINAL_TESTS.indexOf(x.id) >= 0) fin = x; });
    if (!pre || !fin) return null;
    var skills = [];
    Object.keys(fin.k || {}).forEach(function (id) {
      var a = (pre.k || {})[id], b = fin.k[id];
      if (a && b && a[1] >= 2 && b[1] >= 2) skills.push({ id: id, before: Math.round(100 * a[0] / a[1]), after: Math.round(100 * b[0] / b[1]) });
    });
    return { before: { pct: pre.pct, c: pre.c, n: pre.n, d: pre.d }, after: { pct: fin.pct, c: fin.c, n: fin.n, d: fin.d }, change: (fin.pct || 0) - (pre.pct || 0), skills: skills };
  }

  // ── rewards (no money): earned after N full days ─────────────────────────────
  // planLog = StudentStats.planLog (today's records included if you want today to count), given = StudentStats.rewardsGiven (array of reward keys the parent handed out)
  function rewardStatus(s, planLog, given, today) {
    if (!s || !s.rewards || !s.rewards.length) return { full: 0, list: [] };
    var full = summarize(s, planLog || {}, today).daysFull, g = Array.isArray(given) ? given : [];
    return { full: full, list: s.rewards.map(function (r) { return { key: r.key, title: r.t, need: r.d, have: Math.min(full, r.d), earned: full >= r.d, given: g.indexOf(r.key) >= 0 }; }) };
  }
  // should the plan offer a break before this block? (the math block of a session, soon after its reading block was finished, and not already taken/skipped)
  function breakOffered(s, blockId, readingDoneAt, now, taken) {
    if (!s || !s.rest || (blockId !== 'am-math' && blockId !== 'pm-math') || !readingDoneAt || taken) return false;
    return now - readingDoneAt >= 0 && now - readingDoneAt <= REST_FRESH_MS + s.rest * 60000;
  }

  // ── math queue ───────────────────────────────────────────────────────────────
  // Accuracy of one saved result = questions right on the FIRST try. (`score` is always = `total` for story and math quizzes, because a question only finishes once it is
  // right, so it cannot tell a careful answer from a guess. Results saved before `firstTry` existed fall back to `score`.)
  function right1(d) { return typeof d.firstTry === 'number' ? d.firstTry : (d.score !== undefined ? d.score : d.quizScore) || 0; }
  function ratio(d) { var t = d.total || d.quizTotal || 0; return t ? right1(d) / t : 0; }

  // o: { MC: MathCourse, status: MathCourse.status(best), placement, schoolUnit, planStartMs, mathDocs: [{ setId, score, total, ts }] }
  // -> { items: [...], stuck: [{ setId, title, tries }], remaining }
  function mathQueue(o) {
    var MC = o.MC, st = o.status, place = (o.placement && o.placement.math) || {};
    var since = o.planStartMs || 0, docs = (o.mathDocs || []).filter(function (d) { return d.ts >= since - GRACE_MS; });
    var tries = {};
    docs.forEach(function (d) {
      tries[d.setId] = (tries[d.setId] || 0) + 1;
    });
    function passedInPlan(setId, pass) { return docs.some(function (d) { return d.setId === setId && ratio(d) >= pass; }); }
    var schoolIdx = Math.max(0, MC.UNITS.map(function (u) { return u.id; }).indexOf(o.schoolUnit || 'u6'));
    var lvl = function (u) { return (place[u.id] || {}).level || null; };
    var order = [];
    // 1) real gaps in units BEFORE the school's current one, 2) the school unit, 3) smaller gaps before it, 4) everything after it (new material)
    MC.UNITS.forEach(function (u, i) { if (i < schoolIdx && lvl(u) === 'weak') order.push(i); });
    order.push(schoolIdx);
    MC.UNITS.forEach(function (u, i) { if (i < schoolIdx && lvl(u) === 'review') order.push(i); });
    MC.UNITS.forEach(function (u, i) { if (i > schoolIdx && lvl(u) !== 'strong') order.push(i); });
    var items = [], stuck = [], school = [], gaps = [];
    order.forEach(function (ui) {
      var x = st.units[ui], u = x.unit, flagged = lvl(u) === 'weak' || lvl(u) === 'review';
      var unitDoneBefore = x.done && !flagged;
      if (unitDoneBefore) return;
      var unitItems = [];
      x.lessons.forEach(function (l, li) {
        var pass = MC.DONE_AT, doneBefore = l.done && !flagged;
        if (doneBefore || passedInPlan(l.id, pass)) return;
        if ((tries[l.id] || 0) >= STUCK_TRIES) { stuck.push({ setId: l.id, title: l.title, tries: tries[l.id], unit: u.n }); return; }
        unitItems.push({ setId: l.id, title: l.title, emoji: l.emoji, unitId: u.id, unitN: u.n, unitTitle: u.title, kind: 'lesson', pass: pass, review: flagged, href: 'math-quiz.html?set=' + l.id });
      });
      var cpId = u.checkpointId;
      if (!passedInPlan(cpId, MC.PASS_AT) && (tries[cpId] || 0) < STUCK_TRIES && !(x.checkpoint.done && !flagged)) {
        unitItems.push({ setId: cpId, title: 'Unit ' + u.n + ' Checkpoint', emoji: '🏁', unitId: u.id, unitN: u.n, unitTitle: u.title, kind: 'checkpoint', pass: MC.PASS_AT, review: false, href: 'math-quiz.html?set=' + cpId });
      } else if ((tries[cpId] || 0) >= STUCK_TRIES && !passedInPlan(cpId, MC.PASS_AT)) stuck.push({ setId: cpId, title: 'Unit ' + u.n + ' Checkpoint', tries: tries[cpId], unit: u.n });
      items = items.concat(unitItems);
      (ui < schoolIdx ? gaps : school).push.apply(ui < schoolIdx ? gaps : school, unitItems);
    });
    return { items: items, school: school, gaps: gaps, stuck: stuck, remaining: items.length, schoolUnit: MC.UNITS[schoolIdx].id };
  }

  // ── reading goals ────────────────────────────────────────────────────────────
  // o: { course: ReadingCourse.status(...), RC: ReadingCourse, meta: STORIES_META, readIds: {storyId: 1} (read before this block), grade }
  function fallbackStories(meta, readIds, grade, n) {
    return (meta || []).filter(function (m) { return m && !m.book && !readIds[m.id] && m.level !== 'challenge' && typeof m.rg === 'number' && m.rg <= grade + 1.5; })
      .sort(function (a, b) { return Math.abs(a.rg - grade) - Math.abs(b.rg - grade); }).slice(0, n || 3);
  }
  function storyGoal(o, skipIds) {
    var n = o.course && o.course.next, picks = [];
    var skip = skipIds || [], keep = function (m) { return skip.indexOf(m.id) < 0; };
    if (n && n.kind === 'unit') picks = (o.RC.storyPicks(o.meta, o.readIds, n.skillId, o.grade || 4, 9) || []).filter(keep);
    if (!picks.length) picks = fallbackStories(o.meta, o.readIds, o.grade || 4, 9).filter(keep);
    picks = picks.slice(0, 3);
    return { type: 'story', pct: STORY_PCT, picks: picks.map(function (m) { return { id: m.id, title: m.title, emoji: m.coverEmoji || '📖' }; }), skillId: n && n.skillId || '',
      title: 'Read a new story and get 80% right on the first try in its quiz', href: picks.length ? 'read.html?story=' + picks[0].id : 'library.html' };
  }
  function readingGoals(o) {
    var n = o.course && o.course.next, am;
    if (n && n.kind === 'unit' && n.action === 'rounds') {
      am = { type: 'skillRound', skillId: n.skillId, need: READ_Q, pct: READ_PCT, title: n.title + ': answer ' + READ_Q + ' questions, 70% right on the first try', href: n.href, emoji: n.emoji };
    } else if (n && (n.kind === 'check' || n.kind === 'final')) {
      am = { type: 'test', testId: n.testId, title: n.title, href: n.href, emoji: '📝' };
    } else am = storyGoal(o, []);
    var skip = (am.type === 'story' ? am.picks.map(function (p) { return p.id; }) : []).concat(o.skipStories || []);
    var pm = storyGoal(o, skip);
    return { 'am-reading': am, 'pm-reading': pm };
  }
  function mathGoal(queue, takeFrom) {
    var items = queue.items.slice(takeFrom || 0, (takeFrom || 0) + MATH_ITEMS);
    // Nothing left in the queue: a review goal that can still be finished (16 math questions at 75%)
    if (!items.length) return { type: 'mathAny', need: 16, pct: 0.75, title: 'Math review: answer 16 questions, 75% right on the first try', href: 'math-course.html' };
    return { type: 'math', items: items.map(function (i) { return { setId: i.setId, title: i.title, emoji: i.emoji, kind: i.kind, pass: i.pass, unitN: i.unitN, unitTitle: i.unitTitle, review: i.review, href: i.href }; }),
      title: 'Pass ' + items.length + ' math ' + (items.length === 1 ? 'set' : 'sets') + ' (75% right on the first try)', href: items[0].href };
  }
  // Morning math keeps pace with SCHOOL (his current unit, then what comes next); afternoon math fills the GAPS the check-up found
  // (earlier units he was weak in). If one list is empty the other covers it. amItems = the morning block's frozen items, if it already started.
  function mathGoals(queue, amFrozen) {
    var school = queue.school || queue.items, gaps = queue.gaps || [];
    var take = function (list, skip) { return list.filter(function (i) { return skip.indexOf(i.setId) < 0; }); };
    var am = amFrozen ? amFrozen : (school.length ? school : gaps).slice(0, MATH_ITEMS);
    if (!amFrozen && am.length < MATH_ITEMS) am = am.concat(take(gaps.concat(school), am.map(function (i) { return i.setId; })).slice(0, MATH_ITEMS - am.length));
    var amIds = am.map(function (i) { return i.setId; });
    var pm = take(gaps, amIds).slice(0, MATH_ITEMS);
    if (pm.length < MATH_ITEMS) pm = pm.concat(take(school, amIds.concat(pm.map(function (i) { return i.setId; }))).slice(0, MATH_ITEMS - pm.length));
    return { am: mathGoal({ items: am }, 0), pm: mathGoal({ items: pm }, 0) };
  }

  // ── evaluating a block ───────────────────────────────────────────────────────
  // goal: the frozen goal.  ev: { startedAt, date, mathAll:[{setId,score,total,ts}], progress:[{storyId,score,total,ts}], activity:[{skillId,firstTry,n,ts}], ptHistory, priorStoryIds:{} }
  function evaluate(goal, ev) {
    var from = (ev.startedAt || 0) - GRACE_MS;
    if (!goal) return { met: false, parts: [], stuck: [] };
    if (goal.type === 'math') {
      var stuck = [], parts = goal.items.map(function (it) {
        var mine = (ev.mathAll || []).filter(function (d) { return d.setId === it.setId; });
        var since = mine.filter(function (d) { return d.ts >= from; });
        var best = since.reduce(function (m, d) { return Math.max(m, ratio(d)); }, -1);
        var ok = best >= it.pass;
        var tries = mine.filter(function (d) { return d.ts >= (ev.planStartMs || 0) - GRACE_MS; }).length;
        var needsHelp = !ok && tries >= STUCK_TRIES;
        if (needsHelp) stuck.push(it.setId);
        return { label: it.title, done: ok || needsHelp, detail: ok ? 'Passed (' + Math.round(best * 100) + '% right on the first try)' : needsHelp ? 'Needs a grown-up\'s help (' + tries + ' tries)' : best >= 0 ? 'Best so far ' + Math.round(best * 100) + '% right on the first try, need ' + Math.round(it.pass * 100) + '%. Take it again and think before you answer.' : 'Not tried yet', href: it.href, helped: needsHelp };
      });
      return { met: parts.length > 0 && parts.every(function (p) { return p.done; }), parts: parts, stuck: stuck, empty: parts.length === 0 };
    }
    if (goal.type === 'mathAny') {
      var md = (ev.mathAll || []).filter(function (d) { return d.ts >= from; });
      var mt = md.reduce(function (a, d) { return a + (d.total || 0); }, 0), ms2 = md.reduce(function (a, d) { return a + right1(d); }, 0);
      var mok = mt >= goal.need && ms2 / mt >= goal.pct;
      return { met: mok, stuck: [], parts: [{ label: 'Math review', done: mok, detail: mt ? Math.min(mt, goal.need) + ' of ' + goal.need + ' questions · ' + Math.round(100 * ms2 / mt) + '% right on the first try' + (mt >= goal.need && !mok ? ' (need 75%: do another set and think before you answer)' : '') : 'Not started', href: goal.href }] };
    }
    if (goal.type === 'skillRound') {
      var docs = (ev.activity || []).filter(function (d) { return d.skillId === goal.skillId && d.ts >= from; });
      var n = docs.reduce(function (a, d) { return a + d.n; }, 0), c = docs.reduce(function (a, d) { return a + d.firstTry; }, 0);
      var pct = n ? c / n : 0, enough = n >= goal.need, ok2 = enough && pct >= goal.pct, helped = !ok2 && n >= goal.need * 3;
      return { met: ok2 || helped, stuck: [], parts: [{ label: 'Skill rounds', done: ok2 || helped, helped: helped,
        detail: helped ? 'Needs a grown-up\'s help (3 rounds under 70%)' : n ? Math.min(n, goal.need) + ' of ' + goal.need + ' questions · ' + Math.round(pct * 100) + '% right' + (enough && !ok2 ? ' (need 70%: try another round)' : '') : 'Not started', href: goal.href }] };
    }
    if (goal.type === 'story') {
      var read = (ev.progress || []).filter(function (p) { return p.ts >= from && p.total > 0 && !(ev.priorStoryIds || {})[p.storyId]; });   // total 0 = the daily login bonus record, not a quiz
      var firstOk = function (p) { return p.total && right1(p) / p.total >= goal.pct; };
      var good = read.filter(firstOk), last = read.length ? read[read.length - 1] : null;
      // three new stories without reaching the mark on the first try = needs a grown-up (so one hard quiz cannot trap him)
      var helpedS = !good.length && read.length >= STUCK_TRIES;
      return { met: good.length > 0 || helpedS, stuck: helpedS ? ['Story quizzes (first try)'] : [], parts: [{ label: 'New story + quiz', done: good.length > 0 || helpedS, helped: helpedS,
        detail: good.length ? 'Quiz ' + right1(good[0]) + '/' + good[0].total + ' right on the first try' : helpedS ? 'Needs a grown-up\'s help (3 stories under 80% on the first try)' : last ? 'Quiz ' + right1(last) + '/' + last.total + ' right on the first try, need 80%. Read another story and think before you answer.' : 'Not started', href: last && !good.length ? 'library.html' : goal.href }] };
    }
    if (goal.type === 'recheck') {
      var rcp = ((ev.recheck || {}).parts) || {};
      var rparts = (goal.parts || []).map(function (p) { var r = rcp[p.id], ok3 = !!(r && (r.at || 0) >= from); return { label: p.label, done: ok3, detail: ok3 ? 'Done' : 'Not done yet · about ' + (p.minutes || 10) + ' min', href: 'checkup.html?round=2&part=' + p.id }; });
      return { met: rparts.length > 0 && rparts.every(function (p) { return p.done; }), parts: rparts, stuck: [] };
    }
    if (goal.type === 'test') {
      var taken = (ev.ptHistory || []).some(function (h) { return h.id === goal.testId && h.d === ev.date; });
      return { met: taken, stuck: [], parts: [{ label: goal.title, done: taken, detail: taken ? 'Taken' : 'Not taken yet', href: goal.href }] };
    }
    return { met: false, parts: [], stuck: [] };
  }

  // rec = { startedAt, secs, done, goal }.  Returns the block's state for the plan screen and the timer.
  function blockState(spec, rec, result, unlocked) {
    rec = rec || {};
    var secs = rec.secs || 0, total = spec.minutes * 60, need = spec.minSecs;
    var timeOk = secs >= need, met = !!(result && result.met);
    var state;
    if (rec.done || (rec.startedAt && met && timeOk)) state = 'done';
    else if (!unlocked) state = 'locked';
    else if (!rec.startedAt) state = 'ready';
    else if (met && !timeOk) state = 'goalmet';          // goal reached early: keep practicing until the time is in
    else if (secs >= total) state = 'overtime';          // timer ran out, goal not met: stays open
    else state = 'running';
    return { state: state, secs: secs, left: Math.max(0, total - secs), needLeft: Math.max(0, need - secs), met: met, timeOk: timeOk };
  }

  // planLog = StudentStats.planLog = { date: { blockId: { secs, done, startedAt, items... } } }
  function summarize(s, planLog, today) {
    planLog = planLog || {};
    var days = planDays(s).filter(function (d) { return d <= today; });
    var rows = days.map(function (d) {
      var day = planLog[d] || {}, done = 0, secs = 0, mu = 0, muDone = 0;
      BLOCKS.forEach(function (b) { var r = day[b.id] || {}; if (r.done) done++; secs += r.secs || 0; });
      Object.keys(day).forEach(function (id) { if (/^mu\d+-(reading|math)$/.test(id)) { var r = day[id] || {}; mu += r.secs || 0; if (r.done) muDone++; secs += r.secs || 0; } });   // make-up blocks count as work too
      return { date: d, done: done, secs: secs, muSecs: mu, muDone: muDone, blocks: BLOCKS.map(function (b) { var r = day[b.id] || {}; return { id: b.id, label: b.label, done: !!r.done, secs: r.secs || 0, stuck: r.stuck || [] }; }) };
    });
    var stuck = {}; rows.forEach(function (r) { r.blocks.forEach(function (b) { (b.stuck || []).forEach(function (x) { stuck[x] = 1; }); }); });
    return { rows: rows, daysFull: rows.filter(function (r) { return r.done === 4; }).length, blocksDone: rows.reduce(function (a, r) { return a + r.done; }, 0), secs: rows.reduce(function (a, r) { return a + r.secs; }, 0), stuck: Object.keys(stuck) };
  }

  var api = {
    BLOCKS: BLOCKS, CHECKUP_PARTS: CHECKUP_PARTS, MIN_SHARE: MIN_SHARE, READ_Q: READ_Q, READ_PCT: READ_PCT, STORY_PCT: STORY_PCT, MATH_ITEMS: MATH_ITEMS, STUCK_TRIES: STUCK_TRIES, STRONG: STRONG, REVIEW: REVIEW,
    iso: iso, parseIso: parseIso, addDays: addDays, isWeekend: isWeekend, settings: settings, planDays: planDays, where: where, blockSpecs: blockSpecs,
    levelOf: levelOf, checkupParts: checkupParts, placement: placement, mathQueue: mathQueue, readingGoals: readingGoals, mathGoal: mathGoal, mathGoals: mathGoals,
    evaluate: evaluate, blockState: blockState, summarize: summarize,
    PAY_DEFAULT: PAY_DEFAULT, deriveRates: deriveRates, payRates: payRates, payDocs: payDocs, blockPays: blockPays, wallet: wallet, money: money,
    MAKEUP_MAX: MAKEUP_MAX, makeupOwed: makeupOwed, makeupSpecs: makeupSpecs, makeupGoals: makeupGoals, locked: locked,
    cleanDates: cleanDates, FINAL_TESTS: FINAL_TESTS, finalTest: finalTest, finalDue: finalDue, finalGoal: finalGoal, finalReport: finalReport, REST_OPTIONS: REST_OPTIONS, REST_FRESH_MS: REST_FRESH_MS, RECHECK_MIN_DAYS: RECHECK_MIN_DAYS, REWARD_MAX: REWARD_MAX, rewardKey: rewardKey, rewardList: rewardList,
    recheckParts: recheckParts, recheckDue: recheckDue, recheckGoal: recheckGoal, growth: growth, rewardStatus: rewardStatus, breakOffered: breakOffered
  };
  if (typeof window !== 'undefined') window.BreakPlan = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
