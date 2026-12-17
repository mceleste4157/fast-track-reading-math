// math-course.js — the Grade 4 Math Course.
// 12 units in the order a Florida classroom teaches them, each with ordered lessons (practice sets from math-data.js,
// math-practice.js and math-grade4.js), a unit Checkpoint, and the official B.E.S.T. Grade 4 benchmarks it covers.
// Pure logic (no Firebase): math-course.html, math.html and parent.html feed it the child's best score per set.
// scripts/check.js section 2i validates the whole course (every benchmark taught, every lesson real, checkpoints build).
(function () {
  if (typeof MATH_SETS === 'undefined') return;

  var GRADE = 4;
  var DONE_AT = 0.75;     // a lesson counts as "got it" at 75% (6 of 8) — same rule math.html has always used
  var PASS_AT = 0.8;      // a unit Checkpoint is passed at 80%
  var CP_QUESTIONS = 12;

  var STRANDS = {
    NSO: 'Number Sense & Operations', AR: 'Algebraic Reasoning', FR: 'Fractions',
    M: 'Measurement', GR: 'Geometric Reasoning', DP: 'Data Analysis'
  };

  // Kid-friendly "I can" statement for each of the 39 Grade 4 benchmarks (our own wording of each benchmark).
  var BENCHMARKS = {
    'MA.4.NSO.1.1': 'I can explain that a digit is worth 10 times as much as the same digit one place to its right.',
    'MA.4.NSO.1.2': 'I can read and write numbers up to 1,000,000 in standard, expanded and word form.',
    'MA.4.NSO.1.3': 'I can compare and order numbers up to 1,000,000.',
    'MA.4.NSO.1.4': 'I can round whole numbers up to 10,000 to the nearest 10, 100 or 1,000.',
    'MA.4.NSO.1.5': 'I can compare and order decimals to the hundredths.',
    'MA.4.NSO.2.1': 'I can quickly recall multiplication facts up to 12 × 12 and the matching division facts.',
    'MA.4.NSO.2.2': 'I can multiply a 3-digit number by a 2-digit number.',
    'MA.4.NSO.2.3': 'I can multiply two 2-digit numbers.',
    'MA.4.NSO.2.4': 'I can divide up to a 4-digit number by a 1-digit number, even when there is a remainder.',
    'MA.4.NSO.2.5': 'I can estimate products and quotients using rounding and place value.',
    'MA.4.NSO.2.6': 'I can find the number that is one-tenth or one-hundredth more or less than a number.',
    'MA.4.NSO.2.7': 'I can add and subtract decimals to the hundredths.',
    'MA.4.AR.1.1': 'I can solve real-world multiplication and division problems, including what to do with a remainder.',
    'MA.4.AR.1.2': 'I can solve real-world problems that add or subtract fractions with the same denominator, including mixed numbers.',
    'MA.4.AR.1.3': 'I can solve real-world problems that multiply a fraction by a whole number.',
    'MA.4.AR.2.1': 'I can tell whether an equation is true or false.',
    'MA.4.AR.2.2': 'I can write and solve an equation to find an unknown number.',
    'MA.4.AR.3.1': 'I can find factor pairs and tell whether a number is prime or composite.',
    'MA.4.AR.3.2': 'I can make and extend a number pattern that follows a rule.',
    'MA.4.M.1.1': 'I can choose the right tool to measure something.',
    'MA.4.M.1.2': 'I can convert between units of length, weight, capacity and time.',
    'MA.4.M.2.1': 'I can solve problems about distances and time, including elapsed time.',
    'MA.4.M.2.2': 'I can solve money problems that use decimals.',
    'MA.4.FR.1.1': 'I can change tenths into hundredths (a fraction with denominator 100).',
    'MA.4.FR.1.2': 'I can write fractions with denominators 10 and 100 as decimals, and decimals as fractions.',
    'MA.4.FR.1.3': 'I can find equivalent fractions and explain why they are equal.',
    'MA.4.FR.1.4': 'I can compare and order fractions that have different numerators and denominators.',
    'MA.4.FR.2.1': 'I can break a fraction apart into smaller fractions with the same denominator.',
    'MA.4.FR.2.2': 'I can add and subtract fractions with the same denominator, including mixed numbers.',
    'MA.4.FR.2.3': 'I can add a fraction with denominator 10 to a fraction with denominator 100.',
    'MA.4.FR.2.4': 'I can multiply a fraction by a whole number.',
    'MA.4.GR.1.1': 'I can name and sort angles: acute, right, obtuse, straight and reflex.',
    'MA.4.GR.1.2': 'I can estimate and measure angles, and know that angle measures add up.',
    'MA.4.GR.1.3': 'I can find an unknown angle by writing an equation.',
    'MA.4.GR.2.1': 'I can solve area and perimeter problems for rectangles, including a missing side.',
    'MA.4.GR.2.2': 'I can compare rectangles with the same perimeter but different areas, or the same area but different perimeters.',
    'MA.4.DP.1.1': 'I can show numerical data in tables, stem-and-leaf plots and line plots.',
    'MA.4.DP.1.2': 'I can find the mode, median and range of a set of data.',
    'MA.4.DP.1.3': 'I can solve real-world problems using data.'
  };

  // Benchmarks for the hand-written / older practice sets (the new g4-* sets carry their own `benchmarks`).
  var EXISTING_BM = {
    'place-value': ['MA.4.NSO.1.1', 'MA.4.NSO.1.2', 'MA.4.NSO.1.3', 'MA.4.NSO.1.4'],
    'math-facts': ['MA.4.NSO.2.1'],
    'practice-mult-facts': ['MA.4.NSO.2.1'],
    'multiplication': ['MA.4.NSO.2.2', 'MA.4.NSO.2.3'],
    'practice-div-facts': ['MA.4.NSO.2.1'],
    'division-2-3-digit-g4': ['MA.4.NSO.2.4'],
    'division-remainders-g4': ['MA.4.NSO.2.4', 'MA.4.AR.1.1'],
    'division-4-digit-g4': ['MA.4.NSO.2.4'],
    'division-word-problems-g4': ['MA.4.NSO.2.4', 'MA.4.AR.1.1'],
    'word-problems-grade3': ['MA.4.AR.1.1'],
    'multi-step-problems': ['MA.4.AR.1.1'],
    'factors-multiples': ['MA.4.AR.3.1'],
    'patterns-rules': ['MA.4.AR.3.2'],
    'fractions-number-line': ['MA.4.FR.1.4'],
    'fractions-compare': ['MA.4.FR.1.4'],
    'fractions': ['MA.4.FR.1.3', 'MA.4.FR.1.4', 'MA.4.FR.2.2'],
    'decimals': ['MA.4.NSO.1.5', 'MA.4.FR.1.2', 'MA.4.M.2.2'],
    'measurement': ['MA.4.M.1.2', 'MA.4.M.2.1'],
    'time-elapsed': ['MA.4.M.2.1'],
    'geometry-shapes': ['MA.4.GR.1.1'],
    'angles': ['MA.4.GR.1.1', 'MA.4.GR.1.3'],
    'perimeter-grade3': ['MA.4.GR.2.1'],
    'area-square-units': ['MA.4.GR.2.1'],
    'area-perimeter': ['MA.4.GR.2.1', 'MA.4.GR.2.2']
  };

  // The course, in teaching order. A unit's lessons are done in order; the Checkpoint closes the unit.
  var UNITS = [
    { id: 'u1', title: 'Place Value & Rounding', emoji: '🔢', color: '#0ea5e9',
      blurb: 'Numbers up to 1,000,000: what each digit is worth, how to compare numbers and how to round them.',
      lessons: ['g4-digit-value', 'place-value', 'g4-compare-order', 'g4-rounding'] },
    { id: 'u2', title: 'Multiplication', emoji: '✖️', color: '#2563eb',
      blurb: 'Facts up to 12 × 12, then multiplying 3-digit and 2-digit numbers and estimating products.',
      lessons: ['math-facts', 'practice-mult-facts', 'multiplication', 'g4-multiply-bigger', 'g4-estimate'] },
    { id: 'u3', title: 'Division', emoji: '➗', color: '#14b8a6',
      blurb: 'Division facts, then dividing up to 4-digit numbers by one digit, with remainders and word problems.',
      lessons: ['practice-div-facts', 'division-2-3-digit-g4', 'division-remainders-g4', 'division-4-digit-g4', 'division-word-problems-g4'] },
    { id: 'u4', title: 'Equations & Problem Solving', emoji: '🟰', color: '#7c3aed',
      blurb: 'True and false equations, finding the unknown, and multi-step word problems.',
      lessons: ['g4-equations', 'word-problems-grade3', 'multi-step-problems'] },
    { id: 'u5', title: 'Factors, Multiples & Patterns', emoji: '🧱', color: '#db2777',
      blurb: 'Factor pairs, prime and composite numbers, multiples, and number patterns that follow a rule.',
      lessons: ['g4-factors-primes', 'factors-multiples', 'patterns-rules'] },
    { id: 'u6', title: 'Fractions: Equal & Comparing', emoji: '🍕', color: '#ea580c',
      blurb: 'Fractions on a number line, equivalent fractions, and comparing fractions with different denominators.',
      lessons: ['fractions-number-line', 'g4-equivalent-fractions', 'fractions-compare'] },
    { id: 'u7', title: 'Fractions: Adding & Multiplying', emoji: '🍰', color: '#e11d48',
      blurb: 'Mixed numbers, adding and subtracting like fractions, and multiplying a fraction by a whole number.',
      lessons: ['g4-mixed-numbers', 'g4-fraction-times-whole', 'fractions'] },
    { id: 'u8', title: 'Decimals & Money', emoji: '🔟', color: '#16a34a',
      blurb: 'Tenths and hundredths as fractions and decimals, comparing decimals, and adding and subtracting money.',
      lessons: ['g4-fractions-decimals', 'g4-compare-decimals', 'g4-add-subtract-decimals', 'decimals'] },
    { id: 'u9', title: 'Measurement & Time', emoji: '📏', color: '#0369a1',
      blurb: 'Choosing tools, converting units of length, weight, capacity and time, and elapsed time.',
      lessons: ['g4-conversions', 'measurement', 'time-elapsed'] },
    { id: 'u10', title: 'Angles & Shapes', emoji: '📐', color: '#4f46e5',
      blurb: 'Lines, angle types, measuring with a protractor, and finding unknown angles.',
      lessons: ['geometry-shapes', 'angles', 'g4-angles'] },
    { id: 'u11', title: 'Area & Perimeter', emoji: '🟦', color: '#1d4ed8',
      blurb: 'Area and perimeter of rectangles, missing sides, and comparing rectangles.',
      lessons: ['perimeter-grade3', 'area-square-units', 'area-perimeter', 'g4-rectangles'] },
    { id: 'u12', title: 'Data & Graphs', emoji: '📊', color: '#d97706',
      blurb: 'Mode, median and range; line plots with fractions; stem-and-leaf plots; solving data problems.',
      lessons: ['g4-data', 'g4-data-problems'] }
  ];

  // ── helpers ────────────────────────────────────────────────────────────────
  function setById(id) { for (var i = 0; i < MATH_SETS.length; i++) if (MATH_SETS[i].id === id) return MATH_SETS[i]; return null; }
  function benchmarksOfSet(id) { var s = setById(id); return (s && s.benchmarks) || EXISTING_BM[id] || []; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  UNITS.forEach(function (u, i) {
    u.n = i + 1;
    u.checkpointId = 'cp-' + u.id;
    var seen = {};
    u.benchmarks = [];
    u.lessons.forEach(function (id) { benchmarksOfSet(id).forEach(function (b) { if (!seen[b]) { seen[b] = 1; u.benchmarks.push(b); } }); });
    u.benchmarks.sort();
  });

  // Questions that belong to older grades or later units never go into a Checkpoint.
  var OFF_GRADE = /least common multiple|\bLCM\b|common denominator|\bMEAN\b|\baverage\b|unlike denominators/i;

  function buildCheckpoint(unit, total) {
    var T = total || CP_QUESTIONS;
    var n = unit.lessons.length, base = Math.floor(T / n), extra = T - base * n, out = [], seen = {};
    unit.lessons.forEach(function (id, i) {
      var want = base + (i < extra ? 1 : 0), set = setById(id), pool = shuffle((set ? set.questions : []).filter(function (q) { return !OFF_GRADE.test(q.question + ' ' + (q.explanation || '')); }));
      for (var k = 0; k < pool.length && want > 0; k++) {
        var key = pool[k].question + '|' + pool[k].options.join('|');
        if (!seen[key]) { seen[key] = 1; out.push(pool[k]); want--; }
      }
    });
    return out;
  }

  UNITS.forEach(function (u) {
    if (setById(u.checkpointId)) return;
    var first = setById(u.lessons[0]), cache = null;
    var set = { id: u.checkpointId, title: 'Unit ' + u.n + ' Checkpoint: ' + u.title, coverEmoji: '🏁', coverColor: u.color, topic: first ? first.topic : 'operations',
      grades: [GRADE], dynamic: true, checkpoint: true, unit: u.id };
    Object.defineProperty(set, 'questions', { enumerable: true, get: function () { return cache || (cache = buildCheckpoint(u)); } });
    MATH_SETS.push(set);
  });

  // ── status ───────────────────────────────────────────────────────────────────
  // progress: { setId: { quizScore, quizTotal } } = the child's best attempt at each set.
  function ratioOf(progress, id) {
    var p = progress && progress[id];
    if (!p) return null;
    var total = p.quizTotal || 8;
    return ((p.quizScore !== undefined ? p.quizScore : p.starsEarned) || 0) / total;
  }

  function status(progress, opts) {
    progress = progress || {};
    var unlockAll = !!(opts && opts.unlockAll);
    var firstOpen = -1, lessonsDone = 0, lessonsAll = 0;
    var units = UNITS.map(function (u, ui) {
      var cpRatio = ratioOf(progress, u.checkpointId), cpDone = cpRatio !== null && cpRatio >= PASS_AT;
      var lessons = u.lessons.map(function (id) {
        var r = ratioOf(progress, id), set = setById(id);
        var p = progress[id], tot = p ? (p.quizTotal || 8) : 8, got = p ? ((p.quizScore !== undefined ? p.quizScore : p.starsEarned) || 0) : 0;
        return { id: id, title: set ? set.title : id, emoji: set ? set.coverEmoji : '📘', dynamic: !!(set && (set.dynamic || set.fresh)),
          ratio: r, score: r === null ? null : Math.round(r * 100), done: r !== null && r >= DONE_AT, tried: r !== null, benchmarks: benchmarksOfSet(id), total: tot, got: got };
      });
      var doneCount = lessons.filter(function (l) { return l.done; }).length;
      var allDone = doneCount === lessons.length;
      var unitDone = cpDone;
      if (!unitDone && firstOpen < 0) firstOpen = ui;
      lessons.forEach(function (l) { lessonsAll++; if (l.done || unitDone) lessonsDone++; });
      return { unit: u, index: ui, lessons: lessons, lessonsDone: doneCount, allLessonsDone: allDone,
        checkpoint: { id: u.checkpointId, done: cpDone, ratio: cpRatio, score: cpRatio === null ? null : Math.round(cpRatio * 100), tried: cpRatio !== null, ready: allDone }, done: unitDone };
    });
    units.forEach(function (x) { x.state = x.done ? 'done' : x.index === firstOpen ? 'current' : unlockAll ? 'open' : 'later'; });

    var next = null;
    if (firstOpen >= 0) {
      var cur = units[firstOpen], lesson = cur.lessons.filter(function (l) { return !l.done; })[0];
      next = lesson ? { kind: 'lesson', unitIndex: firstOpen, setId: lesson.id, title: lesson.title, emoji: lesson.emoji, lessonNumber: cur.lessons.indexOf(lesson) + 1, lessons: cur.lessons.length }
                    : { kind: 'checkpoint', unitIndex: firstOpen, setId: cur.checkpoint.id, title: 'Unit ' + cur.unit.n + ' Checkpoint', emoji: '🏁', lessons: cur.lessons.length };
    }

    // Per-benchmark mastery: every course lesson that teaches it must be done (or its unit's Checkpoint passed).
    var bm = {};
    Object.keys(BENCHMARKS).forEach(function (code) { bm[code] = { code: code, text: BENCHMARKS[code], strand: code.split('.')[2], lessons: 0, done: 0, tried: 0, sum: 0, n: 0 }; });
    units.forEach(function (x) {
      x.lessons.forEach(function (l) {
        l.benchmarks.forEach(function (code) {
          var b = bm[code]; if (!b) return;
          b.lessons++;
          if (l.done || x.done) b.done++;
          if (l.tried || x.done) b.tried++;
          if (l.ratio !== null) { b.sum += l.ratio; b.n++; }
        });
      });
    });
    Object.keys(bm).forEach(function (code) {
      var b = bm[code];
      b.state = b.lessons && b.done === b.lessons ? 'mastered' : b.tried ? 'learning' : 'new';
      b.pct = b.n ? Math.round(100 * b.sum / b.n) : null;
    });
    var masteredCount = Object.keys(bm).filter(function (c) { return bm[c].state === 'mastered'; }).length;

    return { unlockAll: unlockAll, units: units, next: next, benchmarks: bm, current: firstOpen, finished: firstOpen < 0,
      unitsDone: units.filter(function (x) { return x.done; }).length, lessonsDone: lessonsDone, lessonsTotal: lessonsAll, benchmarksMastered: masteredCount, benchmarksTotal: Object.keys(bm).length };
  }

  window.MathCourse = {
    GRADE: GRADE, DONE_AT: DONE_AT, PASS_AT: PASS_AT, CP_QUESTIONS: CP_QUESTIONS,
    STRANDS: STRANDS, BENCHMARKS: BENCHMARKS, UNITS: UNITS, EXISTING_BM: EXISTING_BM,
    // A few questions from across one unit's lessons (lessons picked at random when there are more lessons than questions). Used by the placement check-up.
    sample: function (unitId, n) { for (var i = 0; i < UNITS.length; i++) if (UNITS[i].id === unitId) return buildCheckpoint({ lessons: shuffle(UNITS[i].lessons) }, n); return []; },
    appliesTo: function (grade) { return Number(grade) === GRADE; },
    benchmarksOfSet: benchmarksOfSet, status: status, isCheckpoint: function (id) { var s = setById(id); return !!(s && s.checkpoint); },
    unitOfSet: function (id) { for (var i = 0; i < UNITS.length; i++) if (UNITS[i].lessons.indexOf(id) !== -1 || UNITS[i].checkpointId === id) return UNITS[i]; return null; },
    strandName: function (code) { return STRANDS[String(code).split('.')[2]] || ''; }
  };
})();
