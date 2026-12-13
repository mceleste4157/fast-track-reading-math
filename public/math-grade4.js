// math-grade4.js — Grade 4 practice sets written to match the Florida B.E.S.T. Grade 4 benchmarks.
// Every set is "new every time": the numbers change on each visit, the skill stays the same, and every
// question has worked steps. They fill the gaps in math-data.js (see math-course.js for the course map).
// Loaded after math-data.js and math-practice.js. scripts/test-grade4.js rebuilds each set many times
// and re-derives every answer from the question text, so a wrong answer key is caught before a child sees it.
(function () {
  if (typeof MATH_SETS === 'undefined') return;

  // ── helpers ────────────────────────────────────────────────────────────────
  function rnd(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function pick(a) { return a[rnd(0, a.length - 1)]; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  // One question: four options (the answer + three wrong ones) in random order. Throws when there are
  // fewer than three distinct wrong answers; collect() then retries with new numbers.
  function make(question, correct, wrong, explanation, steps) {
    correct = String(correct);
    var w = uniq(wrong.map(String).filter(function (x) { return x !== correct; }));
    if (w.length < 3) throw new Error('not enough distractors for: ' + question);
    var options = shuffle([correct].concat(shuffle(w).slice(0, 3)));
    return { question: question, options: options, correctIndex: options.indexOf(correct), explanation: explanation, steps: steps };
  }
  function collect(makers) {
    var out = [], seen = {};
    for (var i = 0; i < makers.length; i++) {
      var q = null;
      for (var attempt = 0; attempt < 60 && !q; attempt++) {
        try { var c = makers[i](), key = c.question + '|' + c.options.slice().sort().join('|'); if (!seen[key]) { q = c; seen[key] = 1; } } catch (e) { /* retry with new numbers */ }
      }
      if (!q) throw new Error('could not build question ' + (i + 1));
      out.push(q);
    }
    return out;
  }
  function times(n, f) { var a = []; for (var i = 0; i < n; i++) a.push(f); return a; }
  function positive(list) { return list.filter(function (n) { return n > 0; }); }

  // ── number words (0 – 999,999) ─────────────────────────────────────────────
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function under1000(n) {
    var out = [];
    if (n >= 100) { out.push(ONES[Math.floor(n / 100)] + ' hundred'); n %= 100; }
    if (n >= 20) { out.push(TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '')); }
    else if (n > 0) out.push(ONES[n]);
    return out.join(' ');
  }
  function words(n) {
    if (n === 0) return 'zero';
    var th = Math.floor(n / 1000), rest = n % 1000, out = '';
    if (th) out += under1000(th) + ' thousand' + (rest ? ', ' : '');
    if (rest) out += under1000(rest);
    return out;
  }

  var PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands', 'hundred-thousands'];

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. Digit value & number forms  (MA.4.NSO.1.1, 1.2)
  // ═══════════════════════════════════════════════════════════════════════════
  function numberWithDistinctDigits(len) {
    for (;;) {
      var ds = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
      if (ds[0] !== 0) return ds;   // leading digit can't be 0
    }
  }
  function digitsToNumber(ds) { return Number(ds.join('')); }

  function qDigitValue() {
    var len = rnd(5, 6), ds = numberWithDistinctDigits(len), N = digitsToNumber(ds);
    var idx = rnd(0, len - 1); while (ds[idx] === 0) idx = rnd(0, len - 1);
    var p = len - 1 - idx, d = ds[idx], val = d * Math.pow(10, p);
    var wrong = [d, d * Math.pow(10, p + 1), d * Math.pow(10, Math.max(0, p - 1)), d * Math.pow(10, p + 2)];
    if (p === 0) wrong = [d * 10, d * 100, d * 1000, d * 10000];
    return make('What is the value of the digit ' + d + ' in ' + fmt(N) + '?', fmt(val), wrong.map(fmt),
      'The ' + d + ' is in the ' + PLACE_NAMES[p] + ' place, so its value is ' + fmt(val) + '.',
      ['Find the digit ' + d + ' in ' + fmt(N) + '.', 'It sits in the ' + PLACE_NAMES[p] + ' place.', 'Value = digit × place value = ' + d + ' × ' + fmt(Math.pow(10, p)) + ' = ' + fmt(val) + '.']);
  }

  function qDigitTimes(gap) {   // the same digit twice, 'gap' places apart: left one is 10 (gap 1) or 100 (gap 2) times the right one
    for (;;) {
      var len = rnd(5, 6), d = rnd(1, 9), lo = rnd(0, len - 1 - gap);   // lo = place of the right-hand digit
      var ds = [];
      for (var p = len - 1; p >= 0; p--) {
        if (p === lo || p === lo + gap) ds.push(d);
        else { var x = rnd(p === len - 1 ? 1 : 0, 9); if (x === d) x = (x + 1) % 10 || 1; ds.push(x); }
      }
      if (ds[0] === 0) continue;
      var N = digitsToNumber(ds), times_ = gap === 1 ? 10 : 100;
      return make('In ' + fmt(N) + ', the digit ' + d + ' appears two times. How does the value of the ' + d + ' on the left compare to the value of the ' + d + ' on the right?',
        times_ + ' times as much', ['10 times as much', '100 times as much', '1,000 times as much', 'The same value', 'One-tenth as much'].filter(function (o) { return o !== times_ + ' times as much'; }).slice(0, 4).concat(['The same value']),
        'The left ' + d + ' is in the ' + PLACE_NAMES[lo + gap] + ' place and the right ' + d + ' is in the ' + PLACE_NAMES[lo] + ' place. Each place is 10 times the place to its right' + (gap === 2 ? ', so two places over is 10 × 10 = 100 times as much' : '') + '.',
        ['Find both ' + d + 's. The left one is in the ' + PLACE_NAMES[lo + gap] + ' place; the right one is in the ' + PLACE_NAMES[lo] + ' place.',
         'Their values are ' + fmt(d * Math.pow(10, lo + gap)) + ' and ' + fmt(d * Math.pow(10, lo)) + '.',
         fmt(d * Math.pow(10, lo + gap)) + ' ÷ ' + fmt(d * Math.pow(10, lo)) + ' = ' + times_ + ', so the left digit is worth ' + times_ + ' times as much.']);
    }
  }

  function numberWithZeros(len) {
    for (;;) {
      var ds = [rnd(1, 9)];
      for (var i = 1; i < len; i++) ds.push(Math.random() < 0.3 ? 0 : rnd(0, 9));
      if (ds.indexOf(0) !== -1 && ds.slice(1).some(function (x) { return x !== 0; })) return digitsToNumber(ds);
    }
  }
  function expandedTerms(N) {
    var s = String(N), terms = [];
    for (var i = 0; i < s.length; i++) if (s[i] !== '0') terms.push(Number(s[i]) * Math.pow(10, s.length - 1 - i));
    return terms;
  }
  function qExpandedToStandard() {
    var N = numberWithZeros(rnd(5, 6)), terms = expandedTerms(N), s = String(N);
    var compressed = Number(s.replace(/0/g, ''));
    return make('What is the standard form of ' + terms.map(fmt).join(' + ') + '?', fmt(N),
      [fmt(compressed), fmt(N * 10), fmt(Math.floor(N / 10)), fmt(Number(s.slice(0, 1) + '0' + s.slice(1)))],
      'Put each part in its place and use 0 for any place that is skipped: ' + fmt(N) + '.',
      ['Look at each part: ' + terms.map(fmt).join(', ') + '.', 'Write each digit in its place value column. Any place with no part gets a 0.', 'The standard form is ' + fmt(N) + '.']);
  }
  function qStandardToExpanded() {
    var N = numberWithZeros(rnd(5, 6)), terms = expandedTerms(N);
    var good = terms.map(fmt).join(' + ');
    var w1 = terms.slice(), i1 = rnd(0, terms.length - 1); w1[i1] = w1[i1] * 10;
    var w2 = terms.slice(), i2 = rnd(0, terms.length - 1); w2[i2] = w2[i2] >= 10 ? w2[i2] / 10 : w2[i2] * 100;
    var digs = terms.map(function (t) { return Number(String(t)[0]); });
    var w3 = digs.join(' + ');
    var w4 = terms.slice(0, -1).concat([terms[terms.length - 1] * 10]);
    return make('Which shows ' + fmt(N) + ' in expanded form?', good,
      [w1.map(fmt).join(' + '), w2.map(fmt).join(' + '), w3, w4.map(fmt).join(' + ')],
      'Write the value of each digit and add them: ' + good + '.',
      ['Break ' + fmt(N) + ' into place values. Skip any digit that is 0.', 'Each digit keeps its place value: ' + terms.map(fmt).join(', ') + '.', 'Expanded form: ' + good + '.']);
  }
  function qWordsToStandard() {
    var N = rnd(10000, 999999);
    if (N % 1000 === 0) N += rnd(1, 99);
    var s = String(N);
    var w = [Number(s.slice(0, -1) + '0'), Number(s.slice(0, 2) + s.slice(3) + s[2]), Number(s.slice(1) + s[0]), N + (Math.random() < 0.5 ? 1000 : 100)];
    return make('Which number is "' + words(N) + '"?', fmt(N), w.map(fmt),
      'Read the number in groups: ' + words(N) + ' is ' + fmt(N) + '.',
      ['Say the number in groups: the part before "thousand", then the rest.', 'Write each group, using 0s to hold empty places.', 'The number is ' + fmt(N) + '.']);
  }
  function qStandardToWords() {
    var N = rnd(10000, 999999);
    if (N % 1000 === 0) N += rnd(1, 99);
    var s = String(N);
    var alts = [Number(s.slice(0, -1) + String((Number(s.slice(-1)) + 3) % 10)), Number(s.slice(0, 2) + s.slice(3) + s[2]), N + 10000, N - 100];
    alts = alts.filter(function (a) { return a !== N && a > 9999 && words(a) !== words(N); });
    return make('Which is the word form of ' + fmt(N) + '?', words(N), alts.map(words),
      fmt(N) + ' is written ' + words(N) + '.',
      ['Split ' + fmt(N) + ' into the thousands group and the ones group.', 'Say each group, then add its name: ' + words(Math.floor(N / 1000)) + ' thousand.', 'Word form: ' + words(N) + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. Comparing & ordering whole numbers  (MA.4.NSO.1.3)
  // ═══════════════════════════════════════════════════════════════════════════
  function closeNumbers(count, len) {   // same first digits, so the child has to look at the lower places
    for (;;) {
      var prefix = rnd(Math.pow(10, len - 4), Math.pow(10, len - 3) - 1), set = {}, out = [];
      while (out.length < count) { var v = prefix * 1000 + rnd(0, 999); if (!set[v]) { set[v] = 1; out.push(v); } }
      return out;
    }
  }
  function qGreatestLeast(len, wantGreatest) {
    var nums = closeNumbers(4, len), sorted = nums.slice().sort(function (a, b) { return a - b; });
    var ans = wantGreatest ? sorted[3] : sorted[0];
    return make('Which number is the ' + (wantGreatest ? 'greatest' : 'least') + '?', fmt(ans), nums.map(fmt),
      'Line up the digits by place value and compare from the left. The ' + (wantGreatest ? 'greatest' : 'least') + ' is ' + fmt(ans) + '.',
      ['Line the numbers up by place value.', 'The first digits match, so compare the next place over until the digits are different.', 'The ' + (wantGreatest ? 'greatest' : 'least') + ' number is ' + fmt(ans) + '.']);
  }
  function qOrderList(ascending) {
    var nums = closeNumbers(3, rnd(5, 6)), sorted = nums.slice().sort(function (a, b) { return a - b; });
    if (!ascending) sorted.reverse();
    var good = sorted.map(fmt).join(', ');
    var perms = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [0, 1, 2]].map(function (p) { return p.map(function (i) { return sorted[i]; }).map(fmt).join(', '); });
    return make('Which list shows the numbers in order from ' + (ascending ? 'least to greatest' : 'greatest to least') + '?', good, perms.filter(function (p) { return p !== good; }),
      'Compare the numbers place by place. In order from ' + (ascending ? 'least to greatest' : 'greatest to least') + ': ' + good + '.',
      ['Compare the numbers one place at a time, starting at the left.', 'Find the ' + (ascending ? 'smallest' : 'largest') + ' first, then the next one.', 'The order is ' + good + '.']);
  }
  function qBetween() {
    var X = rnd(10, 800) * 1000, Y = X + rnd(2, 9) * 1000;
    var inside = X + rnd(100, Y - X - 100);
    return make('Which number is between ' + fmt(X) + ' and ' + fmt(Y) + '?', fmt(inside),
      [fmt(X - rnd(100, 900)), fmt(Y + rnd(100, 900)), fmt(X), fmt(Y + 1000), fmt(X - 1000)],
      fmt(inside) + ' is greater than ' + fmt(X) + ' and less than ' + fmt(Y) + '.',
      ['The number must be greater than ' + fmt(X) + ' AND less than ' + fmt(Y) + '.', 'Check each choice against both numbers.', fmt(inside) + ' is the only choice that fits.']);
  }
  function qTrueComparison() {
    var A = closeNumbers(2, rnd(5, 6)), hi = Math.max(A[0], A[1]), lo = Math.min(A[0], A[1]);
    var C = closeNumbers(2, 6), cHi = Math.max(C[0], C[1]), cLo = Math.min(C[0], C[1]);
    var E = rnd(100000, 899999);
    var good = fmt(hi) + ' > ' + fmt(lo);
    return make('Which comparison is true?', good, [fmt(lo) + ' > ' + fmt(hi), fmt(cLo) + ' > ' + fmt(cHi), fmt(E) + ' = ' + fmt(E + 1000)],
      fmt(hi) + ' is greater than ' + fmt(lo) + ', so ' + good + ' is true.',
      ['Compare each pair starting at the left-most place.', 'Check which symbol (>, <, =) really matches the numbers.', 'True: ' + good + '.']);
  }
  var CITIES = ['Ocala', 'Sanford', 'Palmetto', 'Lakeland', 'Tavares', 'Marathon', 'Bartow', 'Destin', 'Cocoa', 'Naples'];
  function qCityPopulation(wantGreatest) {
    var nums = closeNumbers(4, 5), names = shuffle(CITIES).slice(0, 4);
    var idx = nums.indexOf(wantGreatest ? Math.max.apply(null, nums) : Math.min.apply(null, nums));
    var list = names.map(function (n, i) { return n + ': ' + fmt(nums[i]); }).join(', ');
    return make('The populations are ' + list + '. Which city has the ' + (wantGreatest ? 'greatest' : 'least') + ' population?', names[idx], names,
      names[idx] + ' has ' + fmt(nums[idx]) + ', the ' + (wantGreatest ? 'greatest' : 'least') + ' population.',
      ['Compare the four populations place by place.', 'The first digits match, so look at the next place where they differ.', names[idx] + ' (' + fmt(nums[idx]) + ') has the ' + (wantGreatest ? 'greatest' : 'least') + ' population.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. Rounding whole numbers  (MA.4.NSO.1.4)
  // ═══════════════════════════════════════════════════════════════════════════
  var RND_PLACE = { 10: 'ten', 100: 'hundred', 1000: 'thousand' };
  function roundTo(n, p) { return Math.round(n / p) * p; }   // halves round up (positive numbers)
  function qRound(p, story) {
    var N;
    do { N = rnd(p === 10 ? 11 : p === 100 ? 101 : 1001, 9999); } while (N % p === 0);
    var R = roundTo(N, p), down = Math.floor(N / p) * p, up = down + p, other = R === down ? up : down;
    var digitPlace = RND_PLACE[p], below = String(N);
    var wrong = [other, roundTo(N, p === 1000 ? 100 : p * 10), roundTo(N, p === 10 ? 100 : 10), R + (R === up ? p : -p)];
    var look = Math.floor(N / (p / 10)) % 10;
    var steps = ['Find the ' + digitPlace + 's place in ' + fmt(N) + '.', 'Look at the digit to its right: it is ' + look + '.',
      look >= 5 ? look + ' is 5 or more, so round UP.' : look + ' is less than 5, so the ' + digitPlace + 's digit stays the same (round DOWN).', fmt(N) + ' rounds to ' + fmt(R) + '.'];
    if (story) {
      var things = [['A stadium has', 'seats'], ['A school library has', 'books'], ['A zoo had', 'visitors last week'], ['A farm picked', 'oranges']];
      var t = pick(things);
      return make(t[0] + ' ' + fmt(N) + ' ' + t[1] + '. To the nearest ' + digitPlace + ', about how many is that?', fmt(R), wrong.map(fmt),
        fmt(N) + ' rounded to the nearest ' + digitPlace + ' is ' + fmt(R) + '.', steps);
    }
    return make('Round ' + fmt(N) + ' to the nearest ' + digitPlace + '.', fmt(R), wrong.map(fmt), fmt(N) + ' rounded to the nearest ' + digitPlace + ' is ' + fmt(R) + '.', steps);
  }
  function qWhichRoundsTo() {
    var X = rnd(2, 90) * 100;
    var inside = X + rnd(-49, 49);
    var w = [X + rnd(50, 99), X - rnd(51, 99), X + 100 + rnd(0, 40), X - 100 - rnd(0, 40)];
    return make('Which number rounds to ' + fmt(X) + ' when rounded to the nearest hundred?', fmt(inside), w.map(fmt),
      'Numbers from ' + fmt(X - 50) + ' to ' + fmt(X + 49) + ' round to ' + fmt(X) + '.',
      ['Rounding to the nearest hundred, numbers from ' + fmt(X - 50) + ' up to ' + fmt(X + 49) + ' round to ' + fmt(X) + '.', 'Check each choice to see if it falls in that range.', fmt(inside) + ' rounds to ' + fmt(X) + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. Multiplying bigger numbers  (MA.4.NSO.2.2, 2.3)
  // ═══════════════════════════════════════════════════════════════════════════
  function mulWrong(a, b, p) {
    var tens = Math.floor(b / 10) * 10, ones = b % 10;
    return positive([a * ones + a * (tens / 10), p + 10, p - 10, p + 100, p - 100, a * ones, a * tens, p + a]).filter(function (x) { return x !== p; });
  }
  function mulSteps(a, b) {
    var tens = Math.floor(b / 10) * 10, ones = b % 10, p1 = a * ones, p2 = a * tens;
    return ['Break ' + b + ' into ' + tens + ' + ' + ones + '.', 'Multiply by the ones: ' + fmt(a) + ' × ' + ones + ' = ' + fmt(p1),
      'Multiply by the tens: ' + fmt(a) + ' × ' + tens + ' = ' + fmt(p2), 'Add the partial products: ' + fmt(p1) + ' + ' + fmt(p2) + ' = ' + fmt(a * b)];
  }
  function qMulPlain(aLo, aHi) {
    var a = rnd(aLo, aHi), b = rnd(12, 49); if (b % 10 === 0) b += 3;
    var p = a * b;
    return make('What is ' + fmt(a) + ' × ' + b + '?', fmt(p), mulWrong(a, b, p).map(fmt), fmt(a) + ' × ' + b + ' = ' + fmt(p) + '.', mulSteps(a, b));
  }
  var MUL_STORIES = [
    ['A bakery packs {b} muffins in each box. It fills {a} boxes. How many muffins is that?', 'muffins'],
    ['A school orders {a} packs of crayons. Each pack holds {b} crayons. How many crayons is that?', 'crayons'],
    ['A bus company runs {a} buses each day. Each bus carries {b} riders. How many riders in all?', 'riders'],
    ['A farm stand sells {a} bags of oranges. Each bag has {b} oranges. How many oranges is that?', 'oranges']
  ];
  function qMulStory(big) {
    var a = big ? rnd(120, 480) : rnd(12, 48), b = rnd(12, 45); if (b % 10 === 0) b += 4;
    var t = pick(MUL_STORIES), text = t[0].replace('{a}', fmt(a)).replace('{b}', b);
    var order = text.match(/\d[\d,]*/g).map(function (x) { return Number(x.replace(/,/g, '')); });   // first two numbers, in the order read
    var p = a * b;
    return make(text, fmt(p) + ' ' + t[1], mulWrong(a, b, p).map(function (x) { return fmt(x) + ' ' + t[1]; }),
      fmt(order[0]) + ' × ' + fmt(order[1]) + ' = ' + fmt(p) + ' ' + t[1] + '.', mulSteps(a, b));
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. Estimating products & quotients  (MA.4.NSO.2.5)
  // ═══════════════════════════════════════════════════════════════════════════
  function qEstProduct(place) {   // place: 10 or 100
    var a, b;
    if (place === 10) { do { a = rnd(21, 98); b = rnd(21, 98); } while (a % 10 === 0 || b % 10 === 0); }
    else { do { a = rnd(210, 980); b = rnd(21, 98); } while (a % 50 === 0 || b % 10 === 0); }
    var ra = roundTo(a, place), rb = roundTo(b, 10), est = ra * rb;
    var rbTxt = place === 10 ? ' (round each factor to the nearest ten)' : ' (round ' + fmt(a) + ' to the nearest hundred and ' + b + ' to the nearest ten)';
    var wrong = [est * 10, est / 10, roundTo(a, 10) * rb + 100, (ra - place) * rb, ra * (rb + 10)];
    return make('Estimate ' + fmt(a) + ' × ' + b + rbTxt + '.', fmt(est), wrong.map(fmt),
      fmt(ra) + ' × ' + rb + ' = ' + fmt(est) + '.',
      ['Round ' + fmt(a) + ' to ' + fmt(ra) + ' and ' + b + ' to ' + rb + '.', 'Multiply the rounded numbers: ' + fmt(ra) + ' × ' + rb + '.', 'The estimate is ' + fmt(est) + '.']);
  }
  function qEstQuotient() {
    var d = rnd(3, 9), q = rnd(20, 90), compat = d * q;
    var N = compat + rnd(-4, 4); if (N === compat) N = compat + 2;
    var est = compat / d;
    return make('Estimate ' + fmt(N) + ' ÷ ' + d + '. Use the compatible numbers ' + fmt(compat) + ' ÷ ' + d + '.', fmt(est),
      [est * 10, est + d, est - d, est + 10, est * 100].map(fmt),
      fmt(compat) + ' ÷ ' + d + ' = ' + fmt(est) + ', so ' + fmt(N) + ' ÷ ' + d + ' is about ' + fmt(est) + '.',
      [fmt(N) + ' is close to ' + fmt(compat) + ', and ' + fmt(compat) + ' divides evenly by ' + d + '.', 'Divide the friendly numbers: ' + fmt(compat) + ' ÷ ' + d + ' = ' + fmt(est) + '.', 'The estimate is ' + fmt(est) + '.']);
  }
  function qEstStory() {
    var a, b;
    do { a = rnd(21, 79); b = rnd(21, 79); } while (a % 10 === 0 || b % 10 === 0);
    var t = pick([['A theater has {a} rows with {b} seats in each row.', 'seats'], ['A school buys {a} boxes of pencils. Each box has {b} pencils.', 'pencils'], ['A store has {a} shelves with {b} cans on each shelf.', 'cans']]);
    var text = t[0].replace('{a}', a).replace('{b}', b) + ' Round each number to the nearest ten to estimate the total number of ' + t[1] + '.';
    var est = roundTo(a, 10) * roundTo(b, 10);
    return make(text, fmt(est), [est * 10, est / 10, roundTo(a, 10) * b, est + 100, est - 100].map(fmt),
      roundTo(a, 10) + ' × ' + roundTo(b, 10) + ' = ' + fmt(est) + ', so about ' + fmt(est) + ' ' + t[1] + '.',
      ['Round ' + a + ' to ' + roundTo(a, 10) + ' and ' + b + ' to ' + roundTo(b, 10) + '.', 'Multiply: ' + roundTo(a, 10) + ' × ' + roundTo(b, 10) + ' = ' + fmt(est) + '.', 'About ' + fmt(est) + ' ' + t[1] + '.']);
  }

  var DEFS = [];
  DEFS.push({ id: 'g4-digit-value', title: 'Digit Value & Number Forms', coverEmoji: '🔢', coverColor: '#0ea5e9', topic: 'place-value', bm: ['MA.4.NSO.1.1', 'MA.4.NSO.1.2'],
    build: function () { return collect([qDigitValue, qDigitValue, function () { return qDigitTimes(1); }, function () { return qDigitTimes(2); }, qExpandedToStandard, qStandardToExpanded, qWordsToStandard, qStandardToWords]); } });
  DEFS.push({ id: 'g4-compare-order', title: 'Comparing & Ordering Big Numbers', coverEmoji: '⚖️', coverColor: '#6366f1', topic: 'place-value', bm: ['MA.4.NSO.1.3'],
    build: function () { return collect([function () { return qGreatestLeast(5, true); }, function () { return qGreatestLeast(6, true); }, function () { return qGreatestLeast(6, false); },
      function () { return qOrderList(true); }, function () { return qOrderList(false); }, qBetween, qTrueComparison, function () { return qCityPopulation(Math.random() < 0.5); }]); } });
  DEFS.push({ id: 'g4-rounding', title: 'Rounding Whole Numbers', coverEmoji: '🎯', coverColor: '#f59e0b', topic: 'place-value', bm: ['MA.4.NSO.1.4'],
    build: function () { return collect([function () { return qRound(10); }, function () { return qRound(10); }, function () { return qRound(100); }, function () { return qRound(100); },
      function () { return qRound(1000); }, function () { return qRound(1000, true); }, function () { return qRound(100, true); }, qWhichRoundsTo]); } });
  DEFS.push({ id: 'g4-multiply-bigger', title: 'Multiplying Bigger Numbers', coverEmoji: '✖️', coverColor: '#2563eb', topic: 'multiplication', bm: ['MA.4.NSO.2.2', 'MA.4.NSO.2.3'],
    build: function () { return collect([function () { return qMulPlain(12, 49); }, function () { return qMulPlain(12, 49); }, function () { return qMulPlain(120, 480); }, function () { return qMulPlain(120, 480); },
      function () { return qMulPlain(120, 480); }, function () { return qMulStory(false); }, function () { return qMulStory(true); }, function () { return qMulStory(true); }]); } });
  DEFS.push({ id: 'g4-estimate', title: 'Estimating Products & Quotients', coverEmoji: '🔭', coverColor: '#0d9488', topic: 'operations', bm: ['MA.4.NSO.2.5'],
    build: function () { return collect([function () { return qEstProduct(10); }, function () { return qEstProduct(10); }, function () { return qEstProduct(10); }, function () { return qEstProduct(100); },
      qEstQuotient, qEstQuotient, qEstStory, qEstStory]); } });

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. Equations: true or false, and the unknown  (MA.4.AR.2.1, 2.2)
  // ═══════════════════════════════════════════════════════════════════════════
  var PRODUCTS = [12, 16, 18, 20, 24, 30, 36, 40, 48, 60, 72];
  function factorPairs(p) { var out = []; for (var i = 2; i <= 12; i++) if (p % i === 0 && p / i >= 2 && p / i <= 12) out.push([i, p / i]); return out; }
  function eqStmt(ok) {
    var form = rnd(0, 4), a = rnd(3, 12), b = rnd(3, 12), p, k = pick([-2, -1, 1, 2, 3]);
    if (form === 0) { p = a * b; return a + ' × ' + b + ' = ' + (ok ? p : p + pick([-10, -2, -1, 1, 2, 10])); }
    if (form === 1) { p = a * b; return p + ' ÷ ' + a + ' = ' + (ok ? b : b + pick([-2, -1, 1, 2])); }
    if (form === 2) {
      p = pick(PRODUCTS); var pairs = shuffle(factorPairs(p)), x = pairs[0], y = pairs[1];
      return x[0] + ' × ' + x[1] + ' = ' + y[0] + ' × ' + (ok ? y[1] : y[1] + pick([-1, 1]));
    }
    if (form === 3) { var s = a + b, c = rnd(2, s - 2), d = s - c; return a + ' + ' + b + ' = ' + c + ' + ' + (ok ? d : Math.max(1, d + pick([-2, -1, 1, 2]))); }
    p = a * b; var c2 = rnd(2, p - 2), d2 = p - c2;
    return a + ' × ' + b + ' = ' + c2 + ' + ' + (ok ? d2 : d2 + pick([-2, -1, 1, 2, 10]));
  }
  function evalSide(s) { return Function('"use strict"; return (' + s.replace(/×/g, '*').replace(/÷/g, '/') + ')')(); }
  function stmtTrue(s) { var parts = s.split(' = '); return evalSide(parts[0]) === evalSide(parts[1]); }
  function qTrueFalseEq(wantTrue) {
    var stmts = [], tries = 0;
    var odd = eqStmt(wantTrue);
    while (stmts.length < 3 && tries++ < 80) {
      var s = eqStmt(!wantTrue);
      if (stmtTrue(s) === !wantTrue && stmts.indexOf(s) === -1 && s !== odd) stmts.push(s);
    }
    if (stmtTrue(odd) !== wantTrue) throw new Error('bad statement');
    return make(wantTrue ? 'Which equation is TRUE?' : 'Which equation is FALSE?', odd, stmts,
      '"' + odd + '" is ' + (wantTrue ? 'the only true equation: both sides have the same value.' : 'the only false equation: the two sides are not equal.'),
      ['Work out the value of each side of every equation.', 'An equation is true only when both sides are equal.', 'Check each choice: ' + (wantTrue ? 'only one has equal sides' : 'only one has sides that are NOT equal') + ' — it is ' + odd + '.']);
  }
  function qUnknown(kind) {
    var a = rnd(3, 12), b = rnd(3, 12), p = a * b, text, ans, wrong, step;
    if (kind === 0) { text = a + ' × □ = ' + p; ans = b; step = 'Think: ' + a + ' times what number is ' + p + '? Use ' + p + ' ÷ ' + a + ' = ' + b + '.'; }
    else if (kind === 1) { text = '□ × ' + a + ' = ' + p; ans = b; step = 'Think: what number times ' + a + ' is ' + p + '? Use ' + p + ' ÷ ' + a + ' = ' + b + '.'; }
    else if (kind === 2) { text = p + ' ÷ □ = ' + b; ans = a; step = 'Think: ' + p + ' divided by what number is ' + b + '? Use ' + p + ' ÷ ' + b + ' = ' + a + '.'; }
    else if (kind === 3) { text = '□ ÷ ' + a + ' = ' + b; ans = p; step = 'To undo ÷ ' + a + ', multiply: ' + a + ' × ' + b + ' = ' + p + '.'; }
    else if (kind === 4) { var s = rnd(40, 200), x = rnd(12, s - 10); text = x + ' + □ = ' + s; ans = s - x; step = 'To find the missing addend, subtract: ' + s + ' − ' + x + ' = ' + ans + '.'; }
    else { var t = rnd(20, 90), u = rnd(10, t - 5); text = t + ' − □ = ' + u; ans = t - u; step = 'To find what was taken away, subtract: ' + t + ' − ' + u + ' = ' + ans + '.'; }
    wrong = positive([ans + 1, ans - 1, ans + 2, ans - 2, kind <= 3 ? p : ans + 10, kind <= 3 ? a + b : ans + 11]);
    return make('What number makes this equation true? ' + text, String(ans), wrong.map(String),
      'The missing number is ' + ans + ', because ' + text.replace('□', ans) + '.',
      ['The box stands for the missing number: ' + text, step, 'Check: ' + text.replace('□', ans) + ' ✔']);
  }
  function qBalancedUnknown() {
    var p = pick(PRODUCTS), pairs = shuffle(factorPairs(p)), x = pairs[0], y = pairs[1];
    return make('What number goes in the box to make the equation true? ' + x[0] + ' × ' + x[1] + ' = ' + y[0] + ' × □', String(y[1]),
      positive([y[1] + 1, y[1] - 1, y[1] + 2, p, x[0], x[1] + y[0]]).map(String),
      'Both sides must equal ' + p + '. Since ' + y[0] + ' × ' + y[1] + ' = ' + p + ', the box is ' + y[1] + '.',
      ['Find the value of the left side: ' + x[0] + ' × ' + x[1] + ' = ' + p + '.', 'The right side must also equal ' + p + ': ' + y[0] + ' × □ = ' + p + '.', p + ' ÷ ' + y[0] + ' = ' + y[1] + ', so the box is ' + y[1] + '.']);
  }
  function qStoryEquation(kind) {
    var n, s, p, r, c, t, d, e;
    if (kind === 0) {
      s = rnd(3, 9); p = rnd(4, 12); n = s * p;
      var nm = pick(['Maya', 'Leo', 'Jada', 'Omar']);
      return make(nm + ' has ' + n + ' stickers. She puts ' + s + ' stickers on each page and fills p pages. Which equation can be used to find p?', n + ' ÷ ' + s + ' = p',
        [n + ' × ' + s + ' = p', n + ' − ' + s + ' = p', s + ' ÷ ' + n + ' = p'],
        'Sharing ' + n + ' stickers equally into groups of ' + s + ' is division: ' + n + ' ÷ ' + s + ' = p.',
        ['Decide what is happening: ' + n + ' stickers are put into equal groups of ' + s + '.', 'Equal groups of a known size means divide.', 'The equation is ' + n + ' ÷ ' + s + ' = p.']);
    }
    if (kind === 1) {
      r = rnd(4, 12); c = rnd(4, 12); t = r * c;
      return make('An auditorium has ' + r + ' rows with ' + c + ' seats in each row. Which equation can be used to find the total number of seats, t?', r + ' × ' + c + ' = t',
        [r + ' + ' + c + ' = t', r + ' ÷ ' + c + ' = t', r + ' − ' + c + ' = t'],
        'Equal rows of seats is multiplication: ' + r + ' × ' + c + ' = t.',
        ['There are ' + r + ' equal rows with ' + c + ' seats in each.', 'Equal groups with a known size means multiply.', 'The equation is ' + r + ' × ' + c + ' = t.']);
    }
    d = rnd(3, 9); do { e = rnd(3, 6); } while (e === d);
    return make('Dan has ' + d + ' trading cards. Eli has ' + e + ' times as many cards as Dan. Which equation can be used to find the number of cards, c, that Eli has?', e + ' × ' + d + ' = c',
      [e + ' + ' + d + ' = c', d + ' ÷ ' + e + ' = c', d + ' − ' + e + ' = c'],
      '"' + e + ' times as many" means multiply: ' + e + ' × ' + d + ' = c.',
      ['Eli has ' + e + ' times as many cards as Dan.', '"Times as many" is a multiplication comparison.', 'The equation is ' + e + ' × ' + d + ' = c.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. Factors, primes & multiples  (MA.4.AR.3.1)
  // ═══════════════════════════════════════════════════════════════════════════
  function factorsOf(n) { var out = []; for (var i = 1; i <= n; i++) if (n % i === 0) out.push(i); return out; }
  function isPrime(n) { return n > 1 && factorsOf(n).length === 2; }
  function listStr(a) { return a.join(', '); }
  var FACTOR_NUMS = [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 64, 72, 80, 84, 96];
  function qFactorPair() {
    var N = pick(FACTOR_NUMS), pairs = factorsOf(N).filter(function (f) { return f * f <= N; }), f = pick(pairs.filter(function (x) { return x > 1; })), g = N / f;
    var wrong = [f + ' × ' + (g + 1), (f + 1) + ' × ' + g, f + ' × ' + (g - 2), (f + 2) + ' × ' + (g + 1), (f - 1) + ' × ' + g].filter(function (s) {
      var m = s.split(' × '); return Number(m[0]) * Number(m[1]) !== N && Number(m[0]) > 0 && Number(m[1]) > 0;
    });
    return make('Which is a factor pair of ' + N + '?', f + ' × ' + g, wrong,
      'A factor pair multiplies to make ' + N + ': ' + f + ' × ' + g + ' = ' + N + '.',
      ['A factor pair is two numbers that multiply to make ' + N + '.', 'Multiply each choice and see which one equals ' + N + '.', f + ' × ' + g + ' = ' + N + ', so it is the factor pair.']);
  }
  function qIsFactor() {
    var N = pick(FACTOR_NUMS), fs = factorsOf(N).filter(function (x) { return x > 1 && x < N; }), f = pick(fs);
    var non = [];
    for (var x = 2; x < 20; x++) if (N % x !== 0) non.push(x);
    return make('Which number is a factor of ' + N + '?', String(f), shuffle(non).slice(0, 3).map(String),
      N + ' ÷ ' + f + ' = ' + (N / f) + ' with nothing left over, so ' + f + ' is a factor of ' + N + '.',
      ['A factor divides a number with nothing left over.', 'Try dividing ' + N + ' by each choice.', N + ' ÷ ' + f + ' = ' + (N / f) + ' exactly, so ' + f + ' is a factor.']);
  }
  function qPrime() {
    var P = pick([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);
    var comps = shuffle([21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99]).slice(0, 3);
    return make('Which number is PRIME?', String(P), comps.map(String),
      P + ' has only two factors, 1 and ' + P + ', so it is prime.',
      ['A prime number has exactly two factors: 1 and itself.', 'Test each choice. Try dividing by 3, 7, and other small numbers.', P + ' has no factors besides 1 and ' + P + ', so it is prime.']);
  }
  function qComposite() {
    var C = pick([15, 21, 27, 33, 39, 49, 51, 57, 63, 77, 81, 91, 93, 99, 111, 119]);
    var primes = shuffle([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53]).slice(0, 3), f = factorsOf(C)[1];
    return make('Which number is COMPOSITE?', String(C), primes.map(String),
      C + ' = ' + f + ' × ' + (C / f) + ', so it has more than two factors. It is composite.',
      ['A composite number has more than two factors.', 'Look for a number that can be divided evenly by something besides 1 and itself.', C + ' ÷ ' + f + ' = ' + (C / f) + ', so ' + C + ' is composite.']);
  }
  function qNeither() {
    var P = pick([5, 7, 11, 13, 17, 19, 23]), comps = shuffle([4, 6, 8, 9, 10, 12, 14, 15, 16, 18]).slice(0, 2);
    return make('Which number is neither prime nor composite?', '1', [String(P), String(comps[0]), String(comps[1])],
      '1 has only one factor (itself), so it is neither prime nor composite.',
      ['A prime number has exactly two factors and a composite number has more than two.', 'The number 1 has just one factor: 1.', 'So 1 is neither prime nor composite.']);
  }
  function qFactorCount() {
    var N = pick(FACTOR_NUMS), n = factorsOf(N).length;
    return make('How many factors does ' + N + ' have?', String(n), positive([n + 1, n - 1, n + 2, n - 2, N / 2]).map(String),
      N + ' has ' + n + ' factors: ' + listStr(factorsOf(N)) + '.',
      ['List the factor pairs of ' + N + ' in order.', 'The factors are ' + listStr(factorsOf(N)) + '.', 'Count them: ' + n + ' factors.']);
  }
  function qFactorList() {
    var N = pick(FACTOR_NUMS), fs = factorsOf(N), good = listStr(fs);
    var missing = fs.slice(); missing.splice(rnd(1, fs.length - 2), 1);
    var extra = fs.concat([N % 7 === 0 ? 11 : 7]).sort(function (a, b) { return a - b; });
    var noOne = fs.slice(1), noSelf = fs.slice(0, -1);
    return make('Which list shows ALL the factors of ' + N + '?', good, [listStr(missing), listStr(extra), listStr(noOne), listStr(noSelf)],
      'The factors of ' + N + ' are ' + good + '.',
      ['Test every number from 1 up: does it divide ' + N + ' evenly?', 'Remember that 1 and ' + N + ' are always factors.', 'All the factors: ' + good + '.']);
  }
  function qMultipleOf() {
    var m = pick([3, 4, 6, 7, 8, 9]), k = rnd(4, 15), M = m * k;
    var non = [];
    for (var x = M - 7; x <= M + 7; x++) if (x > 0 && x % m !== 0) non.push(x);
    return make('Which number is a multiple of ' + m + '?', String(M), shuffle(non).slice(0, 3).map(String),
      M + ' = ' + m + ' × ' + k + ', so ' + M + ' is a multiple of ' + m + '.',
      ['A multiple of ' + m + ' is what you get when you multiply ' + m + ' by a whole number.', 'Count by ' + m + 's or divide each choice by ' + m + '.', M + ' ÷ ' + m + ' = ' + k + ' exactly, so ' + M + ' is a multiple of ' + m + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Fraction helpers
  // ═══════════════════════════════════════════════════════════════════════════
  function fr(n, d) { return n + '/' + d; }
  function mixedStr(w, n, d) { return n === 0 ? String(w) : (w ? w + ' ' + n + '/' + d : n + '/' + d); }
  function fracMixed(num, den) { return mixedStr(Math.floor(num / den), num % den, den); }   // denominators are never simplified
  function sameValue(n1, d1, n2, d2) { return n1 * d2 === n2 * d1; }

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. Equivalent fractions  (MA.4.FR.1.3)
  // ═══════════════════════════════════════════════════════════════════════════
  function baseFraction() {
    for (;;) { var b = pick([2, 3, 4, 5, 6, 8, 10]), a = rnd(1, b - 1); if (gcd(a, b) === 1) return [a, b]; }
  }
  function qEquivalent() {
    var f = baseFraction(), a = f[0], b = f[1], k = rnd(2, 6);
    var cand = [[a * k, b], [a, b * k], [a + k, b + k], [a * k, b + k], [a + 1, b * k]].filter(function (x) { return !sameValue(x[0], x[1], a, b); });
    return make('Which fraction is equivalent to ' + fr(a, b) + '?', fr(a * k, b * k), cand.map(function (x) { return fr(x[0], x[1]); }),
      fr(a, b) + ' × ' + fr(k, k) + ' = ' + fr(a * k, b * k) + '. Multiplying the top and bottom by ' + k + ' keeps the same value.',
      ['To make an equivalent fraction, multiply the numerator AND the denominator by the same number.', 'Try ' + k + ': ' + a + ' × ' + k + ' = ' + (a * k) + ' and ' + b + ' × ' + k + ' = ' + (b * k) + '.', fr(a, b) + ' = ' + fr(a * k, b * k) + '.']);
  }
  function qEquivalentReverse() {
    var f = baseFraction(), a = f[0], b = f[1], k = rnd(2, 5);
    var cand = [[a * k, b], [a, b * k], [a + k, b], [a, b + k], [b, a]].filter(function (x) { return !sameValue(x[0], x[1], a * k, b * k); });
    return make('Which fraction is equivalent to ' + fr(a * k, b * k) + '?', fr(a, b), cand.map(function (x) { return fr(x[0], x[1]); }),
      'Divide the top and bottom of ' + fr(a * k, b * k) + ' by ' + k + ' to get ' + fr(a, b) + '.',
      ['Both ' + (a * k) + ' and ' + (b * k) + ' can be divided by ' + k + '.', (a * k) + ' ÷ ' + k + ' = ' + a + ' and ' + (b * k) + ' ÷ ' + k + ' = ' + b + '.', fr(a * k, b * k) + ' = ' + fr(a, b) + '.']);
  }
  function qMissingNumerator() {
    var f = baseFraction(), a = f[0], b = f[1], k = rnd(2, 6);
    return make('What number makes the fractions equal? ' + fr(a, b) + ' = □/' + (b * k), String(a * k), positive([a + k, a * k + 1, a * k - 1, b * k - b + a, k]).map(String),
      'The denominator was multiplied by ' + k + ' (' + b + ' × ' + k + ' = ' + (b * k) + '), so multiply the numerator by ' + k + ' too: ' + a + ' × ' + k + ' = ' + (a * k) + '.',
      ['Look at the denominators: ' + b + ' became ' + (b * k) + '. That is × ' + k + '.', 'Do the same to the numerator: ' + a + ' × ' + k + ' = ' + (a * k) + '.', fr(a, b) + ' = ' + fr(a * k, b * k) + '.']);
  }
  function qMissingDenominator() {
    var f = baseFraction(), a = f[0], b = f[1], k = rnd(2, 6);
    return make('What number makes the fractions equal? ' + fr(a, b) + ' = ' + (a * k) + '/□', String(b * k), positive([b + k, b * k + 1, b * k - 1, a * k + b, k]).map(String),
      'The numerator was multiplied by ' + k + ' (' + a + ' × ' + k + ' = ' + (a * k) + '), so multiply the denominator by ' + k + ' too: ' + b + ' × ' + k + ' = ' + (b * k) + '.',
      ['Look at the numerators: ' + a + ' became ' + (a * k) + '. That is × ' + k + '.', 'Do the same to the denominator: ' + b + ' × ' + k + ' = ' + (b * k) + '.', fr(a, b) + ' = ' + fr(a * k, b * k) + '.']);
  }
  function qHowChange() {
    var f = baseFraction(), a = f[0], b = f[1], k = rnd(2, 6);
    return make('How can you change ' + fr(a, b) + ' into ' + fr(a * k, b * k) + '?', 'Multiply the numerator and the denominator by ' + k,
      ['Add ' + k + ' to the numerator and the denominator', 'Multiply only the denominator by ' + k, 'Multiply the numerator by ' + k + ' and divide the denominator by ' + k, 'Add ' + k + ' to the numerator only'],
      a + ' × ' + k + ' = ' + (a * k) + ' and ' + b + ' × ' + k + ' = ' + (b * k) + '. Both parts are multiplied by ' + k + '.',
      ['Compare the numerators: ' + a + ' → ' + (a * k) + ' (× ' + k + ').', 'Compare the denominators: ' + b + ' → ' + (b * k) + ' (× ' + k + ').', 'Both are multiplied by ' + k + ', so the fraction keeps its value.']);
  }
  function qNotEquivalentPair() {
    var pairs = [], used = {};
    while (pairs.length < 3) {
      var f = baseFraction(), k = rnd(2, 5), s = fr(f[0], f[1]) + ' = ' + fr(f[0] * k, f[1] * k);
      if (!used[f[0] + '/' + f[1]]) { used[f[0] + '/' + f[1]] = 1; pairs.push(s); }
    }
    var g = baseFraction(), k2 = rnd(2, 5), bad = fr(g[0], g[1]) + ' = ' + fr(g[0] * k2 + 1, g[1] * k2);
    return make('Which pair of fractions is NOT equal?', bad, pairs,
      bad + ' is not true: ' + fr(g[0], g[1]) + ' = ' + fr(g[0] * k2, g[1] * k2) + ', not ' + fr(g[0] * k2 + 1, g[1] * k2) + '.',
      ['Check each pair: is the second fraction the first one with top and bottom multiplied by the same number?', 'Three pairs work. One pair has a numerator that does not match.', bad + ' is the pair that is NOT equal.']);
  }
  function qWholeAsFraction() {
    var W = rnd(1, 4), d = pick([2, 3, 4, 5, 6, 8, 10]);
    return make('Which fraction is equal to ' + W + (W === 1 ? ' whole' : ' wholes') + '?', fr(W * d, d), [fr(d, W * d), fr(W, d), fr(W + d, d), fr(W * d, W)].filter(function (x) { return x !== fr(W * d, d); }),
      W + ' whole = ' + W + ' × ' + fr(d, d) + ' = ' + fr(W * d, d) + '.',
      ['A fraction equals a whole when the numerator and denominator are the same.', W + (W === 1 ? ' whole' : ' wholes') + ' split into ' + d + 'ths makes ' + W + ' × ' + d + ' = ' + (W * d) + ' pieces.', 'So ' + W + ' = ' + fr(W * d, d) + '.']);
  }
  function qPizzaSame() {
    var f = baseFraction(), a = f[0], b = f[1], k = rnd(2, 4), nm = pick([['Maya', 'Leo'], ['Jada', 'Omar'], ['Ava', 'Marcus']]);
    return make(nm[0] + ' ate ' + fr(a, b) + ' of a pizza. ' + nm[1] + ' ate ' + fr(a * k, b * k) + ' of an identical pizza. Which statement is true?', 'They ate the same amount',
      [nm[0] + ' ate more', nm[1] + ' ate more', 'There is no way to compare them'],
      fr(a * k, b * k) + ' = ' + fr(a, b) + ', so they ate the same amount.',
      ['Check whether ' + fr(a * k, b * k) + ' is equivalent to ' + fr(a, b) + '.', fr(a, b) + ' × ' + fr(k, k) + ' = ' + fr(a * k, b * k) + '.', 'The fractions are equal, so they ate the same amount.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. Mixed numbers & like denominators  (MA.4.FR.2.1, 2.2, AR.1.2)
  // ═══════════════════════════════════════════════════════════════════════════
  function qDecompose() {
    var d = pick([3, 4, 5, 6, 8, 10, 12]), N = rnd(4, d - 1 + d), x = rnd(1, N - 1), y = N - x;
    var good = fr(x, d) + ' + ' + fr(y, d);
    var wrong = [fr(x, d) + ' + ' + fr(y + 1, d), fr(x + 1, d) + ' + ' + fr(y + 1, d), fr(x, d) + ' + ' + fr(y, d + 1), fr(x, d) + ' + ' + fr(y - 1, d)];
    return make('Which shows ' + fr(N, d) + ' as a sum of fractions with the same denominator?', good, wrong,
      fr(x, d) + ' + ' + fr(y, d) + ' = ' + fr(x + y, d) + ' = ' + fr(N, d) + '.',
      ['The denominators must stay the same: ' + d + '.', 'The numerators must add up to ' + N + '.', x + ' + ' + y + ' = ' + N + ', so ' + good + ' = ' + fr(N, d) + '.']);
  }
  function qMixedToImproper() {
    var d = pick([3, 4, 5, 6, 8, 10]), w = rnd(1, 5), n = rnd(1, d - 1), num = w * d + n;
    return make('Write ' + w + ' ' + fr(n, d) + ' as a fraction greater than 1.', fr(num, d), [fr(w + n, d), fr(w * n + d, d), fr(num + 1, d), fr(num, d + 1), fr(w * d, d)].filter(function (x) { return x !== fr(num, d); }),
      w + ' wholes is ' + fr(w * d, d) + '. Add ' + fr(n, d) + ' to get ' + fr(num, d) + '.',
      ['Change the whole number into ' + d + 'ths: ' + w + ' = ' + fr(w * d, d) + '.', 'Add the extra part: ' + fr(w * d, d) + ' + ' + fr(n, d) + ' = ' + fr(num, d) + '.', w + ' ' + fr(n, d) + ' = ' + fr(num, d) + '.']);
  }
  function qImproperToMixed() {
    var d = pick([3, 4, 5, 6, 8, 10]), w = rnd(1, 5), n = rnd(1, d - 1), num = w * d + n;
    return make('Write ' + fr(num, d) + ' as a mixed number.', w + ' ' + fr(n, d), [(w + 1) + ' ' + fr(n, d), n + ' ' + fr(w, d), w + ' ' + fr(n + 1, d), w + ' ' + fr(n, d + 1)].filter(function (x) { return x !== w + ' ' + fr(n, d); }),
      num + ' ÷ ' + d + ' = ' + w + ' R ' + n + ', so ' + fr(num, d) + ' = ' + w + ' ' + fr(n, d) + '.',
      ['Divide the numerator by the denominator: ' + num + ' ÷ ' + d + ' = ' + w + ' R ' + n + '.', 'The quotient ' + w + ' is the whole number part.', 'The remainder ' + n + ' goes over ' + d + ': ' + w + ' ' + fr(n, d) + '.']);
  }
  function mixedAddParts(regroup) {
    for (;;) {
      var d = pick([4, 5, 6, 8, 10]), a = rnd(1, 6), c = rnd(1, 6), b = rnd(1, d - 1), e = rnd(1, d - 1);
      if (regroup ? b + e > d : b + e < d) return { d: d, a: a, b: b, c: c, e: e };
    }
  }
  function mixedAddQ(regroup, story) {
    var m = mixedAddParts(regroup), d = m.d, whole = m.a + m.c, sumN = m.b + m.e;
    var good = regroup ? mixedStr(whole + 1, sumN - d, d) : mixedStr(whole, sumN, d);
    var wrong = regroup ? [mixedStr(whole, sumN - d, d), mixedStr(whole + 1, sumN, d), mixedStr(whole + 2, sumN - d, d), mixedStr(whole + 1, sumN - d + 1, d)]
                        : [mixedStr(whole, sumN, d * 2), mixedStr(whole, sumN + 1, d), mixedStr(whole + 1, sumN, d), mixedStr(whole - 1, sumN, d)];
    var A = m.a + ' ' + fr(m.b, d), B = m.c + ' ' + fr(m.e, d), text;
    if (story) {
      var t = pick([['Marco ran {A} miles on Saturday and {B} miles on Sunday. How many miles did he run in all?', 'miles'], ['A recipe uses {A} cups of flour and {B} cups of sugar. How many cups of dry ingredients is that?', 'cups'], ['One board is {A} feet long and another is {B} feet long. Together, how long are they?', 'feet']]);
      text = t[0].replace('{A}', A).replace('{B}', B); good += ' ' + t[1]; wrong = wrong.map(function (x) { return x + ' ' + t[1]; });
    } else text = 'What is ' + A + ' + ' + B + '?';
    var steps = ['Add the whole numbers: ' + m.a + ' + ' + m.c + ' = ' + whole + '.', 'Add the fractions: ' + fr(m.b, d) + ' + ' + fr(m.e, d) + ' = ' + fr(sumN, d) + '.'];
    steps.push(regroup ? fr(sumN, d) + ' is more than a whole: ' + fr(sumN, d) + ' = 1 ' + fr(sumN - d, d) + '. Add the extra whole: ' + whole + ' + 1 = ' + (whole + 1) + '.' : 'Put the parts together.');
    steps.push('Answer: ' + good + '.');
    return make(text, good, wrong, A + ' + ' + B + ' = ' + good.replace(/ (miles|cups|feet)$/, '') + '.', steps);
  }
  function mixedSubParts(regroup) {
    for (;;) {
      var d = pick([4, 5, 6, 8, 10]), c = rnd(1, 4), a = c + (regroup ? rnd(2, 4) : rnd(1, 4)), b = rnd(1, d - 1), e = rnd(1, d - 1);
      if (regroup ? b < e : b > e) return { d: d, a: a, b: b, c: c, e: e };
    }
  }
  function mixedSubQ(regroup, story) {
    var m = mixedSubParts(regroup), d = m.d, good, wrong;
    if (regroup) {
      good = mixedStr(m.a - m.c - 1, m.b + d - m.e, d);
      wrong = [mixedStr(m.a - m.c, m.e - m.b, d), mixedStr(m.a - m.c, m.b + d - m.e, d), mixedStr(m.a - m.c - 1, m.e - m.b, d), mixedStr(m.a - m.c - 1, m.b + d - m.e + 1, d)];
    } else {
      good = mixedStr(m.a - m.c, m.b - m.e, d);
      wrong = [mixedStr(m.a - m.c, m.b - m.e, d * 2), mixedStr(m.a - m.c + 1, m.b - m.e, d), mixedStr(m.a - m.c, m.b - m.e + 1, d), mixedStr(m.a - m.c - 1, m.b - m.e, d)];
    }
    var A = m.a + ' ' + fr(m.b, d), B = m.c + ' ' + fr(m.e, d), text;
    if (story) {
      var t = pick([['A ribbon is {A} feet long. Lia cuts off {B} feet. How long is the piece that is left?', 'feet'], ['A tank holds {A} gallons of water. {B} gallons are used. How much water is left?', 'gallons'], ['Ben hiked {A} miles. Sam hiked {B} miles. How much farther did Ben hike?', 'miles']]);
      text = t[0].replace('{A}', A).replace('{B}', B); good += ' ' + t[1]; wrong = wrong.map(function (x) { return x + ' ' + t[1]; });
    } else text = 'What is ' + A + ' − ' + B + '?';
    var steps = [];
    if (regroup) steps.push(fr(m.b, d) + ' is smaller than ' + fr(m.e, d) + ', so regroup: ' + m.a + ' ' + fr(m.b, d) + ' = ' + (m.a - 1) + ' ' + fr(m.b + d, d) + '.', 'Subtract the fractions: ' + fr(m.b + d, d) + ' − ' + fr(m.e, d) + ' = ' + fr(m.b + d - m.e, d) + '.', 'Subtract the wholes: ' + (m.a - 1) + ' − ' + m.c + ' = ' + (m.a - m.c - 1) + '.');
    else steps.push('Subtract the fractions: ' + fr(m.b, d) + ' − ' + fr(m.e, d) + ' = ' + fr(m.b - m.e, d) + '.', 'Subtract the wholes: ' + m.a + ' − ' + m.c + ' = ' + (m.a - m.c) + '.', 'Put the parts together.');
    steps.push('Answer: ' + good + '.');
    return make(text, good, wrong, A + ' − ' + B + ' = ' + good.replace(/ (feet|gallons|miles)$/, '') + '.', steps);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. Fraction × whole number  (MA.4.FR.2.4, AR.1.3)
  // ═══════════════════════════════════════════════════════════════════════════
  function unitFraction() {   // a/b with a >= 2 so the repeated addition is interesting
    var b = pick([3, 4, 5, 6, 8, 10]); return [rnd(1, b - 1), b];
  }
  function qWholeTimesFraction() {
    var f = unitFraction(), a = f[0], b = f[1], n = rnd(2, 6), num = n * a;
    var wrong = [fracMixed(num, b * n), fracMixed(n + a, b), fracMixed(a, b * n), fracMixed(num + 1, b), fracMixed(Math.max(1, num - 1), b)];
    wrong = wrong.filter(function (x) { return x !== fracMixed(num, b); });
    return make('What is ' + n + ' × ' + fr(a, b) + '?', fracMixed(num, b), wrong,
      n + ' × ' + fr(a, b) + ' = ' + fr(num, b) + (num >= b ? ' = ' + fracMixed(num, b) : '') + '.',
      [n + ' × ' + fr(a, b) + ' means ' + n + ' groups of ' + fr(a, b) + '.', 'Multiply the numerator by the whole number and keep the denominator: ' + n + ' × ' + a + ' = ' + num + '.', fr(num, b) + (num >= b ? ' = ' + fracMixed(num, b) : '') + '.']);
  }
  function qRepeatedAddition() {
    var f = unitFraction(), a = f[0], b = f[1], n = rnd(3, 6);
    var mk = function (count, num) { return Array(count).fill(fr(num, b)).join(' + '); };
    return make('Which repeated addition equals ' + n + ' × ' + fr(a, b) + '?', mk(n, a), [mk(n - 1, a), mk(n + 1, a), mk(n + 2, a), mk(n, a + 1)].filter(function (x) { return x !== mk(n, a); }),
      n + ' × ' + fr(a, b) + ' means adding ' + fr(a, b) + ' a total of ' + n + ' times.',
      ['A multiplication by a whole number means repeated addition.', n + ' × ' + fr(a, b) + ' means ' + n + ' copies of ' + fr(a, b) + '.', mk(n, a) + ' has ' + n + ' copies.']);
  }
  function qUnitCopies() {
    var b = pick([3, 4, 5, 6, 8, 10]), a = rnd(2, b - 1);
    return make(fr(a, b) + ' is the same as how many copies of ' + fr(1, b) + '?', String(a), positive([b, a + b, a + 1, a - 1, b - a]).map(String),
      fr(a, b) + ' = ' + a + ' × ' + fr(1, b) + ', so it is ' + a + ' copies of ' + fr(1, b) + '.',
      [fr(1, b) + ' is a unit fraction: one ' + b + 'th.', 'The numerator ' + a + ' tells how many ' + b + 'ths there are.', fr(a, b) + ' = ' + a + ' × ' + fr(1, b) + ', so ' + a + ' copies.']);
  }
  function qFractionStory() {
    var f = unitFraction(), a = f[0], b = f[1], n = rnd(3, 8), num = n * a;
    var t = pick([['A recipe uses ' + fr(a, b) + ' cup of milk for one batch. How many cups of milk are needed for ' + n + ' batches?', 'cups'], ['Each lap around a track is ' + fr(a, b) + ' mile. Sam runs ' + n + ' laps. How many miles does he run?', 'miles'], ['A ribbon needs ' + fr(a, b) + ' yard of string. How many yards are needed for ' + n + ' ribbons?', 'yards']]);
    var good = fracMixed(num, b) + ' ' + t[1];
    var wrong = [fracMixed(num, b * n), fracMixed(num + 1, b), fracMixed(a, b * n), fracMixed(n + a, b)].filter(function (x) { return x !== fracMixed(num, b); }).map(function (x) { return x + ' ' + t[1]; });
    return make(t[0], good, wrong, n + ' × ' + fr(a, b) + ' = ' + fr(num, b) + ' = ' + good + '.',
      ['Each one uses ' + fr(a, b) + ', and there are ' + n + ' of them, so multiply: ' + n + ' × ' + fr(a, b) + '.', n + ' × ' + a + ' = ' + num + ', so the answer is ' + fr(num, b) + '.', fr(num, b) + (num >= b ? ' = ' + fracMixed(num, b) : '') + ' ' + t[1] + '.']);
  }
  function qFractionOfSet() {
    var b = pick([3, 4, 5, 6, 8, 10]), a = rnd(1, b - 1), unit = rnd(2, 9), N = b * unit, ans = a * unit;
    var ctx = pick(['marbles', 'stickers', 'players', 'books']);
    return make('What is ' + fr(a, b) + ' of ' + N + '?', String(ans), positive([unit, a * N, N - a, ans + unit, ans + 1]).map(String).filter(function (x) { return x !== String(ans); }),
      'Divide ' + N + ' into ' + b + ' equal groups of ' + unit + ', then take ' + a + ' of them: ' + a + ' × ' + unit + ' = ' + ans + '.',
      ['The denominator ' + b + ' tells you to split ' + N + ' into ' + b + ' equal groups: ' + N + ' ÷ ' + b + ' = ' + unit + '.', 'The numerator ' + a + ' tells you to take ' + a + ' groups: ' + a + ' × ' + unit + ' = ' + ans + '.', fr(a, b) + ' of ' + N + ' is ' + ans + '.']);
  }
  function qEqualsProduct() {
    var f = unitFraction(), a = f[0], b = f[1], n = rnd(2, 6), num = n * a;
    return make('Which is the same as ' + n + ' × ' + fr(a, b) + '?', fr(num, b), [fr(num, b * n), fr(n + a, b), fr(a, b * n), fr(num + 1, b)].filter(function (x) { return x !== fr(num, b); }),
      n + ' × ' + fr(a, b) + ' = ' + fr(n * a, b) + '.',
      ['Multiply the whole number by the numerator: ' + n + ' × ' + a + ' = ' + num + '.', 'Keep the denominator the same: ' + b + '.', 'Answer: ' + fr(num, b) + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 11. Fractions & decimals (tenths and hundredths)  (MA.4.FR.1.1, 1.2, 2.3)
  // ═══════════════════════════════════════════════════════════════════════════
  function dec1(n) { return (n / 10).toFixed(1); }
  function dec2(n) { return (n / 100).toFixed(2); }
  function qTenthsToHundredths() {
    var a = rnd(1, 9);
    return make('Write ' + fr(a, 10) + ' as an equivalent fraction with a denominator of 100.', fr(a * 10, 100), [fr(a, 100), fr(a * 100, 100), fr(a + 10, 100), fr(a * 10, 10)],
      fr(a, 10) + ' × ' + fr(10, 10) + ' = ' + fr(a * 10, 100) + '.',
      ['To change tenths to hundredths, multiply the top and bottom by 10.', a + ' × 10 = ' + (a * 10) + ' and 10 × 10 = 100.', fr(a, 10) + ' = ' + fr(a * 10, 100) + '.']);
  }
  function qFractionToDecimal(tenths) {
    var n = tenths ? rnd(1, 9) : rnd(1, 99); if (!tenths && n % 10 === 0) n += 1;
    var d = tenths ? 10 : 100, good = tenths ? dec1(n) : dec2(n);
    var wrong = tenths ? [dec2(n), String(n), dec1(n + 1), dec1(Math.max(1, n - 1))] : [dec1(n), (n / 1000).toFixed(3), dec2(Number(String(n).split('').reverse().join(''))), dec2(n + 1)];
    return make('Write ' + fr(n, d) + ' as a decimal.', good, wrong,
      fr(n, d) + ' = ' + good + '.',
      [tenths ? 'The denominator 10 means tenths: one digit after the decimal point.' : 'The denominator 100 means hundredths: two digits after the decimal point.', n + ' ' + (tenths ? 'tenths' : 'hundredths') + ' is written ' + good + '.', fr(n, d) + ' = ' + good + '.']);
  }
  function qDecimalToFraction(tenths) {
    var n = tenths ? rnd(1, 9) : rnd(1, 99); if (!tenths && n % 10 === 0) n += 3;
    var good = tenths ? fr(n, 10) : fr(n, 100), text = tenths ? dec1(n) : dec2(n);
    var wrong = tenths ? [fr(n, 100), fr(1, n), fr(n, 1), fr(n + 1, 10)] : [fr(n, 10), fr(100, n), fr(n, 1000), fr(n + 1, 100)];
    return make('Write ' + text + ' as a fraction.', good, wrong, text + ' = ' + good + '.',
      [tenths ? 'One digit after the decimal point means tenths.' : 'Two digits after the decimal point mean hundredths.', text + ' is ' + n + ' ' + (tenths ? 'tenths' : 'hundredths') + '.', 'As a fraction: ' + good + '.']);
  }
  function qMixedDecimal(toDecimal) {
    var w = rnd(1, 9), hundredths = Math.random() < 0.5, n = hundredths ? rnd(11, 98) : rnd(1, 8);
    if (n % 10 === 0) n += 1;
    var den = hundredths ? 100 : 10, nStr = hundredths ? String(n) : String(n);
    var dtxt = w + '.' + nStr, mtxt = w + ' ' + fr(n, den);
    if (toDecimal) {
      var rev = hundredths ? String(n).split('').reverse().join('') : String(n + 1);
      var wr = hundredths ? [w + '.' + rev, n + '.' + w, w + '.' + String(n + 1), w + '.0' + String(n)] : [w + '.0' + n, n + '.' + w, w + '.' + (n + 1), String(w + n)];
      return make('Write ' + mtxt + ' as a decimal.', dtxt, wr, mtxt + ' = ' + dtxt + '.',
        ['The whole number ' + w + ' goes before the decimal point.', 'The fraction part ' + fr(n, den) + ' goes after it, using ' + (hundredths ? 'two places (hundredths)' : 'one place (tenths)') + '.', mtxt + ' = ' + dtxt + '.']);
    }
    var wm = [w + ' ' + fr(n, hundredths ? 10 : 100), n + ' ' + fr(w, den), (w + 1) + ' ' + fr(n, den), w + ' ' + fr(n + 1, den)];
    return make('Which mixed number is equal to ' + dtxt + '?', mtxt, wm, dtxt + ' = ' + mtxt + '.',
      ['The digit before the decimal point is the whole number: ' + w + '.', 'The digits after it are ' + n + ' ' + (hundredths ? 'hundredths' : 'tenths') + '.', dtxt + ' = ' + mtxt + '.']);
  }
  function qAddTenthsHundredths(story) {
    var a = rnd(1, 9), b = rnd(1, 99), sum = a * 10 + b;
    var text = 'What is ' + fr(a, 10) + ' + ' + fr(b, 100) + '?';
    if (story) { var t = pick([['Leo walked ' + fr(a, 10) + ' mile before lunch and ' + fr(b, 100) + ' mile after lunch. How far did he walk in all?', 'mile'], ['A bottle holds ' + fr(a, 10) + ' liter of juice. Mia adds ' + fr(b, 100) + ' liter. How much juice is in the bottle now?', 'liter']]); text = t[0]; }
    var wrong = [fr(a + b, 110), fr(a + b, 100), fr(a + b, 10), fr(sum, 10), fr(sum + 10, 100)].filter(function (x) { return x !== fr(sum, 100); });
    return make(text, fr(sum, 100), wrong, fr(a, 10) + ' + ' + fr(b, 100) + ' = ' + fr(a * 10, 100) + ' + ' + fr(b, 100) + ' = ' + fr(sum, 100) + '.',
      ['Change tenths to hundredths so the denominators match: ' + fr(a, 10) + ' = ' + fr(a * 10, 100) + '.', 'Add the numerators: ' + (a * 10) + ' + ' + b + ' = ' + sum + '.', 'Answer: ' + fr(sum, 100) + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 12. Comparing decimals  (MA.4.NSO.1.5, 2.6)
  // ═══════════════════════════════════════════════════════════════════════════
  function dshow(v) { return v % 10 === 0 ? (v / 100).toFixed(1) : (v / 100).toFixed(2); }   // v is in hundredths
  function d2(v) { return (v / 100).toFixed(2); }
  function money(v) { return '$' + (v / 100).toFixed(2); }
  function closeDecimals(count) {
    for (;;) {
      var b = rnd(120, 850), seen = {}, out = [];
      for (var i = 0; i < 40 && out.length < count; i++) { var v = b + rnd(-30, 30); if (!seen[v] && v > 0) { seen[v] = 1; out.push(v); } }
      if (out.length === count && out.some(function (v) { return v % 10 === 0; })) return out;
    }
  }
  function qDecGreatest(wantGreatest) {
    var vs = closeDecimals(4), ans = wantGreatest ? Math.max.apply(null, vs) : Math.min.apply(null, vs);
    return make('Which decimal is the ' + (wantGreatest ? 'greatest' : 'least') + '?', dshow(ans), vs.map(dshow),
      'Compare the tenths first, then the hundredths. The ' + (wantGreatest ? 'greatest' : 'least') + ' is ' + dshow(ans) + '.',
      ['Line up the decimal points and write a 0 on the end of short decimals: ' + vs.map(d2).join(', ') + '.', 'Compare the digits from the left: ones, then tenths, then hundredths.', 'The ' + (wantGreatest ? 'greatest' : 'least') + ' decimal is ' + dshow(ans) + '.']);
  }
  function qDecOrder() {
    var vs = closeDecimals(3).sort(function (a, b) { return a - b; });
    var good = vs.map(dshow).join(', ');
    var perms = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(function (p) { return p.map(function (i) { return dshow(vs[i]); }).join(', '); });
    return make('Which list shows the decimals in order from least to greatest?', good, perms,
      'Compare tenths, then hundredths: ' + good + '.',
      ['Write each decimal with two places so they line up: ' + vs.map(d2).join(', ') + '.', 'Compare the tenths digits, then the hundredths digits.', 'Least to greatest: ' + good + '.']);
  }
  function qDecBetween() {
    var w = rnd(0, 4) * 100, t = rnd(2, 8), X = w + t * 10, Y = X + 10, inside = X + rnd(1, 9);
    return make('Which decimal is between ' + dshow(X) + ' and ' + dshow(Y) + '?', d2(inside),
      [d2(X - rnd(1, 9)), d2(Y + rnd(1, 9)), d2(X), d2(Y + 10), d2(X - 10)],
      d2(inside) + ' is more than ' + d2(X) + ' and less than ' + d2(Y) + '.',
      ['Write ' + dshow(X) + ' as ' + d2(X) + ' and ' + dshow(Y) + ' as ' + d2(Y) + '.', 'Look for a decimal bigger than ' + d2(X) + ' but smaller than ' + d2(Y) + '.', d2(inside) + ' fits.']);
  }
  function qTenthHundredth(unit) {
    var more = Math.random() < 0.5, v = rnd(unit === 10 ? 120 : 110, 990); if (v % 10 === 0) v += 3;
    var u = unit, ans = more ? v + u : v - u, other = unit === 10 ? 1 : 10;
    return make('What is ' + (unit === 10 ? 'one-tenth' : 'one-hundredth') + ' ' + (more ? 'more' : 'less') + ' than ' + d2(v) + '?', d2(ans),
      positive([v + (more ? other : -other), v + (more ? -u : u), v + (more ? u * 10 : -u * 10), v + (more ? other * 10 : -other * 10), v + (more ? -other : other)]).map(d2).filter(function (x) { return x !== d2(ans); }),
      d2(v) + (more ? ' + ' : ' − ') + (unit === 10 ? '0.10' : '0.01') + ' = ' + d2(ans) + '.',
      [(unit === 10 ? 'One-tenth is 0.10.' : 'One-hundredth is 0.01.') + ' ' + (more ? 'More means add.' : 'Less means subtract.'), 'Change the ' + (unit === 10 ? 'tenths' : 'hundredths') + ' digit in ' + d2(v) + ' by 1' + (more ? ' up' : ' down') + (unit === 10 ? '.' : ' (regroup if needed).'), 'Answer: ' + d2(ans) + '.']);
  }
  function qDecEqual() {
    var w = rnd(0, 4), t = rnd(1, 9), text = w + '.' + t;
    var good = w + '.' + t + '0';
    return make('Which decimal is equal to ' + text + '?', good, [w + '.0' + t, String(w * 10 + t) + '.0', t + '.' + w, w + '.' + t + t],
      'Adding a zero at the end of a decimal does not change its value: ' + text + ' = ' + good + '.',
      [text + ' means ' + w + ' and ' + t + ' tenths.', t + ' tenths is the same as ' + (t * 10) + ' hundredths.', text + ' = ' + good + '.']);
  }
  function qDecComparison() {
    var A = closeDecimals(2), hi = Math.max(A[0], A[1]), lo = Math.min(A[0], A[1]);
    var B = closeDecimals(2), bHi = Math.max(B[0], B[1]), bLo = Math.min(B[0], B[1]);
    var good = dshow(hi) + ' > ' + dshow(lo);
    var C = closeDecimals(2), cHi = Math.max(C[0], C[1]), cLo = Math.min(C[0], C[1]);
    return make('Which comparison is true?', good, [dshow(lo) + ' > ' + dshow(hi), dshow(bLo) + ' > ' + dshow(bHi), dshow(cLo) + ' > ' + dshow(cHi)],
      dshow(hi) + ' is greater than ' + dshow(lo) + ', so ' + good + '.',
      ['Write both decimals with two places: ' + d2(hi) + ' and ' + d2(lo) + '.', 'Compare tenths first, then hundredths.', 'True: ' + good + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 13. Adding & subtracting decimals and money  (MA.4.NSO.2.7, M.2.2)
  // ═══════════════════════════════════════════════════════════════════════════
  function decOperand(places) {
    if (places === 1) return rnd(11, 99) * 10;
    var v; do { v = rnd(110, 990); } while (v % 10 === 0); return v;
  }
  function qDecAddSub(add, p1, p2) {
    var a = decOperand(p1), b = decOperand(p2);
    if (!add && a <= b) { var t = a; a = b; b = t; if (a === b) a += 100; }
    var places = Math.max(p1, p2), show = function (x) { return places === 1 ? (x / 100).toFixed(1) : d2(x); };
    var showOp = function (x) { return x % 10 === 0 && (x === a ? p1 : p2) === 1 ? (x / 100).toFixed(1) : d2(x); };
    var v = add ? a + b : a - b;
    var wrong = places === 1 ? positive([v + 10, v - 10, v + 100, v - 100, v + 20]) : positive([v + 10, v - 10, v + 1, v - 1, v + 100, v - 100]);
    var sa = showOp(a), sb = showOp(b);
    return make('What is ' + sa + (add ? ' + ' : ' − ') + sb + '?', show(v), wrong.map(show),
      sa + (add ? ' + ' : ' − ') + sb + ' = ' + show(v) + '.',
      ['Line up the decimal points. Add a zero to the end of a short decimal so both numbers have the same number of places.', (add ? 'Add' : 'Subtract') + ' the hundredths, then the tenths, then the ones' + (add ? ', regrouping when needed.' : ', borrowing when needed.'), 'Answer: ' + show(v) + '.']);
  }
  var NAMES = ['Leo', 'Maya', 'Jada', 'Omar', 'Ava', 'Marcus'];
  function cents() { var v; do { v = rnd(150, 1450); } while (v % 5 === 0 && v % 10 === 0 && Math.random() < 0.7); return v; }
  function qMoneyLeft() {
    var nm = pick(NAMES), A = rnd(1500, 4000) + rnd(1, 99), B = rnd(300, A - 200) + rnd(0, 0);
    if (B % 100 === 0) B += 17;
    var v = A - B;
    return make(nm + ' has ' + money(A) + '. ' + nm + ' spends ' + money(B) + ' on lunch. How much money does ' + nm + ' have left?', money(v), positive([v + 100, v - 100, v + 10, v - 10, A + B]).map(money),
      money(A) + ' − ' + money(B) + ' = ' + money(v) + '.',
      ['Spending means subtract: ' + money(A) + ' − ' + money(B) + '.', 'Line up the decimal points and subtract cents, then dollars.', 'Left over: ' + money(v) + '.']);
  }
  function qMoneyTotal() {
    var nm = pick(NAMES), items = pick([['a book', 'a bookmark'], ['a sandwich', 'a juice'], ['a toy car', 'a puzzle']]), A = cents() + 3, B = cents() + 7, v = A + B;
    return make(nm + ' buys ' + items[0] + ' for ' + money(A) + ' and ' + items[1] + ' for ' + money(B) + '. What is the total cost?', money(v), positive([v + 100, v - 100, v + 10, v - 10, v + 1]).map(money),
      money(A) + ' + ' + money(B) + ' = ' + money(v) + '.',
      ['Add the two prices: ' + money(A) + ' + ' + money(B) + '.', 'Line up the decimal points. Add cents, then dollars.', 'Total: ' + money(v) + '.']);
  }
  function qMoneyChange() {
    var nm = pick(NAMES), bill = pick([2000, 2000, 1000, 5000]), A = rnd(bill / 4, bill - 300); if (A % 100 === 0) A += 49;
    var v = bill - A;
    return make(nm + ' pays for a ' + money(A) + ' toy with a ' + money(bill).replace('.00', '') + ' bill. How much change should ' + nm + ' get back?', money(v), positive([v + 100, v - 100, v + 10, v - 10, bill + A]).map(money),
      money(bill) + ' − ' + money(A) + ' = ' + money(v) + '.',
      ['Change = the money you pay minus the price: ' + money(bill) + ' − ' + money(A) + '.', 'Subtract, borrowing across the decimal point when you need to.', 'Change: ' + money(v) + '.']);
  }
  function qMoneyTwoStep() {
    var nm = pick(NAMES), A = rnd(250, 900) + 9, B = rnd(250, 900) + 24, total = A + B, bill = total < 2000 ? 2000 : 5000, v = bill - total;
    return make('A notebook costs ' + money(A) + ' and a pencil case costs ' + money(B) + '. ' + nm + ' pays with a ' + money(bill).replace('.00', '') + ' bill. How much change does ' + nm + ' get?', money(v),
      positive([v + 100, v - 100, v + 10, v - 10, bill - A, bill - B]).map(money).filter(function (x) { return x !== money(v); }),
      'Total cost: ' + money(A) + ' + ' + money(B) + ' = ' + money(total) + '. Change: ' + money(bill) + ' − ' + money(total) + ' = ' + money(v) + '.',
      ['Step 1: find the total cost. ' + money(A) + ' + ' + money(B) + ' = ' + money(total) + '.', 'Step 2: subtract from the bill. ' + money(bill) + ' − ' + money(total) + ' = ' + money(v) + '.', 'Change: ' + money(v) + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 14. Measurement tools & conversions  (MA.4.M.1.1, 1.2)
  // ═══════════════════════════════════════════════════════════════════════════
  var CONVERSIONS = [
    { f: 'feet', t: 'inches', m: 12, lo: 2, hi: 12 }, { f: 'yards', t: 'feet', m: 3, lo: 3, hi: 20 },
    { f: 'pounds', t: 'ounces', m: 16, lo: 2, hi: 12 }, { f: 'gallons', t: 'quarts', m: 4, lo: 2, hi: 15 },
    { f: 'quarts', t: 'pints', m: 2, lo: 3, hi: 20 }, { f: 'pints', t: 'cups', m: 2, lo: 3, hi: 20 },
    { f: 'kilometers', t: 'meters', m: 1000, lo: 2, hi: 12 }, { f: 'meters', t: 'centimeters', m: 100, lo: 2, hi: 15 },
    { f: 'centimeters', t: 'millimeters', m: 10, lo: 3, hi: 40 }, { f: 'kilograms', t: 'grams', m: 1000, lo: 2, hi: 12 },
    { f: 'liters', t: 'milliliters', m: 1000, lo: 2, hi: 12 }, { f: 'minutes', t: 'seconds', m: 60, lo: 2, hi: 15 },
    { f: 'hours', t: 'minutes', m: 60, lo: 2, hi: 12 }, { f: 'days', t: 'hours', m: 24, lo: 2, hi: 9 }
  ];
  function qConvert(conv) {
    var n = rnd(conv.lo, conv.hi), ans = n * conv.m;
    var wrong = positive([n + conv.m, ans + conv.m, ans - conv.m, ans * 10, Math.floor(ans / 10), n * 12, n * 10, n * 100]).filter(function (x) { return x !== ans; });
    var text = pick(['How many ' + conv.t + ' are in ' + n + ' ' + conv.f + '?', 'Convert ' + n + ' ' + conv.f + ' to ' + conv.t + '.']);
    return make(text, fmt(ans) + ' ' + conv.t, wrong.map(function (x) { return fmt(x) + ' ' + conv.t; }),
      '1 ' + conv.f.replace(/s$/, '') + ' = ' + conv.m + ' ' + conv.t + ', so ' + n + ' × ' + conv.m + ' = ' + fmt(ans) + ' ' + conv.t + '.',
      ['Know the unit fact: 1 ' + conv.f.replace(/s$/, '') + ' = ' + conv.m + ' ' + conv.t + '.', 'You are changing a bigger unit to a smaller unit, so multiply: ' + n + ' × ' + conv.m + '.', n + ' × ' + conv.m + ' = ' + fmt(ans) + ' ' + conv.t + '.']);
  }
  function qMixedUnits() {
    var a = rnd(2, 9), b = rnd(1, 11), ans = a * 12 + b, nm = pick(['A rope', 'A board', 'A ribbon', 'A banner']);
    return make(nm + ' is ' + a + ' feet ' + b + ' inches long. How many inches long is it in all?', ans + ' inches', positive([a + b, a * 12, a * 12 - b, ans + 12, a * 10 + b]).map(function (x) { return x + ' inches'; }).filter(function (x) { return x !== ans + ' inches'; }),
      a + ' feet = ' + a + ' × 12 = ' + (a * 12) + ' inches. ' + (a * 12) + ' + ' + b + ' = ' + ans + ' inches.',
      ['Change the feet to inches: ' + a + ' × 12 = ' + (a * 12) + '.', 'Add the extra inches: ' + (a * 12) + ' + ' + b + ' = ' + ans + '.', 'The length is ' + ans + ' inches.']);
  }
  var TOOLS = [
    ['measure the length of a pencil', 'a ruler'], ['find how much juice is in a pitcher', 'a measuring cup'], ['find the weight of a bag of apples', 'a scale'],
    ['find the size of an angle', 'a protractor'], ['time how long a race takes', 'a stopwatch'], ['find the temperature of a cup of water', 'a thermometer']
  ];
  function qTool() {
    var t = pick(TOOLS), others = shuffle(TOOLS.filter(function (x) { return x[1] !== t[1]; })).slice(0, 3).map(function (x) { return x[1]; });
    return make('Which tool is best to ' + t[0] + '?', t[1], others, t[1].replace(/^a /, '').replace(/^./, function (c) { return c.toUpperCase(); }) + ' is the tool made to ' + t[0] + '.',
      ['Decide what is being measured: ' + t[0].replace(/^(measure|find|time) /, '') + '.', 'Match it to the tool made for that kind of measurement.', 'The best tool is ' + t[1] + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 15. Measuring & finding angles  (MA.4.GR.1.1, 1.2, 1.3)
  // ═══════════════════════════════════════════════════════════════════════════
  function qAngleComplement() {
    var a = rnd(10, 80), ans = 90 - a;
    return make('A right angle is split into two smaller angles. One of the angles measures ' + a + '°. What is the measure of the other angle?', ans + '°', positive([180 - a, a, 90 + a, ans + 10, ans - 10]).map(function (x) { return x + '°'; }).filter(function (x) { return x !== ans + '°'; }),
      'A right angle is 90°. 90 − ' + a + ' = ' + ans + ', so the other angle is ' + ans + '°.',
      ['A right angle measures 90°, and the two parts must add to 90°.', 'Write an equation: ' + a + ' + x = 90.', 'x = 90 − ' + a + ' = ' + ans + '°.']);
  }
  function qAngleSupplement() {
    var a = rnd(20, 160), ans = 180 - a;
    if (a === 90) a = 70;
    ans = 180 - a;
    return make('Two angles together form a straight line. One angle measures ' + a + '°. What is the measure of the other angle?', ans + '°', positive([90 - a, a, 360 - a, ans + 10, ans - 10, 90 + a]).map(function (x) { return x + '°'; }).filter(function (x) { return x !== ans + '°'; }),
      'A straight line is 180°. 180 − ' + a + ' = ' + ans + ', so the other angle is ' + ans + '°.',
      ['A straight angle measures 180°, and the two parts must add to 180°.', 'Write an equation: ' + a + ' + x = 180.', 'x = 180 − ' + a + ' = ' + ans + '°.']);
  }
  function qAngleSum() {
    var a = rnd(15, 85), b = rnd(15, 85), ans = a + b;
    return make('Angle ABC is made of two smaller angles that measure ' + a + '° and ' + b + '°. What is the measure of angle ABC?', ans + '°', positive([Math.abs(a - b), ans + 10, ans - 10, 180 - ans, 90]).map(function (x) { return x + '°'; }).filter(function (x) { return x !== ans + '°'; }),
      'Angle measures add: ' + a + ' + ' + b + ' = ' + ans + ', so angle ABC is ' + ans + '°.',
      ['When an angle is made of smaller angles, add their measures.', a + ' + ' + b + ' = ' + ans + '.', 'Angle ABC measures ' + ans + '°.']);
  }
  function qAngleEquation() {
    var straight = Math.random() < 0.5, total = straight ? 180 : 90, a = straight ? rnd(30, 150) : rnd(15, 75);
    if (straight && a === 90) a = 60;
    var good = a + ' + x = ' + total;
    return make('A ' + (straight ? 'straight line' : 'right angle') + ' is split into a ' + a + '° angle and an unknown angle, x. Which equation can be used to find x?', good,
      [a + ' − x = ' + total, 'x − ' + a + ' = ' + total, a + ' + ' + total + ' = x'],
      'The two angles must add to ' + total + '°: ' + good + '.',
      ['A ' + (straight ? 'straight line' : 'right angle') + ' measures ' + total + '°.', 'The parts ' + a + '° and x° add to ' + total + '°.', 'Equation: ' + good + '.']);
  }
  var ANGLE_TYPES = ['acute', 'right', 'obtuse', 'straight', 'reflex'];
  function qAngleClassify() {
    var type = pick(ANGLE_TYPES), a;
    if (type === 'acute') a = rnd(10, 85); else if (type === 'right') a = 90; else if (type === 'obtuse') a = rnd(95, 175); else if (type === 'straight') a = 180; else a = rnd(185, 350);
    var others = shuffle(ANGLE_TYPES.filter(function (t) { return t !== type; })).slice(0, 3);
    return make('An angle measures ' + a + '°. What type of angle is it?', type, others,
      'A ' + a + '° angle is ' + type + '.',
      ['Acute is less than 90°, right is exactly 90°, obtuse is between 90° and 180°, straight is exactly 180°, and reflex is more than 180°.', 'Compare ' + a + '° to 90° and 180°.', a + '° is ' + type + '.']);
  }
  var ANGLE_SCENES = [['about half of a right angle', 45], ['the same as the corner of a book', 90], ['almost a straight line, but a little bit smaller', 170], ['a very narrow slice, like a thin wedge of pie', 10], ['wider than a right angle, like a door opened partway back', 120]];
  function qAngleEstimate() {
    var s = pick(ANGLE_SCENES), others = shuffle(ANGLE_SCENES.filter(function (x) { return x[1] !== s[1]; })).slice(0, 3).map(function (x) { return x[1] + '°'; });
    return make('Which is the best estimate for an angle that looks ' + s[0] + '?', s[1] + '°', others,
      'A right angle is 90° and a straight line is 180°. An angle that is ' + s[0] + ' is about ' + s[1] + '°.',
      ['Use benchmark angles: a right angle is 90° and a straight line is 180°.', 'The angle looks ' + s[0] + '.', 'The best estimate is ' + s[1] + '°.']);
  }
  function qProtractorScale() {
    var a = rnd(20, 80);
    return make('A protractor has two scales. One ray of an angle crosses ' + a + '° on one scale and ' + (180 - a) + '° on the other scale. The angle is smaller than a right angle. What is its measure?', a + '°', [(180 - a) + '°', '90°', (a + 10) + '°', (a - 10) + '°'],
      'Smaller than a right angle means less than 90°, so the angle is ' + a + '°.',
      ['The two readings are ' + a + '° and ' + (180 - a) + '°. Only one can be right.', 'An angle smaller than a right angle must be less than 90°.', 'Since ' + a + ' < 90, the angle measures ' + a + '°.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 16. Rectangles: area & perimeter puzzles  (MA.4.GR.2.1, 2.2)
  // ═══════════════════════════════════════════════════════════════════════════
  var UNITS = [['feet', 'square feet'], ['meters', 'square meters'], ['inches', 'square inches'], ['yards', 'square yards'], ['centimeters', 'square centimeters']];
  var RECT_CTX = [['A rectangular garden', [0, 1, 3]], ['A rectangular playground', [0, 1, 3]], ['A rectangular pool', [0, 1]], ['A rectangular poster', [2, 4]], ['A rectangular rug', [0, 1]], ['A rectangular notebook cover', [2, 4]]];
  function rectCtx() { var c = pick(RECT_CTX); return { place: c[0], u: UNITS[pick(c[1])] }; }
  function qRectArea() {
    var L = rnd(6, 25), W = rnd(3, L - 1), c = rectCtx(), u = c.u;
    return make(c.place + ' is ' + L + ' ' + u[0] + ' long and ' + W + ' ' + u[0] + ' wide. What is its area?', (L * W) + ' ' + u[1], [(2 * (L + W)) + ' ' + u[1], (L + W) + ' ' + u[1], (L * W + L) + ' ' + u[1], (L * W - W) + ' ' + u[1]],
      'Area = length × width = ' + L + ' × ' + W + ' = ' + (L * W) + ' ' + u[1] + '.',
      ['Area is the number of square units that cover the rectangle.', 'Multiply length × width: ' + L + ' × ' + W + '.', L + ' × ' + W + ' = ' + (L * W) + ' ' + u[1] + '.']);
  }
  function qRectPerimeter() {
    var L = rnd(6, 25), W = rnd(3, L - 1), c = rectCtx(), u = c.u, P = 2 * (L + W);
    return make(c.place + ' is ' + L + ' ' + u[0] + ' long and ' + W + ' ' + u[0] + ' wide. What is its perimeter?', P + ' ' + u[0], [(L * W) + ' ' + u[0], (L + W) + ' ' + u[0], (2 * L + W) + ' ' + u[0], (P + 2) + ' ' + u[0]],
      'Perimeter = 2 × (length + width) = 2 × (' + L + ' + ' + W + ') = ' + P + ' ' + u[0] + '.',
      ['Perimeter is the distance around the outside.', 'Add length and width, then double it: ' + L + ' + ' + W + ' = ' + (L + W) + '; ' + (L + W) + ' × 2 = ' + P + '.', 'The perimeter is ' + P + ' ' + u[0] + '.']);
  }
  function qMissingWidthFromArea() {
    var W = rnd(3, 12), L = rnd(W + 1, 20), A = L * W, u = pick(UNITS);
    return make('A rectangle has an area of ' + A + ' ' + u[1] + ' and a length of ' + L + ' ' + u[0] + '. What is its width?', W + ' ' + u[0], positive([W + 2, W - 1, A - L, L - W, W + 1]).map(function (x) { return x + ' ' + u[0]; }).filter(function (x) { return x !== W + ' ' + u[0]; }),
      'Width = area ÷ length = ' + A + ' ÷ ' + L + ' = ' + W + ' ' + u[0] + '.',
      ['Area = length × width, so ' + L + ' × □ = ' + A + '.', 'Divide: ' + A + ' ÷ ' + L + ' = ' + W + '.', 'The width is ' + W + ' ' + u[0] + '.']);
  }
  function qMissingWidthFromPerimeter() {
    var W = rnd(3, 14), L = rnd(W + 1, 22), P = 2 * (L + W), u = pick(UNITS);
    return make('A rectangle has a perimeter of ' + P + ' ' + u[0] + ' and a length of ' + L + ' ' + u[0] + '. What is its width?', W + ' ' + u[0], positive([P - L, P / 2, W + 2, W - 1, P - 2 * L]).map(function (x) { return x + ' ' + u[0]; }).filter(function (x) { return x !== W + ' ' + u[0]; }),
      'Half the perimeter is ' + (P / 2) + '. Width = ' + (P / 2) + ' − ' + L + ' = ' + W + ' ' + u[0] + '.',
      ['The perimeter adds two lengths and two widths. Half of it is length + width: ' + P + ' ÷ 2 = ' + (P / 2) + '.', 'Subtract the length: ' + (P / 2) + ' − ' + L + ' = ' + W + '.', 'The width is ' + W + ' ' + u[0] + '.']);
  }
  function qSamePerimeterNewSide() {
    var a = rnd(4, 14), b = rnd(3, 12), half = a + b, c = rnd(2, half - 2); if (c === a || c === b) c = (c % (half - 3)) + 2;
    var u = pick(UNITS), w = half - c;
    return make('Rectangle A is ' + a + ' ' + u[0] + ' long and ' + b + ' ' + u[0] + ' wide. Rectangle B has the same perimeter as Rectangle A and a length of ' + c + ' ' + u[0] + '. What is the width of Rectangle B?', w + ' ' + u[0],
      positive([half + c, half, w + 2, w - 1, 2 * half - c]).map(function (x) { return x + ' ' + u[0]; }).filter(function (x) { return x !== w + ' ' + u[0]; }),
      'Length + width must equal ' + half + ' for both rectangles. ' + half + ' − ' + c + ' = ' + w + ' ' + u[0] + '.',
      ['Half of the perimeter is length + width: ' + a + ' + ' + b + ' = ' + half + '.', 'Rectangle B also has length + width = ' + half + '.', half + ' − ' + c + ' = ' + w + ' ' + u[0] + '.']);
  }
  function qSamePerimeterAreas() {
    var half = rnd(10, 20), a = rnd(2, Math.floor(half / 2) - 1), b = half - a, c = rnd(a + 1, Math.floor(half / 2)), d = half - c, u = pick(UNITS);
    var A = a * b, B = c * d, ans = A > B ? 'Rectangle A' : 'Rectangle B';
    if (A === B) throw new Error('equal areas');
    return make('Rectangle A is ' + b + ' ' + u[0] + ' by ' + a + ' ' + u[0] + '. Rectangle B is ' + d + ' ' + u[0] + ' by ' + c + ' ' + u[0] + '. Both rectangles have the same perimeter. Which rectangle has the greater area?', ans,
      [A > B ? 'Rectangle B' : 'Rectangle A', 'They have the same area', 'There is not enough information'],
      'Rectangle A has area ' + b + ' × ' + a + ' = ' + A + ' and Rectangle B has area ' + d + ' × ' + c + ' = ' + B + '. ' + ans + ' is greater.',
      ['Rectangles with the same perimeter can have different areas.', 'Rectangle A: ' + b + ' × ' + a + ' = ' + A + '. Rectangle B: ' + d + ' × ' + c + ' = ' + B + '.', ans + ' has the greater area.']);
  }
  function qSameAreaPerimeters() {
    var p = pick([24, 36, 48, 60, 72]), pairs = factorPairs(p).filter(function (x) { return x[0] <= x[1]; });
    if (pairs.length < 2) throw new Error('need two shapes');
    var sh = shuffle(pairs), x = sh[0], y = sh[1], u = pick(UNITS), Px = 2 * (x[0] + x[1]), Py = 2 * (y[0] + y[1]);
    if (Px === Py) throw new Error('same perimeter');
    var ans = Px > Py ? 'Rectangle A' : 'Rectangle B';
    return make('Rectangle A is ' + x[1] + ' ' + u[0] + ' by ' + x[0] + ' ' + u[0] + '. Rectangle B is ' + y[1] + ' ' + u[0] + ' by ' + y[0] + ' ' + u[0] + '. Both rectangles have the same area. Which rectangle has the greater perimeter?', ans,
      [Px > Py ? 'Rectangle B' : 'Rectangle A', 'They have the same perimeter', 'There is not enough information'],
      'Perimeter of A is 2 × (' + x[1] + ' + ' + x[0] + ') = ' + Px + ' and perimeter of B is 2 × (' + y[1] + ' + ' + y[0] + ') = ' + Py + '. ' + ans + ' is greater.',
      ['Both rectangles cover ' + p + ' square ' + u[0] + ', but their shapes are different.', 'Rectangle A: 2 × (' + x[1] + ' + ' + x[0] + ') = ' + Px + '. Rectangle B: 2 × (' + y[1] + ' + ' + y[0] + ') = ' + Py + '.', ans + ' has the greater perimeter.']);
  }
  function qAreaToPerimeter() {
    var W = rnd(3, 10), L = rnd(W + 1, 16), A = L * W, P = 2 * (L + W), u = pick(UNITS);
    return make('A rectangle has an area of ' + A + ' ' + u[1] + ' and a length of ' + L + ' ' + u[0] + '. What is its perimeter?', P + ' ' + u[0], positive([A + L, L + W, 2 * L + W, P + 4, P - 4, A]).map(function (x) { return x + ' ' + u[0]; }).filter(function (x) { return x !== P + ' ' + u[0]; }),
      'Width = ' + A + ' ÷ ' + L + ' = ' + W + '. Perimeter = 2 × (' + L + ' + ' + W + ') = ' + P + ' ' + u[0] + '.',
      ['First find the width: ' + A + ' ÷ ' + L + ' = ' + W + '.', 'Perimeter = 2 × (length + width) = 2 × (' + L + ' + ' + W + ').', 'The perimeter is ' + P + ' ' + u[0] + '.']);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 17. Data: mode, median, range, stem-and-leaf, line plots  (MA.4.DP.1.1, 1.2, 1.3)
  // ═══════════════════════════════════════════════════════════════════════════
  function sortNum(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  var DATA_CONTEXTS = [['Quiz scores', 'points'], ['Books read this month', 'books'], ['Laps swum', 'laps'], ['Plant heights', 'inches'], ['Minutes spent reading', 'minutes']];
  function dataWithMode() {
    for (;;) {
      var n = rnd(7, 9), lo = rnd(3, 20), m = lo + rnd(2, 6), arr = [m, m, m];
      while (arr.length < n) { var v = lo + rnd(0, 12); if (v !== m && arr.filter(function (x) { return x === v; }).length < 2) arr.push(v); }
      if (arr.filter(function (x) { return x === m; }).length === 3) return { arr: shuffle(arr), mode: m };
    }
  }
  function dataLine(c, arr) { return c[0] + ': ' + arr.join(', ') + '.'; }
  function qMode() {
    var d = dataWithMode(), c = pick(DATA_CONTEXTS), s = sortNum(d.arr);
    var others = uniq(d.arr.filter(function (x) { return x !== d.mode; }));
    return make(dataLine(c, d.arr) + ' What is the mode?', String(d.mode), shuffle(others).slice(0, 2).concat([String(s[s.length - 1] - s[0]), String(s[Math.floor(s.length / 2)] === d.mode ? s[0] : s[Math.floor(s.length / 2)])]).map(String),
      'The mode is the number that appears most often. ' + d.mode + ' appears 3 times.',
      ['The mode is the value that appears most often.', 'Sort the data or tally each value: ' + s.join(', ') + '.', d.mode + ' appears 3 times, more than any other number.']);
  }
  function qMedian(count) {
    for (;;) {
      var arr = []; while (arr.length < count) arr.push(rnd(4, 30));
      var s = sortNum(arr), med;
      if (count % 2) med = s[(count - 1) / 2]; else { var t = s[count / 2 - 1] + s[count / 2]; if (t % 2) continue; med = t / 2; }
      var c = pick(DATA_CONTEXTS), midUnsorted = arr[Math.floor(count / 2)];
      var wrong = [midUnsorted, s[0], s[count - 1], count % 2 ? s[(count - 1) / 2 + 1] : s[count / 2], count % 2 ? s[(count - 1) / 2 - 1] : s[count / 2 - 1], med + 1, med - 1];
      var steps = ['Put the numbers in order: ' + s.join(', ') + '.'];
      steps.push(count % 2 ? 'The middle number is in position ' + ((count + 1) / 2) + ': ' + med + '.' : 'Two numbers are in the middle: ' + s[count / 2 - 1] + ' and ' + s[count / 2] + '. Find the number halfway between them: (' + s[count / 2 - 1] + ' + ' + s[count / 2] + ') ÷ 2 = ' + med + '.');
      steps.push('The median is ' + med + '.');
      return make(dataLine(c, arr) + ' What is the median?', String(med), wrong.map(String), 'Order the data: ' + s.join(', ') + '. The median is ' + med + '.', steps);
    }
  }
  function qRange() {
    var n = rnd(6, 9), arr = [], c = pick(DATA_CONTEXTS);
    while (arr.length < n) arr.push(rnd(5, 45));
    var s = sortNum(arr), r = s[n - 1] - s[0];
    if (r < 5) throw new Error('range too small');
    return make(dataLine(c, arr) + ' What is the range?', String(r), positive([s[n - 1], s[0], s[n - 1] + s[0], r + 2, r - 2]).map(String).filter(function (x) { return x !== String(r); }),
      'Range = greatest − least = ' + s[n - 1] + ' − ' + s[0] + ' = ' + r + '.',
      ['The range is how far apart the greatest and least values are.', 'Greatest = ' + s[n - 1] + ' and least = ' + s[0] + '.', s[n - 1] + ' − ' + s[0] + ' = ' + r + '.']);
  }
  function stemLeafData() {
    var n = rnd(9, 12), arr = [];
    while (arr.length < n) arr.push(rnd(11, 49));
    arr = sortNum(arr);
    var rows = {};
    arr.forEach(function (v) { var st = Math.floor(v / 10); (rows[st] = rows[st] || []).push(v % 10); });
    var stems = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; });
    var plot = 'Stem | Leaves\n' + stems.map(function (st) { return ' ' + st + '   | ' + rows[st].join(' '); }).join('\n') + '\nKey: 2 | 3 means 23';
    return { arr: arr, plot: plot };
  }
  function qStemCount() {
    var d = stemLeafData(), cut = pick([20, 30, 25]), ge = pick([true, false]);
    var cnt = d.arr.filter(function (v) { return ge ? v >= cut : v < cut; }).length;
    if (cnt === 0 || cnt === d.arr.length) throw new Error('trivial');
    var tot = d.arr.length;
    return make('The stem-and-leaf plot shows the number of minutes students practiced.\n' + d.plot + '\nHow many students practiced ' + (ge ? cut + ' minutes or more' : 'less than ' + cut + ' minutes') + '?', String(cnt),
      positive([tot - cnt, cnt + 1, cnt - 1, cnt + 2, tot]).map(String).filter(function (x) { return x !== String(cnt); }),
      'Count the leaves that match: ' + cnt + ' students.',
      ['Read each row. The stem is the tens digit and the leaf is the ones digit.', 'List the values ' + (ge ? cut + ' or more' : 'less than ' + cut) + ' and count them.', 'There are ' + cnt + ' students.']);
  }
  function qStemRange() {
    var d = stemLeafData(), mx = d.arr[d.arr.length - 1], mn = d.arr[0], r = mx - mn;
    return make('The stem-and-leaf plot shows the number of minutes students practiced.\n' + d.plot + '\nWhat is the range of the data?', String(r),
      positive([mx, mn, r + 2, r - 2, r + 10, mx + mn]).map(String).filter(function (x) { return x !== String(r); }),
      'Greatest = ' + mx + ', least = ' + mn + '. Range = ' + mx + ' − ' + mn + ' = ' + r + '.',
      ['The greatest value is the last leaf in the last row: ' + mx + '. The least is the first leaf in the first row: ' + mn + '.', 'Range = greatest − least.', mx + ' − ' + mn + ' = ' + r + '.']);
  }
  var QUARTER_LABELS = ['1/4', '2/4', '3/4', '1'];
  function linePlotData() {
    for (;;) {
      var counts = QUARTER_LABELS.map(function () { return rnd(0, 4); });
      if (counts.filter(function (c) { return c > 0; }).length >= 3 && counts[0] + counts[1] + counts[2] + counts[3] >= 8) return counts;
    }
  }
  function linePlotText(counts, thing) {
    return 'A line plot shows the lengths of ' + thing + ' in inches.\n' + QUARTER_LABELS.map(function (l, i) { return l + ' inch: ' + (counts[i] ? Array(counts[i]).fill('X').join(' ') : '(none)'); }).join('\n');
  }
  function qLinePlotCount() {
    var counts = linePlotData(), thing = pick(['leaves', 'pencils', 'seashells']), idx = rnd(1, 2);   // longer than 2/4 or 3/4
    var cnt = 0; for (var i = idx + 1; i < 4; i++) cnt += counts[i];
    if (cnt === 0) throw new Error('none');
    var total = counts.reduce(function (a, b) { return a + b; }, 0);
    return make(linePlotText(counts, thing) + '\nHow many are longer than ' + QUARTER_LABELS[idx] + ' inch?', String(cnt), positive([total - cnt, cnt + 1, cnt - 1, cnt + counts[idx], total]).map(String).filter(function (x) { return x !== String(cnt); }),
      'Add the X marks to the right of ' + QUARTER_LABELS[idx] + ' inch: ' + cnt + '.',
      ['"Longer than ' + QUARTER_LABELS[idx] + ' inch" means only the marks to the right of ' + QUARTER_LABELS[idx] + '.', 'Count the X marks: ' + counts.slice(idx + 1).join(' + ') + ' = ' + cnt + '.', 'The answer is ' + cnt + '.']);
  }
  function qLinePlotDifference() {
    var counts = linePlotData(), thing = pick(['leaves', 'pencils', 'seashells']);
    var vals = [1, 2, 3, 4], present = vals.filter(function (v, i) { return counts[i] > 0; });
    var mx = present[present.length - 1], mn = present[0], diff = mx - mn;   // in quarters
    if (diff === 0) throw new Error('flat');
    var show = function (q) { return q % 4 === 0 ? String(q / 4) : q > 4 ? Math.floor(q / 4) + ' ' + (q % 4) + '/4' : q + '/4'; };
    var label = function (q) { return q === 4 ? '1' : q + '/4'; };
    return make(linePlotText(counts, thing) + '\nWhat is the difference in length between the longest and the shortest?', show(diff) + ' inch',
      positive([diff + 1, diff - 1, mx, mn, diff + 2]).map(function (q) { return show(q) + ' inch'; }).filter(function (x) { return x !== show(diff) + ' inch'; }),
      'Longest − shortest = ' + label(mx) + ' − ' + label(mn) + ' = ' + show(diff) + ' inch.',
      ['Find the longest (' + label(mx) + ' inch) and the shortest (' + label(mn) + ' inch).', 'Subtract the fractions: ' + label(mx) + ' − ' + label(mn) + '.', 'Difference: ' + show(diff) + ' inch.']);
  }


  // ═══════════════════════════════════════════════════════════════════════════
  // 18. Solving data problems: tables, line plots, stem-and-leaf  (MA.4.DP.1.1, 1.3)
  // ═══════════════════════════════════════════════════════════════════════════
  var SURVEYS = [
    ['Favorite fruit survey', ['Apples', 'Bananas', 'Grapes', 'Oranges', 'Berries'], 'students'],
    ['Pets owned by students in Room 12', ['Dogs', 'Cats', 'Fish', 'Birds', 'Rabbits'], 'students'],
    ['Favorite class trip', ['Zoo', 'Museum', 'Beach', 'Aquarium', 'Park'], 'students'],
    ['Favorite lunch', ['Pizza', 'Tacos', 'Pasta', 'Salad', 'Sandwich'], 'students']
  ];
  function surveyData() {
    var sv = pick(SURVEYS), names = shuffle(sv[1]).slice(0, 4), vals = [];
    while (vals.length < 4) { var v = rnd(4, 30); if (vals.indexOf(v) === -1) vals.push(v); }
    return { title: sv[0], names: names, vals: vals, unit: sv[2], text: sv[0] + ': ' + names.map(function (n, i) { return n + ' ' + vals[i]; }).join(', ') + '. ' };
  }
  function qSurveyTotal() {
    var d = surveyData(), tot = d.vals.reduce(function (a, b) { return a + b; }, 0);
    return make(d.text + 'How many ' + d.unit + ' were counted in all?', String(tot), positive([tot + 10, tot - 10, tot + 1, tot - 1, Math.max.apply(null, d.vals)]).map(String),
      'Add all the numbers: ' + d.vals.join(' + ') + ' = ' + tot + '.',
      ['Read every number in the table: ' + d.vals.join(', ') + '.', 'To find the total, add them: ' + d.vals.join(' + ') + '.', 'The total is ' + tot + '.']);
  }
  function qSurveyDifference(more) {
    var d = surveyData(), idx = shuffle([0, 1, 2, 3]), i = idx[0], j = idx[1];
    if ((d.vals[i] > d.vals[j]) !== more) { var t = i; i = j; j = t; }
    var diff = Math.abs(d.vals[i] - d.vals[j]);
    return make(d.text + 'How many ' + (more ? 'more' : 'fewer') + ' ' + d.unit + ' chose ' + d.names[i] + ' than ' + d.names[j] + '?', String(diff), positive([diff + 1, diff - 1, d.vals[i] + d.vals[j], diff + 2, d.vals[i]]).map(String),
      'Subtract: ' + Math.max(d.vals[i], d.vals[j]) + ' − ' + Math.min(d.vals[i], d.vals[j]) + ' = ' + diff + '.',
      ['Find the numbers for ' + d.names[i] + ' (' + d.vals[i] + ') and ' + d.names[j] + ' (' + d.vals[j] + ').', 'Compare them by subtracting the smaller from the larger.', Math.max(d.vals[i], d.vals[j]) + ' − ' + Math.min(d.vals[i], d.vals[j]) + ' = ' + diff + '.']);
  }
  function qSurveyPair() {
    for (var tries = 0; tries < 50; tries++) {
      var d = surveyData(), pairs = [];
      for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) pairs.push([i, j, d.vals[i] + d.vals[j]]);
      var target = pairs[rnd(0, pairs.length - 1)];
      if (pairs.filter(function (p) { return p[2] === target[2]; }).length !== 1) continue;
      var others = shuffle(pairs.filter(function (p) { return p !== target; })).slice(0, 3);
      return make(d.text + 'Which two choices together were chosen by exactly ' + target[2] + ' ' + d.unit + '?', d.names[target[0]] + ' and ' + d.names[target[1]], others.map(function (p) { return d.names[p[0]] + ' and ' + d.names[p[1]]; }),
        d.names[target[0]] + ' (' + d.vals[target[0]] + ') + ' + d.names[target[1]] + ' (' + d.vals[target[1]] + ') = ' + target[2] + '.',
        ['Try adding pairs from the table until you reach ' + target[2] + '.', d.vals[target[0]] + ' + ' + d.vals[target[1]] + ' = ' + target[2] + '.', 'The pair is ' + d.names[target[0]] + ' and ' + d.names[target[1]] + '.']);
    }
    throw new Error('no unique pair');
  }
  function qSurveyMost() {
    var d = surveyData(), mx = Math.max.apply(null, d.vals), i = d.vals.indexOf(mx);
    return make(d.text + 'Which choice did the most ' + d.unit + ' pick?', d.names[i], d.names.filter(function (n, k) { return k !== i; }),
      d.names[i] + ' has the greatest number: ' + mx + '.',
      ['Look for the greatest number in the table.', 'The numbers are ' + d.vals.join(', ') + '.', d.names[i] + ' has the greatest, ' + mx + '.']);
  }
  function qLinePlotTotal() {
    for (;;) {
      var counts = QUARTER_LABELS.map(function () { return rnd(0, 3); }), tot = counts[0] + 2 * counts[1] + 3 * counts[2] + 4 * counts[3];
      if (counts.filter(function (c) { return c > 0; }).length < 3 || tot <= 4 || tot % 4 === 0) continue;
      var thing = pick(['ribbon pieces', 'strings', 'twigs']);
      var show = function (q) { return (q % 4 === 0 ? String(q / 4) : q > 4 ? Math.floor(q / 4) + ' ' + (q % 4) + '/4' : q + '/4') + ' inches'; };
      return make(linePlotText(counts, thing) + '\nWhat is the total length of all the pieces?', show(tot), positive([tot + 1, tot - 1, tot + 4, counts.reduce(function (a, b) { return a + b; }, 0), tot + 2]).map(show),
        'Add each length once for every X: ' + counts.map(function (c, i) { return c ? c + ' × ' + QUARTER_LABELS[i].replace('1', '4/4') : ''; }).filter(Boolean).join(' + ') + ' = ' + tot + '/4 = ' + show(tot).replace(' inches', '') + ' inches.',
        ['Every X is one piece. Count how many pieces are at each length: ' + counts.join(', ') + '.', 'Add up the fourths: ' + counts[0] + ' × 1 + ' + counts[1] + ' × 2 + ' + counts[2] + ' × 3 + ' + counts[3] + ' × 4 = ' + tot + ' fourths.', tot + '/4 = ' + show(tot).replace(' inches', '') + ' inches.']);
    }
  }
  function qStemMedian() {
    for (;;) {
      var n = pick([9, 11]), arr = [];
      while (arr.length < n) arr.push(rnd(11, 49));
      arr = sortNum(arr);
      var rows = {};
      arr.forEach(function (v) { var st = Math.floor(v / 10); (rows[st] = rows[st] || []).push(v % 10); });
      var stems = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; });
      var plot = 'Stem | Leaves\n' + stems.map(function (st) { return ' ' + st + '   | ' + rows[st].join(' '); }).join('\n') + '\nKey: 2 | 3 means 23';
      var med = arr[(n - 1) / 2];
      var wrong = [arr[0], arr[n - 1], arr[(n - 1) / 2 + 1], arr[(n - 1) / 2 - 1], med + 1, med - 1];
      return make('The stem-and-leaf plot shows the heights of plants in centimeters.\n' + plot + '\nWhat is the median height?', String(med), wrong.map(String),
        'Put the ' + n + ' values in order. The middle one is number ' + ((n + 1) / 2) + ': ' + med + '.',
        ['Read the plot from the least to the greatest: ' + arr.join(', ') + '.', 'There are ' + n + ' values, so the median is the middle one: number ' + ((n + 1) / 2) + '.', 'The median is ' + med + '.']);
    }
  }
  function qTableRange() {
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], vals = [];
    while (vals.length < 5) vals.push(rnd(6, 40));
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), r = mx - mn;
    if (r < 5) throw new Error('flat');
    var text = 'Books sold by a book fair: ' + days.map(function (dd, i) { return dd + ' ' + vals[i]; }).join(', ') + '. ';
    return make(text + 'What is the range of the number of books sold?', String(r), positive([mx, mn, mx + mn, r + 2, r - 2]).map(String).filter(function (x) { return x !== String(r); }),
      'Range = most − fewest = ' + mx + ' − ' + mn + ' = ' + r + '.',
      ['Find the greatest number (' + mx + ') and the least number (' + mn + ').', 'Range = greatest − least.', mx + ' − ' + mn + ' = ' + r + '.']);
  }

  DEFS.push({ id: 'g4-equations', title: 'Equations & Unknown Numbers', coverEmoji: '🟰', coverColor: '#7c3aed', topic: 'algebra', bm: ['MA.4.AR.2.1', 'MA.4.AR.2.2'],
    build: function () { return collect([function () { return qTrueFalseEq(true); }, function () { return qTrueFalseEq(false); }, function () { return qUnknown(rnd(0, 3)); }, function () { return qUnknown(rnd(0, 3)); }, function () { return qUnknown(rnd(4, 5)); },
      qBalancedUnknown, function () { return qStoryEquation(0); }, function () { return qStoryEquation(Math.random() < 0.5 ? 1 : 2); }]); } });
  DEFS.push({ id: 'g4-factors-primes', title: 'Factors, Primes & Multiples', coverEmoji: '🧱', coverColor: '#db2777', topic: 'number-theory', bm: ['MA.4.AR.3.1'],
    build: function () { return collect([qFactorPair, qIsFactor, qPrime, qComposite, qNeither, qFactorCount, qFactorList, qMultipleOf]); } });
  DEFS.push({ id: 'g4-equivalent-fractions', title: 'Equivalent Fractions', coverEmoji: '🟰', coverColor: '#ea580c', topic: 'fractions', bm: ['MA.4.FR.1.3'],
    build: function () { return collect([qEquivalent, qEquivalentReverse, qMissingNumerator, qMissingDenominator, qHowChange, qNotEquivalentPair, qWholeAsFraction, qPizzaSame]); } });
  DEFS.push({ id: 'g4-mixed-numbers', title: 'Mixed Numbers & Like Denominators', coverEmoji: '🍰', coverColor: '#e11d48', topic: 'fractions', bm: ['MA.4.FR.2.1', 'MA.4.FR.2.2', 'MA.4.AR.1.2'],
    build: function () { return collect([qDecompose, qMixedToImproper, qImproperToMixed, function () { return mixedAddQ(false, false); }, function () { return mixedAddQ(true, true); }, function () { return mixedSubQ(false, false); },
      function () { return mixedSubQ(true, false); }, function () { return mixedSubQ(Math.random() < 0.5, true); }]); } });
  DEFS.push({ id: 'g4-fraction-times-whole', title: 'Fractions Times Whole Numbers', coverEmoji: '🥧', coverColor: '#c026d3', topic: 'fractions', bm: ['MA.4.FR.2.4', 'MA.4.AR.1.3'],
    build: function () { return collect([qWholeTimesFraction, qWholeTimesFraction, qRepeatedAddition, qUnitCopies, qFractionStory, qFractionStory, qFractionOfSet, qEqualsProduct]); } });
  DEFS.push({ id: 'g4-fractions-decimals', title: 'Tenths, Hundredths & Decimals', coverEmoji: '🔟', coverColor: '#0891b2', topic: 'decimals', bm: ['MA.4.FR.1.1', 'MA.4.FR.1.2', 'MA.4.FR.2.3'],
    build: function () { return collect([qTenthsToHundredths, function () { return qFractionToDecimal(true); }, function () { return qFractionToDecimal(false); }, function () { return qDecimalToFraction(true); }, function () { return qDecimalToFraction(false); },
      function () { return qMixedDecimal(Math.random() < 0.5); }, function () { return qAddTenthsHundredths(false); }, function () { return qAddTenthsHundredths(true); }]); } });
  DEFS.push({ id: 'g4-compare-decimals', title: 'Comparing & Ordering Decimals', coverEmoji: '📏', coverColor: '#16a34a', topic: 'decimals', bm: ['MA.4.NSO.1.5', 'MA.4.NSO.2.6'],
    build: function () { return collect([function () { return qDecGreatest(true); }, function () { return qDecGreatest(false); }, qDecOrder, qDecBetween, function () { return qTenthHundredth(10); }, function () { return qTenthHundredth(1); }, qDecEqual, qDecComparison]); } });
  DEFS.push({ id: 'g4-add-subtract-decimals', title: 'Adding & Subtracting Decimals & Money', coverEmoji: '💵', coverColor: '#15803d', topic: 'decimals', bm: ['MA.4.NSO.2.7', 'MA.4.M.2.2'],
    build: function () { return collect([function () { return qDecAddSub(true, 1, 2); }, function () { return qDecAddSub(true, 2, 2); }, function () { return qDecAddSub(false, 2, 2); }, function () { return qDecAddSub(false, 2, 1); }, qMoneyTotal, qMoneyLeft, qMoneyChange, qMoneyTwoStep]); } });
  DEFS.push({ id: 'g4-conversions', title: 'Measurement Tools & Conversions', coverEmoji: '📐', coverColor: '#0369a1', topic: 'measurement', bm: ['MA.4.M.1.1', 'MA.4.M.1.2'],
    build: function () {
      var convs = shuffle(CONVERSIONS).slice(0, 6);
      return collect([qTool].concat(convs.map(function (c) { return function () { return qConvert(c); }; }).slice(0, 5), [qMixedUnits, function () { return qConvert(convs[5]); }]));
    } });
  DEFS.push({ id: 'g4-angles', title: 'Measuring & Finding Angles', coverEmoji: '📐', coverColor: '#4f46e5', topic: 'angles', bm: ['MA.4.GR.1.1', 'MA.4.GR.1.2', 'MA.4.GR.1.3'],
    build: function () { return collect([qAngleClassify, qAngleEstimate, qProtractorScale, qAngleSum, qAngleComplement, qAngleSupplement, qAngleEquation, qAngleComplement]); } });
  DEFS.push({ id: 'g4-rectangles', title: 'Area & Perimeter Puzzles', coverEmoji: '🟦', coverColor: '#2563eb', topic: 'area-perimeter', bm: ['MA.4.GR.2.1', 'MA.4.GR.2.2'],
    build: function () { return collect([qRectArea, qRectPerimeter, qMissingWidthFromArea, qMissingWidthFromPerimeter, qSamePerimeterNewSide, qSamePerimeterAreas, qSameAreaPerimeters, qAreaToPerimeter]); } });
  DEFS.push({ id: 'g4-data', title: 'Mode, Median, Range & Plots', coverEmoji: '📊', coverColor: '#d97706', topic: 'data-graphs', bm: ['MA.4.DP.1.1', 'MA.4.DP.1.2', 'MA.4.DP.1.3'],
    build: function () { return collect([qMode, function () { return qMedian(rnd(3, 4) * 2 - 1); }, function () { return qMedian(rnd(3, 4) * 2); }, qRange, qStemCount, qStemRange, qLinePlotCount, qLinePlotDifference]); } });

  DEFS.push({ id: 'g4-data-problems', title: 'Solving Problems with Data', coverEmoji: '📈', coverColor: '#ea580c', topic: 'data-graphs', bm: ['MA.4.DP.1.1', 'MA.4.DP.1.3'],
    build: function () { return collect([qSurveyTotal, function () { return qSurveyDifference(true); }, function () { return qSurveyDifference(false); }, qSurveyPair, qSurveyMost, qLinePlotTotal, qStemMedian, qTableRange]); } });
  // Register as "new every time" sets for Grade 4. Each page load builds its own questions once and keeps them.
  DEFS.forEach(function (def) {
    if (MATH_SETS.some(function (s) { return s.id === def.id; })) return;
    var cache = null;
    var set = { id: def.id, title: def.title, coverEmoji: def.coverEmoji, coverColor: def.coverColor, topic: def.topic, grades: [4], dynamic: true, benchmarks: def.bm };
    Object.defineProperty(set, 'questions', { enumerable: true, get: function () { return cache || (cache = def.build()); } });
    MATH_SETS.push(set);
  });
})();
