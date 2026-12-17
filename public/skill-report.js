// skill-report.js — the FAST skills report. Pulls together EVERYTHING the child has answered, by reading skill:
//   • Reading Skills rounds        StudentStats.skillStats  { skillId: { c: first-try correct, t: attempted } }
//   • FAST practice tests          StudentStats.ptHistory   [{ k: { skillId: [right, total] } }]
//   • Story-quiz questions         Progress docs (answers[i] = { correct, attempts }) + each story's `qs` code string
//                                  in stories-meta.js (one letter per question, made by scripts/build-data.js from classify() below)
// Nothing new is stored: it is all computed from data that already exists. Pure functions, no DOM.
// Runs in the browser (window.SkillReport) and in Node (scripts/build-data.js, scripts/check.js).
(function () {
  // One letter per skill, used in stories-meta.js `qs` ("d" = key details is the fallback).
  var CODES = {
    'context-clues': 'v', 'word-parts': 'w', 'figurative': 'f', 'summarize': 's', 'compare-accounts': 'a',
    'text-features': 'x', 'narrator': 'n', 'claim-evidence': 'e', 'poetry': 'p', 'central-idea': 'c',
    'author-perspective': 'u', 'plot': 'l', 'theme': 't',
    'inference': 'i', 'details': 'd'
  };
  // Story questions that are not one of the 13 FAST skills the Skills Coach teaches. They are reported, but have no practice round.
  var EXTRA = {
    'inference': { id: 'inference', title: 'Making Inferences', emoji: '🧠', kid: 'Use clues in the text plus what you know to work out what is not said.', extra: true },
    'details': { id: 'details', title: 'Key Details & Facts', emoji: '📌', kid: 'Find and remember facts, causes and events that the text states.', extra: true }
  };
  var CODE_TO_ID = {};
  Object.keys(CODES).forEach(function (id) { CODE_TO_ID[CODES[id]] = id; });

  // Ordered: the first matching rule wins. Questions are about 40% recognisable skill stems; the rest are recall/cause-effect = 'details'.
  var RULES = [
    ['word-parts', /\bprefix|\bsuffix|root word|base word|word part|\broot\b/],
    ['figurative', /simile|metaphor|personification|hyperbole|idiom|figurative|literally|figure of speech|exaggerat/],
    ['context-clues', /what does the (word|term|phrase|expression)\b.*\b(mean|suggest|tell)|what does .{1,40} mean\b|means? in (this|the) (passage|sentence|paragraph|story)|based on (the )?context|as used in|context clue|closest in meaning|most nearly (means|mean)|which (word|phrase) (means|best)|synonym/],
    ['poetry', /stanza|rhyme|\bpoem\b|\bpoet\b|\bverse\b|haiku|limerick|rhythm/],
    ['narrator', /narrat|point of view|who is telling|first.person|third.person|from .{1,25}'s? (perspective|point of view)/],
    ['compare-accounts', /firsthand|secondhand|first-hand|second-hand|primary source|secondary source|two accounts|both accounts|(each|both) (writer|author|account)s?\b.*\b(event|topic)/],
    ['summarize', /summar/],
    ['central-idea', /central idea|main idea|mainly about|mostly about|main topic|passage (mostly|mainly)|what (is|was) the (passage|article|story|text) (mostly|mainly|primarily) (about|teach)|mostly teach|main message|primarily about/],
    ['theme', /\btheme\b|the moral|moral of|moral lesson|lesson (does|did|can|should|do)\b|learn(ed)? (from|about (life|being))|message (of|the story)/],
    ['author-perspective', /author'?s? (purpose|perspective|point of view|attitude|opinion|feel|view|tone|reason|belie)|(why|how) (did|does) the author|what does the author (think|believe|want|feel)|author (most )?(likely|probably) (wants|believes|thinks|feels|intend)|author wants|author's (main )?(goal|intent)|tone of the/],
    ['claim-evidence', /evidence|best (supports|shows|proves)|which (detail|sentence|fact|quote|piece of (evidence|text))s?.{0,40}(support|show|prove|best|evidence)|supports? (the )?(claim|idea|argument|author)|\bclaim|the author (argues|asserts|claims|states that)|argues? that|\bargument|reasons? (does|did) the author|(which|what) reason/],
    ['text-features', /\bheading|caption|\bbold\b|text feature|diagram|\bchart\b|\bgraph\b|timeline|\bmap\b|(this|which) section|how is (the|this) (passage|text|article|paragraph|section) (organized|structured)|text structure|organized|compare and contrast|cause and effect|problem and solution|sequence of|chronolog|table of contents|glossary|subheading|sidebar/],
    ['plot', /(main|central|biggest|big) (conflict|problem)|\bconflict (in|of) (this|the) (story|chapter)|'s (main )?conflict|turning point|climax|(is|was|gets?|got) (resolved|solved)|how .{1,30} (solve|resolve)|\bsetting\b|how (does|did) .{1,30} (change|grow)\b.*\b(beginning|end|story|chapter)|what happens (first|next|after|at the end|in the end)|what happened (first|next|after|at the end)|order of events|rising action|the story (begin|end)|ending of/],
    ['inference', /\binfer|most likely|\bsuggests?\b|\bimplies|\bimply\b|\bprobably\b|would (most )?likely|can be concluded|conclude|predict|what would happen/]
  ];

  // Which skill does a story-quiz question practise?
  function classify(questionText) {
    var t = String(questionText || '').toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(t)) return RULES[i][0];
    return 'details';
  }
  function codeFor(questionText) { return CODES[classify(questionText)]; }
  function skillForCode(ch) { return CODE_TO_ID[ch] || ''; }

  function ms(p) {
    var v = p && (p.completedAt || p.timestamp);
    if (!v) return 0;
    if (typeof v === 'number') return v;
    if (v.toMillis) return v.toMillis();
    if (v.seconds) return v.seconds * 1000;
    return 0;
  }

  // Story-quiz answers by skill. Only each story's FIRST quiz counts (a retake would just show he remembers the answers).
  // progress: [{ storyId, answers:[{correct,attempts}], completedAt }]   metaList: STORIES_META (with .qs)
  function storyTallies(progress, metaList) {
    var meta = {};
    (metaList || []).forEach(function (s) { if (s && s.qs) meta[s.id] = s.qs; });
    var first = {};
    (progress || []).forEach(function (p) {
      if (!p || !p.storyId || !p.answers || !meta[p.storyId]) return;
      var cur = first[p.storyId];
      if (!cur || (ms(p) && (!ms(cur) || ms(p) < ms(cur)))) first[p.storyId] = p;
    });
    var out = {};
    Object.keys(first).forEach(function (id) {
      var qs = meta[id], answers = first[id].answers;
      var qidx = first[id].qidx;   // set when the quiz showed a story's second question set: answer i is about story question qidx[i]
      for (var i = 0; i < answers.length; i++) {
        var qi = qidx && qidx[i] != null ? qidx[i] : i;
        if (qi >= qs.length) continue;
        var a = answers[i], sk = CODE_TO_ID[qs.charAt(qi)];
        if (!a || !sk) continue;
        var o = out[sk] = out[sk] || { c: 0, t: 0 };
        o.t++;
        if (a.correct === true && a.attempts === 1) o.c++;
      }
    });
    return out;
  }

  function testTallies(ptHistory) {
    var out = {};
    (ptHistory || []).forEach(function (h) {
      Object.keys((h && h.k) || {}).forEach(function (sk) {
        var v = h.k[sk];
        if (!v || !(v[1] > 0)) return;
        var o = out[sk] = out[sk] || { c: 0, t: 0 };
        o.c += v[0] || 0; o.t += v[1];
      });
    });
    return out;
  }

  var MIN_EVIDENCE = 5;       // answers needed before we say anything about a skill
  var STRONG = 0.8, BUILDING = 0.6;

  function levelOf(c, t) {
    if (t < MIN_EVIDENCE) return t ? 'few' : 'none';
    var p = c / t;
    return p >= STRONG ? 'strong' : p >= BUILDING ? 'building' : 'focus';
  }

  // o: { skills: SKILLS, skillStats, ptHistory, progress, meta }
  // -> { rows: [{ id, title, emoji, kid, cat, extra, c, t, pct, level, parts:{ rounds, tests, stories } }], focus: [rows], strongest: [rows], total }
  function build(o) {
    o = o || {};
    var rounds = o.skillStats || {}, tests = testTallies(o.ptHistory), stories = storyTallies(o.progress, o.meta);
    var base = (o.skills || []).map(function (sk) { return sk; }).concat([EXTRA.inference, EXTRA.details]);
    var rows = base.map(function (sk) {
      var parts = { rounds: rounds[sk.id] || { c: 0, t: 0 }, tests: tests[sk.id] || { c: 0, t: 0 }, stories: stories[sk.id] || { c: 0, t: 0 } };
      var c = parts.rounds.c + parts.tests.c + parts.stories.c, t = parts.rounds.t + parts.tests.t + parts.stories.t;
      return { id: sk.id, title: sk.title, emoji: sk.emoji, kid: sk.kid, tips: sk.tips || [], cat: sk.cat || '', extra: !!sk.extra, c: c, t: t,
        pct: t ? Math.round(100 * c / t) : null, level: levelOf(c, t), parts: parts };
    });
    var total = rows.reduce(function (n, r) { return n + r.t; }, 0);
    var enough = rows.filter(function (r) { return r.t >= MIN_EVIDENCE; });
    // Real weak spots first; "building" skills (60-79%) only fill the list when there are fewer than 2 weak ones.
    var byPct = function (a, b) { return a.c / a.t - b.c / b.t; };
    var weak = enough.filter(function (r) { return r.level === 'focus'; }).sort(byPct);
    var okish = enough.filter(function (r) { return r.level === 'building'; }).sort(byPct);
    var focus = weak.concat(weak.length < 2 ? okish : []).slice(0, 3);
    var strongest = enough.filter(function (r) { return r.level === 'strong'; })
      .sort(function (a, b) { return b.c / b.t - a.c / a.t; }).slice(0, 3);
    return { rows: rows, focus: focus, strongest: strongest, total: total };
  }

  // The skill-round picker (mission.js, skills.html) sorts by accuracy; this gives it ALL the evidence, not just the rounds.
  // Returns { skillId: { c, t } } = rounds + tests + story questions.
  function combinedStats(skillStats, ptHistory, progress, metaList) {
    var tests = testTallies(ptHistory), stories = storyTallies(progress, metaList), out = {};
    var ids = {};
    [skillStats || {}, tests, stories].forEach(function (m) { Object.keys(m).forEach(function (k) { ids[k] = 1; }); });
    Object.keys(ids).forEach(function (id) {
      var r = (skillStats || {})[id] || { c: 0, t: 0 }, a = tests[id] || { c: 0, t: 0 }, b = stories[id] || { c: 0, t: 0 };
      out[id] = { c: r.c + a.c + b.c, t: r.t + a.t + b.t };
    });
    return out;
  }

  var api = {
    CODES: CODES, EXTRA: EXTRA, RULES: RULES, MIN_EVIDENCE: MIN_EVIDENCE,
    classify: classify, codeFor: codeFor, skillForCode: skillForCode,
    storyTallies: storyTallies, testTallies: testTallies, build: build, combinedStats: combinedStats, levelOf: levelOf
  };
  if (typeof window !== 'undefined') window.SkillReport = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
