// reading-course.js — the structured Reading Course: the 13 FAST reading skills in a fixed teaching order, in three phases,
// each phase ending with a FAST practice test. Mirrors the Grade 4 Math Course (math-course.js).
//
//   Phase  = one FAST reporting category (the three headings on his FAST score report):
//              rgv = Reading Across Genres & Vocabulary,  ri = Reading Informational Text,  rp = Reading Prose & Poetry
//   Unit   = one reading skill. It is DONE when BOTH are true:
//              1. Skill rounds: at least 8 answered and 80% right on the first try (the same "Got it" rule as the Skills hub), and
//              2. Use it in stories: answered at least 3 story-quiz questions of that skill (skipped for skills with almost no story questions).
//   Check  = a FAST practice test at the end of each phase (done once it has been taken; the score is shown).
//
// The ORDER of the phases comes from the parent: `fastResults` = { rp, ri, rgv } each 'below' | 'near' | 'above' (his latest FAST report).
// Categories he is Below the Standard in come first; ties keep the default order (vocabulary, nonfiction, then stories and poems).
// No new data is stored: it reads StudentStats.skillStats / ptHistory and the Progress docs (via skill-report.js).
// Pure functions. Browser: window.ReadingCourse. Node: require().
(function () {
  var SR = (typeof SkillReport !== 'undefined') ? SkillReport : (typeof require === 'function' ? require('./skill-report.js') : null);

  var ROUNDS_MIN = 8, ROUNDS_ACC = 0.8;      // same as skills.html "Got it"
  var STORY_NEEDED = 3;                       // story-quiz questions of the skill answered
  var STORY_MIN_POOL = 10;                    // a skill needs this many stories carrying it before the story step is required

  var PHASES = [
    { id: 'rgv', cat: 'rgv', title: 'Words & Meaning', emoji: '🔤', color: '#0891b2',
      blurb: 'Work out tricky words, understand figurative language, and tell what a text is about in your own words. These skills are in every passage on the FAST test.',
      skills: ['context-clues', 'word-parts', 'figurative', 'summarize', 'compare-accounts'] },
    { id: 'ri', cat: 'ri', title: 'Nonfiction Power', emoji: '📰', color: '#2563eb',
      blurb: 'Find the big idea, use headings and captions, tell facts from opinions, and see what the author wants you to believe.',
      skills: ['central-idea', 'text-features', 'claim-evidence', 'author-perspective'] },
    { id: 'rp', cat: 'rp', title: 'Stories & Poems', emoji: '📖', color: '#7c3aed',
      blurb: 'Follow the plot, find the theme, know who is telling the story, and understand how poems are built.',
      skills: ['plot', 'theme', 'narrator', 'poetry'] }
  ];
  var CHECK_TESTS = ['pt-1', 'pt-3', 'pt-5'];   // by position in the course, not by phase
  var FINAL_TEST = 'pt-7';
  var RANK = { below: 0, near: 1, above: 2 };

  function orderedPhases(fastResults) {
    var fr = fastResults || {};
    return PHASES.map(function (p, i) { return { p: p, i: i, r: fr[p.cat] in RANK ? RANK[fr[p.cat]] : 1 }; })
      .sort(function (a, b) { return a.r - b.r || a.i - b.i; }).map(function (x) { return x.p; });
  }

  function ratio(s) { return s && s.t ? s.c / s.t : 0; }

  // How many non-chapter stories carry questions for each skill (static, from stories-meta.js `qs`).
  function poolSizes(meta) {
    var n = {};
    (meta || []).forEach(function (m) {
      if (!m || m.book || !m.qs) return;
      var seen = {};
      for (var i = 0; i < m.qs.length; i++) { var sk = SR.skillForCode(m.qs.charAt(i)); if (sk && !seen[sk]) { seen[sk] = 1; n[sk] = (n[sk] || 0) + 1; } }
    });
    return n;
  }

  // Unread stories that practise this skill, nearest the child's reading level first (never a story far above grade level).
  function storyPicks(meta, readIds, skillId, grade, n) {
    var ch = SR.CODES[skillId];
    return (meta || []).filter(function (m) {
      return m && !m.book && m.qs && m.qs.indexOf(ch) !== -1 && !readIds[m.id] && m.level !== 'challenge' && typeof m.rg === 'number' && m.rg <= grade + 1.5;
    }).map(function (m) { return { m: m, d: Math.abs(m.rg - grade), n: m.qs.split(ch).length - 1 }; })
      .sort(function (a, b) { return b.n - a.n || a.d - b.d; }).slice(0, n || 3).map(function (x) { return x.m; });
  }

  // o: { skills, skillStats, ptHistory, progress, meta, fastResults, grade }
  function status(o) {
    o = o || {};
    var grade = o.grade || 4, skills = {};
    (o.skills || []).forEach(function (s) { skills[s.id] = s; });
    var stories = SR.storyTallies(o.progress, o.meta), pools = poolSizes(o.meta), rounds = o.skillStats || {}, hist = o.ptHistory || [];
    var readIds = {};
    (o.progress || []).forEach(function (p) { if (p && p.storyId) readIds[p.storyId] = 1; });
    var best = function (id) { return hist.filter(function (h) { return h.id === id; }).reduce(function (m, h) { return Math.max(m, h.pct || 0); }, -1); };

    var order = orderedPhases(o.fastResults), firstOpen = null, unitCount = 0, unitsDone = 0;
    var phases = order.map(function (ph, pi) {
      var units = ph.skills.filter(function (id) { return skills[id]; }).map(function (id) {
        var sk = skills[id], r = rounds[id] || { c: 0, t: 0 }, st = stories[id] || { c: 0, t: 0 };
        var roundsDone = r.t >= ROUNDS_MIN && ratio(r) >= ROUNDS_ACC;
        var applicable = (pools[id] || 0) >= STORY_MIN_POOL;
        var storyDone = !applicable || st.t >= STORY_NEEDED;
        var u = { skillId: id, title: sk.title, emoji: sk.emoji, kid: sk.kid, tips: sk.tips || [], phaseIndex: pi, number: 0,
          rounds: { c: r.c, t: r.t, pct: r.t ? Math.round(100 * r.c / r.t) : null, need: ROUNDS_MIN, done: roundsDone },
          stories: { applicable: applicable, t: st.t, need: STORY_NEEDED, pct: st.t ? Math.round(100 * st.c / st.t) : null, done: storyDone },
          done: roundsDone && storyDone, picks: [] };
        return u;
      });
      var tid = CHECK_TESTS[pi], taken = hist.some(function (h) { return h.id === tid; });
      var check = { id: tid, title: 'Phase ' + (pi + 1) + ' check: FAST Practice Test', taken: taken, best: best(tid) < 0 ? null : best(tid), done: taken, ready: units.every(function (u) { return u.done; }) };
      return { phase: ph, index: pi, units: units, check: check, done: false, state: 'later' };
    });

    var n = 0, next = null;
    phases.forEach(function (x) {
      x.units.forEach(function (u) { u.number = ++n; unitCount++; if (u.done) unitsDone++; });
      x.done = x.units.every(function (u) { return u.done; }) && x.check.done;
    });
    // the first thing not finished: a unit (in course order), then its phase check
    outer: for (var i = 0; i < phases.length; i++) {
      var ph2 = phases[i];
      for (var j = 0; j < ph2.units.length; j++) {
        var u2 = ph2.units[j];
        if (u2.done) continue;
        u2.picks = storyPicks(o.meta, readIds, u2.skillId, grade, 3);
        var needRounds = !u2.rounds.done;
        next = needRounds
          ? { kind: 'unit', action: 'rounds', phaseIndex: i, skillId: u2.skillId, title: u2.title, emoji: u2.emoji, unitNumber: u2.number, href: 'skills-quiz.html?skill=' + u2.skillId }
          : { kind: 'unit', action: 'story', phaseIndex: i, skillId: u2.skillId, title: u2.title, emoji: u2.emoji, unitNumber: u2.number, picks: u2.picks.map(function (m) { return m.id; }),
              href: u2.picks.length ? 'read.html?story=' + u2.picks[0].id : 'library.html' };
        firstOpen = i; break outer;
      }
      if (!ph2.check.done) {
        next = { kind: 'check', phaseIndex: i, title: ph2.check.title, emoji: '📝', testId: ph2.check.id, href: 'practice-test.html?test=' + ph2.check.id };
        firstOpen = i; break;
      }
    }
    var finalTaken = hist.some(function (h) { return h.id === FINAL_TEST; });
    if (!next && !finalTaken) next = { kind: 'final', title: 'Final check: FAST Practice Test', emoji: '🏆', testId: FINAL_TEST, href: 'practice-test.html?test=' + FINAL_TEST };
    phases.forEach(function (x) { x.state = x.done ? 'done' : x.index === firstOpen ? 'current' : 'later'; });

    return { phases: phases, next: next, finished: !next, unitsDone: unitsDone, unitsTotal: unitCount,
      final: { id: FINAL_TEST, taken: finalTaken, best: best(FINAL_TEST) < 0 ? null : best(FINAL_TEST) },
      order: order.map(function (p) { return p.id; }) };
  }

  var api = {
    PHASES: PHASES, CHECK_TESTS: CHECK_TESTS, FINAL_TEST: FINAL_TEST, ROUNDS_MIN: ROUNDS_MIN, ROUNDS_ACC: ROUNDS_ACC, STORY_NEEDED: STORY_NEEDED, STORY_MIN_POOL: STORY_MIN_POOL,
    orderedPhases: orderedPhases, poolSizes: poolSizes, storyPicks: storyPicks, status: status,
    // plain-English line for the parent / child: why the phases are in this order
    orderNote: function (fastResults, toChild) {
      var fr = fastResults || {}, names = { rgv: 'Reading Across Genres & Vocabulary', ri: 'Reading Informational Text', rp: 'Reading Prose & Poetry' };
      var below = PHASES.filter(function (p) { return fr[p.cat] === 'below'; }).map(function (p) { return names[p.cat]; });
      if (!below.length) return '';
      return 'Starts with ' + below.join(' and ') + ', where ' + (toChild ? 'your' : 'his') + ' latest FAST report was Below the Standard.';
    }
  };
  if (typeof window !== 'undefined') window.ReadingCourse = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
