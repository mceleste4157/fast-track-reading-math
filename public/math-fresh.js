// math-fresh.js — "new every time" versions of the Grade 4 course lessons that used to show the same 8 questions on every visit.
// Same lesson ids (so saved progress, the course map and the Winter Break Plan keep working), new numbers each time, worked steps on every question.
// Loaded after math-grade4.js. scripts/test-fresh.js rebuilds every set many times and re-derives each answer from the question text.
// Each question carries a `kind` (the template it came from) so the test knows how to check it.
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
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function money(n) { return '$' + fmt(n); }
  var NAMES = ['Zoe', 'Mateo', 'Ava', 'Jaylen', 'Priya', 'Liam', 'Noah', 'Sofia', 'Kai', 'Elena', 'Marcus', 'Lily', 'Omar', 'Nia'];

  // One question: four options (the answer + three wrong ones) in random order. Throws when there are fewer than three
  // distinct wrong answers; collect() then retries with new numbers.
  function make(kind, question, correct, wrong, explanation, steps) {
    correct = String(correct);
    var w = uniq(wrong.map(String).filter(function (x) { return x !== correct && !/NaN|undefined|(^|\s)-\d/.test(x); }));
    if (w.length < 3) throw new Error('not enough distractors for: ' + question);
    var options = shuffle([correct].concat(shuffle(w).slice(0, 3)));
    return { kind: kind, question: question, options: options, correctIndex: options.indexOf(correct), explanation: explanation, steps: steps };
  }
  function collect(makers) {
    var out = [], seen = {};
    for (var i = 0; i < makers.length; i++) {
      var q = null;
      for (var attempt = 0; attempt < 80 && !q; attempt++) {
        try { var c = makers[i](), key = c.question; if (!seen[key]) { q = c; seen[key] = 1; } } catch (e) { /* retry with new numbers */ }
      }
      if (!q) throw new Error('could not build question ' + (i + 1));
      out.push(q);
    }
    return out;
  }
  // Wrong answers for a whole-number result: the listed likely mistakes plus a few near misses.
  function near(correct, mistakes) {
    var c = Number(correct), out = (mistakes || []).slice();
    [1, -1, 2, -2, 10, -10].forEach(function (d) { out.push(c + d); });
    return out.filter(function (x) { return Number.isInteger(x) && x > 0 && x !== c; });
  }
  var FRESH = {};
  function def(id, makers) { FRESH[id] = makers; }

  // ═══ Place Value & Rounding (place-value) ═══════════════════════════════════
  var PLACE_UP = ['ONES', 'TENS', 'HUNDREDS', 'THOUSANDS', 'TEN-THOUSANDS', 'HUNDRED-THOUSANDS'];
  var PLACE_LOW = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands', 'hundred-thousands'];
  function distinctDigits(len) { for (;;) { var ds = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len); if (ds[0] !== 0) return Number(ds.join('')); } }
  function roundTo(n, p) { return Math.floor(n / p + 0.5) * p; }
  function pvValue() {
    var n = distinctDigits(rnd(5, 6)), s = String(n), i = rnd(0, s.length - 1);
    while (s[i] === '0') i = rnd(0, s.length - 1);
    var d = +s[i], p = s.length - 1 - i, v = d * Math.pow(10, p);
    return make('pv-value', 'What is the VALUE of the digit ' + d + ' in ' + fmt(n) + '?', fmt(v), [fmt(d), fmt(v * 10), fmt(v * 100), p ? fmt(v / 10) : fmt(d * 1000)],
      'The ' + d + ' is in the ' + PLACE_LOW[p] + ' place, so it is worth ' + fmt(v) + '.',
      ['Find the digit ' + d + ' in ' + fmt(n) + '.', 'It is in the ' + PLACE_LOW[p] + ' place.', 'Its value is ' + d + ' × ' + fmt(Math.pow(10, p)) + ' = ' + fmt(v) + '.']);
  }
  function pvPlaceDigit() {
    var n = distinctDigits(6), s = String(n), p = rnd(1, 5), d = s[s.length - 1 - p];
    return make('pv-place-digit', 'Which digit is in the ' + PLACE_UP[p] + ' place of ' + fmt(n) + '?', d, s.split('').filter(function (x) { return x !== d; }),
      'The ' + PLACE_LOW[p] + ' place is ' + p + ' place' + (p === 1 ? '' : 's') + ' to the left of the ones place, and that digit is ' + d + '.',
      ['Start at the ones place (the last digit) of ' + fmt(n) + '.', 'Move left ' + p + ' place' + (p === 1 ? '' : 's') + ' to reach the ' + PLACE_LOW[p] + ' place.', 'The digit there is ' + d + '.']);
  }
  var ROUND_PLACES = [[10, 'TEN'], [100, 'HUNDRED'], [1000, 'THOUSAND'], [10000, 'TEN-THOUSAND']];
  function pvRound(story) {
    var k = rnd(1, 4), p = ROUND_PLACES[k - 1][0], nm = ROUND_PLACES[k - 1][1], n = rnd(Math.pow(10, k + 1) + 11, 999999);
    if (n % p === 0) n += 3;
    var ans = roundTo(n, p), down = Math.floor(n / p) * p, up = down + p;
    var text = story ? 'A stadium holds ' + fmt(n) + ' people. What is that number rounded to the nearest ' + nm + '?' : 'Round ' + fmt(n) + ' to the nearest ' + nm + '.';
    return make('pv-round', text, fmt(ans), [fmt(ans === down ? up : down), fmt(roundTo(n, p * 10)), fmt(roundTo(n, p / 10))],
      'Look at the digit one place to the right. 5 or more rounds up, less than 5 rounds down. ' + fmt(n) + ' rounds to ' + fmt(ans) + '.',
      ['Find the ' + nm.toLowerCase() + 's place in ' + fmt(n) + '.', 'Look at the digit to its right: ' + (Math.floor(n / (p / 10)) % 10) + '.', 'Round ' + ((Math.floor(n / (p / 10)) % 10) >= 5 ? 'up' : 'down') + ' to get ' + fmt(ans) + '.']);
  }
  function pvStandard() {
    var n, s;
    do { n = rnd(10000, 999999); s = String(n); } while (!/0/.test(s));
    var parts = [];
    s.split('').forEach(function (ch, i) { if (ch !== '0') parts.push(fmt(+ch * Math.pow(10, s.length - 1 - i))); });
    var swap = s.split(''); var j = rnd(0, s.length - 2); var t = swap[j]; swap[j] = swap[j + 1]; swap[j + 1] = t;
    var zero = s.indexOf('0'), dropped = s.slice(0, zero) + s.slice(zero + 1), added = s.slice(0, zero) + '00' + s.slice(zero + 1);
    return make('pv-standard', 'What is the STANDARD FORM of: ' + parts.join(' + ') + '?', fmt(n), [fmt(Number(dropped)), fmt(Number(added)), fmt(Number(swap.join('')))],
      'Put each value in its place and use 0 for any place with nothing. The standard form is ' + fmt(n) + '.',
      ['Write each part in its place: ' + parts.join(' + ') + '.', 'Use a 0 in every place that has no part.', 'Read the digits together: ' + fmt(n) + '.']);
  }
  function pvExpanded() {
    var n = rnd(1000, 99999), s = String(n), parts = [];
    s.split('').forEach(function (ch, i) { if (ch !== '0') parts.push(+ch * Math.pow(10, s.length - 1 - i)); });
    if (parts.length < 3) throw new Error('too few parts');
    var show = function (a) { return a.map(fmt).join(' + '); };
    var i = rnd(0, parts.length - 1), a = parts.slice(); a[i] = a[i] * 10;
    var b = parts.slice(); b[rnd(0, parts.length - 1)] = parts[i] > 9 ? parts[i] / 10 : parts[i] * 100;
    var c = parts.slice(); c.splice(rnd(0, parts.length - 1), 1);
    var wrong = [show(a), show(b), show(c)].filter(function (x) { return x !== show(parts); });
    return make('pv-expanded', 'Which shows ' + fmt(n) + ' in expanded form?', show(parts), wrong,
      'Expanded form adds the value of each digit: ' + show(parts) + '.',
      ['Find the value of each digit in ' + fmt(n) + '.', 'Skip any digit that is 0.', 'Add the values: ' + show(parts) + '.']);
  }
  function pvOrder() {
    var len = rnd(5, 6), list = [];
    while (list.length < 4) { var x = rnd(Math.pow(10, len - 1), Math.pow(10, len) - 1); if (list.indexOf(x) < 0) list.push(x); }
    var big = Math.random() < 0.5, sorted = list.slice().sort(function (a, b) { return a - b; }), ans = big ? sorted[3] : sorted[0];
    return make('pv-order', 'Which number is the ' + (big ? 'GREATEST' : 'LEAST') + ': ' + list.map(fmt).join(', ') + '?', fmt(ans), list.filter(function (x) { return x !== ans; }).map(fmt),
      'Compare the digits from the left. The ' + (big ? 'greatest' : 'least') + ' number is ' + fmt(ans) + '.',
      ['Compare the numbers place by place, starting from the left.', 'The first place where they differ decides which is bigger.', 'The ' + (big ? 'greatest' : 'least') + ' is ' + fmt(ans) + '.']);
  }
  function pvBetween() {
    var a = rnd(100, 900) * 1000, b = a + rnd(3, 9) * 1000, mid = rnd(a + 100, b - 100);
    return make('pv-between', 'Which number is BETWEEN ' + fmt(a) + ' and ' + fmt(b) + '?', fmt(mid), [fmt(a - rnd(50, 900)), fmt(b + rnd(50, 900)), fmt(b + rnd(1000, 3000))],
      fmt(mid) + ' is more than ' + fmt(a) + ' and less than ' + fmt(b) + '.',
      ['The number must be greater than ' + fmt(a) + '.', 'It must also be less than ' + fmt(b) + '.', fmt(mid) + ' fits both.']);
  }
  def('place-value', [pvValue, pvPlaceDigit, function () { return pvRound(false); }, function () { return pvRound(true); }, pvStandard, pvExpanded, pvOrder, pvBetween]);

  // ═══ Math Facts Fluency (math-facts) ════════════════════════════════════════
  function mfMult() {
    var a = rnd(3, 12), b = rnd(3, 12), p = a * b;
    return make('mf-mult', 'What is ' + a + ' × ' + b + '?', p, near(p, [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, a + b]),
      a + ' × ' + b + ' = ' + p + '.', ['Think of ' + a + ' groups of ' + b + '.', 'Skip count by ' + b + ' a total of ' + a + ' times, or use a fact you know.', a + ' × ' + b + ' = ' + p + '.']);
  }
  function mfDiv() {
    var a = rnd(3, 12), b = rnd(3, 12), p = a * b;
    return make('mf-div', 'What is ' + p + ' ÷ ' + a + '?', b, near(b, [a]), p + ' ÷ ' + a + ' = ' + b + ' because ' + a + ' × ' + b + ' = ' + p + '.',
      ['Ask: ' + a + ' times what number is ' + p + '?', a + ' × ' + b + ' = ' + p + '.', 'So ' + p + ' ÷ ' + a + ' = ' + b + '.']);
  }
  function mfMissing() {
    var a = rnd(3, 12), b = rnd(3, 12), p = a * b;
    return make('mf-missing', 'What number goes in the box? ' + a + ' × □ = ' + p, b, near(b, [a]), 'Divide ' + p + ' by ' + a + ' to find the missing factor: ' + b + '.',
      ['The box is the missing factor.', 'Divide the product by the other factor: ' + p + ' ÷ ' + a + '.', 'The box is ' + b + '.']);
  }
  function mfRelated() {
    var a = rnd(3, 12), b = rnd(3, 12), p = a * b, d = Math.random() < 0.5 ? a : b, other = p / d;
    return make('mf-related', 'If ' + a + ' × ' + b + ' = ' + p + ', what is ' + p + ' ÷ ' + d + '?', other, near(other, [d, a + b]),
      'Multiplication and division are opposites. ' + p + ' ÷ ' + d + ' = ' + other + '.',
      ['Use the fact family for ' + a + ', ' + b + ' and ' + p + '.', 'Divide the product by ' + d + '.', p + ' ÷ ' + d + ' = ' + other + '.']);
  }
  function mfProduct() {
    var a = rnd(3, 9), b = rnd(3, 9), p = a * b, opts = [];
    var tries = 0;
    while (opts.length < 3 && tries++ < 50) {
      var x = rnd(3, 9), y = rnd(3, 9);
      if (x * y !== p && Math.abs(x * y - p) <= 12 && opts.indexOf(x + ' × ' + y) < 0 && opts.indexOf(y + ' × ' + x) < 0) opts.push(x + ' × ' + y);
    }
    return make('mf-product', 'Which multiplication fact has the PRODUCT ' + p + '?', a + ' × ' + b, opts, a + ' × ' + b + ' = ' + p + ', and the other facts have different products.',
      ['The product is the answer to a multiplication fact.', 'Work out each choice.', 'Only ' + a + ' × ' + b + ' equals ' + p + '.']);
  }
  var MF_STORY = [['A baker makes', 'batches of cookies', 'Each batch has', 'cookies'], ['A gardener plants', 'rows of flowers', 'Each row has', 'flowers'], ['A teacher buys', 'packs of markers', 'Each pack has', 'markers']];
  function mfWordMult() {
    var a = rnd(4, 12), b = rnd(4, 12), s = pick(MF_STORY), p = a * b;
    return make('mf-word-mult', s[0] + ' ' + a + ' ' + s[1] + '. ' + s[2] + ' ' + b + ' ' + s[3] + '. How many ' + s[3] + ' in all?', p, near(p, [a + b, a * (b + 1), (a + 1) * b]),
      a + ' groups of ' + b + ' is ' + a + ' × ' + b + ' = ' + p + '.', ['Equal groups means multiply.', a + ' × ' + b + '.', 'The total is ' + p + '.']);
  }
  function mfWordDiv() {
    var a = rnd(3, 9), b = rnd(4, 12), p = a * b, v = Math.random() < 0.5;
    return make('mf-word-div', v ? p + ' students are split into equal teams of ' + a + '. How many teams are there?' : p + ' books are put on shelves with ' + a + ' books on each shelf. How many shelves are needed?',
      b, near(b, [a, p - a]), p + ' ÷ ' + a + ' = ' + b + '.', ['Sharing into equal groups means divide.', p + ' ÷ ' + a + '.', 'The answer is ' + b + '.']);
  }
  function mfSkip() {
    var k = rnd(3, 9), s = k * rnd(1, 4), seq = [s, s + k, s + 2 * k, s + 3 * k];
    return make('mf-skip', 'What comes NEXT? ' + seq.join(', ') + ', ___', s + 4 * k, near(s + 4 * k, [s + 4 * k + k, s + 3 * k + 1]),
      'The pattern adds ' + k + ' each time, so the next number is ' + (s + 3 * k) + ' + ' + k + ' = ' + (s + 4 * k) + '.', ['Find how much the numbers go up each time: ' + k + '.', 'Add ' + k + ' to the last number, ' + (s + 3 * k) + '.', 'The next number is ' + (s + 4 * k) + '.']);
  }
  def('math-facts', [mfMult, mfDiv, mfMissing, mfRelated, mfProduct, mfWordMult, mfWordDiv, mfSkip]);

  // ═══ Word problems, grade 3 level (word-problems-grade3) ════════════════════
  function who() { return pick(NAMES); }
  var W3 = [
    function () { var n = who(), A = rnd(20, 40), B = rnd(3, 9), C = rnd(2, 5), D = rnd(3, 8), r = A - B + C * D;
      return make('w3-stickers', n + ' had ' + A + ' stickers. ' + n + ' gave ' + B + ' away and then bought ' + C + ' packs of ' + D + ' stickers. How many stickers does ' + n + ' have now?', r, near(r, [A - B, A + C * D, A - B + C + D, A - B - C * D]),
        'Start with ' + A + ', take away ' + B + ', then add ' + C + ' × ' + D + ' = ' + C * D + '. That is ' + r + '.', ['Take away the stickers given away: ' + A + ' − ' + B + ' = ' + (A - B) + '.', 'Find the new stickers: ' + C + ' × ' + D + ' = ' + C * D + '.', 'Add: ' + (A - B) + ' + ' + C * D + ' = ' + r + '.']); },
    function () { var N = rnd(3, 6), M = rnd(5, 9), X = rnd(3, N * M - 4), r = N * M - X;
      return make('w3-pools', 'A manatee sanctuary has ' + N + ' pools. Each pool holds ' + M + ' manatees. ' + X + ' manatees were released today. How many are left?', r, near(r, [N * M, N + M - X, N * M + X]),
        N + ' × ' + M + ' = ' + N * M + ' manatees, minus ' + X + ' is ' + r + '.', ['Find the total: ' + N + ' × ' + M + ' = ' + N * M + '.', 'Subtract the manatees released: ' + N * M + ' − ' + X + '.', 'There are ' + r + ' left.']); },
    function () { var A = rnd(30, 60), B = rnd(25, 50), T = A + B + rnd(8, 30), r = T - A - B;
      return make('w3-cans', 'A class collected ' + A + ' canned goods on Monday and ' + B + ' on Tuesday. They want to collect ' + T + ' in all. How many more cans do they need?', r, near(r, [T - A, T - B, A + B]),
        A + ' + ' + B + ' = ' + (A + B) + ' so far. ' + T + ' − ' + (A + B) + ' = ' + r + ' more.', ['Add what they have: ' + A + ' + ' + B + ' = ' + (A + B) + '.', 'Subtract from the goal: ' + T + ' − ' + (A + B) + '.', 'They need ' + r + ' more.']); },
    function () { var P = rnd(3, 6), Q = rnd(4, 8), R = rnd(6, 15), T = P * Q + R + rnd(10, 30), r = T - P * Q - R;
      return make('w3-cupcakes', 'A bakery made ' + T + ' cupcakes. They sold ' + P + ' trays of ' + Q + ' cupcakes each and then gave away ' + R + ' more. How many cupcakes are left?', r, near(r, [T - P * Q, T - R, T - P - Q - R]),
        'Sold: ' + P + ' × ' + Q + ' = ' + P * Q + '. ' + T + ' − ' + P * Q + ' − ' + R + ' = ' + r + '.', ['Find the cupcakes sold: ' + P + ' × ' + Q + ' = ' + P * Q + '.', 'Subtract them: ' + T + ' − ' + P * Q + ' = ' + (T - P * Q) + '.', 'Subtract the gift: ' + (T - P * Q) + ' − ' + R + ' = ' + r + '.']); },
    function () { var n = who(), A = rnd(6, 12), B = rnd(3, 5), C = rnd(5, 12), r = A * B + C;
      return make('w3-points', n + ' scored ' + A + ' points in each of ' + B + ' games and then scored ' + C + ' points in the last game. What was the total score?', r, near(r, [A * B, A + B + C, A * (B + C)]),
        A + ' × ' + B + ' = ' + A * B + ', plus ' + C + ' is ' + r + '.', ['Points from the first games: ' + A + ' × ' + B + ' = ' + A * B + '.', 'Add the last game: ' + A * B + ' + ' + C + '.', 'The total is ' + r + '.']); },
    function () { var n = who(), B = rnd(2, 5), P = rnd(4, 9), W = pick([50, 40, 30]); if (B * P >= W) throw new Error('too much'); var r = W - B * P;
      return make('w3-change', n + ' buys ' + B + ' books for $' + P + ' each and pays with a $' + W + ' bill. How much change does ' + n + ' get?', money(r), [money(B * P), money(W - P), money(r + P), money(r - P > 0 ? r - P : r + 2 * P)],
        B + ' × $' + P + ' = $' + B * P + '. $' + W + ' − $' + B * P + ' = $' + r + '.', ['Find the cost: ' + B + ' × $' + P + ' = $' + B * P + '.', 'Subtract from the bill: $' + W + ' − $' + B * P + '.', 'The change is $' + r + '.']); },
    function () { var N = rnd(4, 7), M = rnd(5, 8), K = rnd(5, 12), r = N * M - K;
      return make('w3-players', 'There are ' + N + ' teams. Each team has ' + M + ' players. After ' + K + ' players quit, how many players are left?', r, near(r, [N * M, N + M - K, N * M + K]),
        N + ' × ' + M + ' = ' + N * M + ', minus ' + K + ' is ' + r + '.', ['Find all the players: ' + N + ' × ' + M + ' = ' + N * M + '.', 'Subtract those who quit: ' + N * M + ' − ' + K + '.', r + ' players are left.']); },
    function () { var N = rnd(3, 6), M = rnd(4, 8), K = rnd(2, 6), r = N * (M + K);
      return make('w3-fish', 'A dolphin trainer fed ' + N + ' dolphins ' + M + ' fish each in the morning and ' + K + ' fish each in the afternoon. How many fish were used in all?', r, near(r, [N * M, N * K, N + M + K, N * M + K]),
        'Morning: ' + N + ' × ' + M + ' = ' + N * M + '. Afternoon: ' + N + ' × ' + K + ' = ' + N * K + '. Total ' + r + '.', ['Morning fish: ' + N + ' × ' + M + ' = ' + N * M + '.', 'Afternoon fish: ' + N + ' × ' + K + ' = ' + N * K + '.', 'Add: ' + N * M + ' + ' + N * K + ' = ' + r + '.']); }
  ];
  def('word-problems-grade3', W3);

  // ═══ Multi-step word problems, grade 4 level (multi-step-problems) ══════════
  var MS = [
    function () { var A = rnd(110, 190), K = rnd(2, 4), r = A + K * A;
      return make('ms-sunscreen', 'A store sold ' + A + ' sunscreen bottles on Friday and ' + K + ' times as many on Saturday. How many bottles were sold over the two days?', fmt(r), [fmt(K * A), fmt(A * (K + 2)), fmt(A + K), fmt(r + A)],
        'Saturday: ' + K + ' × ' + A + ' = ' + fmt(K * A) + '. Both days: ' + A + ' + ' + fmt(K * A) + ' = ' + fmt(r) + '.', ['Find Saturday: ' + K + ' × ' + A + ' = ' + fmt(K * A) + '.', 'Add Friday: ' + A + ' + ' + fmt(K * A) + '.', 'The total is ' + fmt(r) + '.']); },
    function () { var B = rnd(4, 9), per = rnd(8, 16), P = rnd(8, 18), N = B * per, r = per * P;
      return make('ms-boats', 'A boat tour group of ' + N + ' tourists is split equally among ' + B + ' boats. Each person pays $' + P + '. How much money is collected per boat?', money(r), [money(N * P), money(per + P), money(r + P), money(B * P)],
        N + ' ÷ ' + B + ' = ' + per + ' people per boat. ' + per + ' × $' + P + ' = $' + r + '.', ['People on each boat: ' + N + ' ÷ ' + B + ' = ' + per + '.', 'Money per boat: ' + per + ' × $' + P + '.', 'Each boat collects $' + r + '.']); },
    function () { var n = who(), A = rnd(25, 45), B = rnd(25, 45), C = rnd(20, 40), T = A + B + C + rnd(10, 60), r = T - A - B - C;
      return make('ms-pages', n + ' read ' + A + ' pages on Monday, ' + B + ' pages on Tuesday, and ' + C + ' pages on Wednesday. ' + n + ' wants to reach ' + T + ' pages in all. How many more pages must be read?', r, near(r, [T - A - B, A + B + C, T - C]),
        A + ' + ' + B + ' + ' + C + ' = ' + (A + B + C) + '. ' + T + ' − ' + (A + B + C) + ' = ' + r + '.', ['Add the pages read: ' + A + ' + ' + B + ' + ' + C + ' = ' + (A + B + C) + '.', 'Subtract from the goal: ' + T + ' − ' + (A + B + C) + '.', r + ' more pages are needed.']); },
    function () { var B = rnd(4, 8), N = rnd(12, 30), G = rnd(8, 25), K = rnd(3, 6); if (G * K >= B * N) throw new Error('neg'); var r = B * N - G * K;
      return make('ms-pencils', 'A school bought ' + B + ' boxes of pencils. Each box has ' + N + ' pencils. The school gave ' + G + ' pencils to each of ' + K + ' classrooms. How many pencils remain?', r, near(r, [B * N, G * K, B * N + G * K, B + N - G * K]),
        B + ' × ' + N + ' = ' + B * N + ' pencils. ' + G + ' × ' + K + ' = ' + G * K + ' given away. ' + B * N + ' − ' + G * K + ' = ' + r + '.', ['Pencils bought: ' + B + ' × ' + N + ' = ' + B * N + '.', 'Pencils given: ' + G + ' × ' + K + ' = ' + G * K + '.', 'Subtract: ' + B * N + ' − ' + G * K + ' = ' + r + '.']); },
    function () { var F = rnd(8, 15), K = rnd(25, 45), need = F * K, W = need + pick([-1, 1]) * rnd(2, 6) * 6, d = Math.abs(W - need), enough = W > need;
      var ok = enough ? 'Enough, with ' + d + ' bottles left over' : 'Not enough, short by ' + d + ' bottles';
      return make('ms-shelter', 'A hurricane shelter stocked ' + W + ' water bottles. Each family needs ' + F + ' bottles and ' + K + ' families are sheltered. Are there enough bottles?', ok,
        [enough ? 'Not enough, short by ' + d + ' bottles' : 'Enough, with ' + d + ' bottles left over', 'Exactly enough, with none left over', enough ? 'Enough, with ' + (d + F) + ' bottles left over' : 'Not enough, short by ' + (d + F) + ' bottles'],
        F + ' × ' + K + ' = ' + need + ' bottles are needed. ' + W + ' compared with ' + need + ' is ' + d + ' ' + (enough ? 'extra' : 'short') + '.', ['Bottles needed: ' + F + ' × ' + K + ' = ' + need + '.', 'Compare with the ' + W + ' in stock.', ok + '.']); },
    function () { var c = rnd(6, 12), a = rnd(11, 18), nc = rnd(2, 4), na = rnd(1, 3), r = c * nc + a * na;
      return make('ms-park', 'Admission to a nature park is $' + c + ' for children and $' + a + ' for adults. A family of ' + nc + ' children and ' + na + ' adults visits. What is the total cost?', money(r), [money(c * nc), money(a * na), money((c + a) * (nc + na)), money(r + c)],
        nc + ' × $' + c + ' = $' + c * nc + '. ' + na + ' × $' + a + ' = $' + a * na + '. Together $' + r + '.', ['Children: ' + nc + ' × $' + c + ' = $' + c * nc + '.', 'Adults: ' + na + ' × $' + a + ' = $' + a * na + '.', 'Add: $' + c * nc + ' + $' + a * na + ' = $' + r + '.']); },
    function () { var R = rnd(6, 12), P = rnd(12, 24), D = rnd(15, 55), r = R * P - D;
      return make('ms-corn', 'A farmer planted ' + R + ' rows of corn with ' + P + ' plants in each row. A storm destroyed ' + D + ' plants. How many corn plants survived?', r, near(r, [R * P, R * P + D, R + P - D]),
        R + ' × ' + P + ' = ' + R * P + ' plants. ' + R * P + ' − ' + D + ' = ' + r + '.', ['Plants in all: ' + R + ' × ' + P + ' = ' + R * P + '.', 'Subtract the plants destroyed: ' + R * P + ' − ' + D + '.', r + ' plants survived.']); },
    function () { var C = rnd(3, 8), G = rnd(6, 10), B = G * rnd(3, 6), r = C * B / G;
      return make('ms-shelves', 'A library received ' + C + ' cartons of books. Each carton had ' + B + ' books. The librarian put the books on shelves in groups of ' + G + '. How many shelves were needed?', r, near(r, [C * B, C * B - G, C + B / G]),
        C + ' × ' + B + ' = ' + C * B + ' books. ' + C * B + ' ÷ ' + G + ' = ' + r + ' shelves.', ['Total books: ' + C + ' × ' + B + ' = ' + C * B + '.', 'Put ' + G + ' on each shelf: ' + C * B + ' ÷ ' + G + '.', r + ' shelves are needed.']); }
  ];
  def('multi-step-problems', MS);

  // ═══ Factors and Multiples (factors-multiples) ══════════════════════════════
  function factorsOf(n) { var f = []; for (var i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; }
  function isPrime(n) { return n > 1 && factorsOf(n).length === 2; }
  function fmFactorOf() {
    var n = pick([18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48]), f = factorsOf(n), ans = pick(f.filter(function (x) { return x > 1 && x < n; }));
    var wrong = []; for (var i = 2; i < 13; i++) if (n % i !== 0) wrong.push(i);
    return make('fm-factor-of', 'Which of the following is a factor of ' + n + '?', ans, shuffle(wrong).slice(0, 3),
      ans + ' × ' + (n / ans) + ' = ' + n + ', so ' + ans + ' divides ' + n + ' evenly.', ['A factor divides the number with nothing left over.', 'Try each choice: only ' + ans + ' goes into ' + n + ' evenly.', ans + ' × ' + (n / ans) + ' = ' + n + '.']);
  }
  function fmAllFactors() {
    var n = pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 45, 48]), f = factorsOf(n), show = function (a) { return a.join(', '); };
    var drop = f.slice(); drop.splice(rnd(1, f.length - 2), 1);
    var add = f.concat([f[f.length - 2] + 1 === n ? n + 2 : f[f.length - 2] + 1]).sort(function (a, b) { return a - b; });
    var half = f.slice(0, Math.ceil(f.length / 2));
    return make('fm-all-factors', 'What are ALL the factors of ' + n + '?', show(f), [show(drop), show(add), show(half)],
      'Factors come in pairs that multiply to ' + n + ': ' + show(f) + '.', ['Find pairs that multiply to ' + n + '.', 'List both numbers of every pair, smallest first.', 'The factors are ' + show(f) + '.']);
  }
  function fmMultiple() {
    var k = rnd(3, 12), ans = k * rnd(4, 12), wrong = [];
    for (var i = 0; i < 40 && wrong.length < 3; i++) { var x = ans + rnd(-9, 9); if (x > 0 && x % k !== 0 && wrong.indexOf(x) < 0) wrong.push(x); }
    return make('fm-multiple', 'Which number is a multiple of ' + k + '?', ans, wrong, ans + ' = ' + k + ' × ' + (ans / k) + ', so it is a multiple of ' + k + '.', ['Multiples of ' + k + ' are what you get skip counting by ' + k + '.', 'Check which choice divides evenly by ' + k + '.', ans + ' ÷ ' + k + ' = ' + (ans / k) + '.']);
  }
  function fmNotMultiple() {
    var k = rnd(3, 9), wrongAns = k * rnd(4, 12) + rnd(1, k - 1), ms = [];
    while (ms.length < 3) { var m = k * rnd(3, 13); if (ms.indexOf(m) < 0) ms.push(m); }
    return make('fm-not-multiple', 'Which of these numbers is NOT a multiple of ' + k + '?', wrongAns, ms, wrongAns + ' ÷ ' + k + ' leaves a remainder, so it is not a multiple.', ['Multiples of ' + k + ' divide by ' + k + ' with no remainder.', 'Check each choice.', wrongAns + ' does not divide evenly by ' + k + '.']);
  }
  function fmCommonFactor() {
    var pairs = [[16, 24], [18, 30], [20, 30], [24, 36], [12, 20], [28, 42], [15, 25], [27, 36], [32, 48], [40, 60]], p = pick(pairs), a = p[0], b = p[1], g = gcd(a, b);
    var common = factorsOf(g).filter(function (x) { return x > 1; }), ans = pick(common), wrong = [];
    for (var i = 2; i <= 16; i++) if (a % i !== 0 || b % i !== 0) wrong.push(i);
    return make('fm-common-factor', 'Which number is a common factor of both ' + a + ' and ' + b + '?', ans, shuffle(wrong).slice(0, 3), ans + ' divides ' + a + ' and ' + b + ' evenly.',
      ['A common factor divides both numbers evenly.', 'Test each choice on ' + a + ' and on ' + b + '.', 'Only ' + ans + ' works for both.']);
  }
  function fmGcdStory() {
    var p = pick([[18, 24], [12, 30], [20, 30], [24, 36], [16, 40], [28, 42], [30, 45]]), a = p[0], b = p[1], g = gcd(a, b), small = factorsOf(g).filter(function (x) { return x < g; });
    var wrong = small.concat([g + 1, g + 2, g * 2]).filter(function (x) { return x > 1; });
    return make('fm-gcd-story', 'A florist has ' + a + ' red roses and ' + b + ' yellow roses. The florist wants to make equal bouquets using ALL the flowers with no flowers left over. What is the greatest number of bouquets that can be made?', g, wrong,
      'The most bouquets is the greatest common factor of ' + a + ' and ' + b + ', which is ' + g + '.', ['The number of bouquets must divide both ' + a + ' and ' + b + '.', 'List the common factors and take the greatest.', 'The greatest common factor is ' + g + '.']);
  }
  function fmLcm() {
    var pairs = [[4, 6], [6, 8], [4, 10], [6, 9], [8, 12], [6, 10], [9, 12], [10, 15], [4, 14], [6, 15]], p = pick(pairs), a = p[0], b = p[1], l = lcm(a, b), g = gcd(a, b);
    return make('fm-lcm', 'What is the least common multiple (LCM) of ' + a + ' and ' + b + '?', l, [a * b, g, a + b, l * 2].filter(function (x) { return x !== l; }), 'The first number on both lists of multiples is ' + l + '.',
      ['List multiples of ' + a + ': ' + [1, 2, 3, 4].map(function (i) { return a * i; }).join(', ') + '.', 'List multiples of ' + b + ': ' + [1, 2, 3, 4].map(function (i) { return b * i; }).join(', ') + '.', 'The smallest number on both lists is ' + l + '.']);
  }
  function fmPrime() {
    var primes = [11, 13, 17, 19, 23, 29, 31, 37], comps = [9, 15, 21, 25, 27, 33, 35, 39, 49, 51, 55], ans = pick(primes);
    return make('fm-prime', 'Which number has exactly 2 factors (making it a prime number)?', ans, shuffle(comps).slice(0, 3), ans + ' has only 1 and ' + ans + ' as factors, so it is prime.',
      ['A prime number has exactly two factors: 1 and itself.', 'Check whether each choice has any other factor.', 'Only ' + ans + ' has no other factor.']);
  }
  def('factors-multiples', [fmFactorOf, fmAllFactors, fmMultiple, fmNotMultiple, fmCommonFactor, fmGcdStory, fmLcm, fmPrime]);

  // ═══ Number Patterns and Rules (patterns-rules) ═════════════════════════════
  function prRuleAdd() {
    var k = rnd(3, 9), s = k * rnd(1, 3), seq = [0, 1, 2, 3, 4].map(function (i) { return s + k * i; });
    return make('pr-rule-add', 'What is the rule for the pattern: ' + seq.join(', ') + ', ___?', 'Add ' + k, ['Add ' + (k + 1), 'Add ' + (k - 1), 'Multiply by 2', 'Add ' + (k + 2)],
      'Each number is ' + k + ' more than the one before it.', ['Subtract neighbors: ' + seq[1] + ' − ' + seq[0] + ' = ' + k + '.', 'Check the next pair: ' + seq[2] + ' − ' + seq[1] + ' = ' + k + '.', 'The rule is add ' + k + '.']);
  }
  function prNextMultiply() {
    var r = pick([2, 3, 4]), a = pick([1, 2, 3, 5]), seq = [a, a * r, a * r * r, a * r * r * r], ans = a * r * r * r * r;
    return make('pr-next-mult', 'What is the next number in the pattern: ' + seq.join(', ') + ', ___?', ans, [seq[3] + (seq[3] - seq[2]), seq[3] + r, seq[3] * (r + 1), ans + r],
      'Each number is ' + r + ' times the one before, so ' + seq[3] + ' × ' + r + ' = ' + ans + '.', ['Divide neighbors: ' + seq[1] + ' ÷ ' + seq[0] + ' = ' + r + '.', 'The rule is multiply by ' + r + '.', seq[3] + ' × ' + r + ' = ' + ans + '.']);
  }
  function prFillEnd() {
    var k = rnd(3, 8), s = k * rnd(7, 12), seq = [s, s - k, s - 2 * k, s - 3 * k], ans = s - 4 * k;
    return make('pr-fill-end', 'Fill in the blank: ' + seq.join(', ') + ', ___', ans, near(ans, [seq[3] - k - 1, seq[3] + k]), 'The numbers go down by ' + k + ' each time, so ' + seq[3] + ' − ' + k + ' = ' + ans + '.',
      ['Find the change each step: it goes down by ' + k + '.', 'Subtract ' + k + ' from ' + seq[3] + '.', 'The blank is ' + ans + '.']);
  }
  function prMissingMid() {
    var k = rnd(4, 12), s = k * rnd(2, 6), seq = [s, s + k, s + 2 * k, s + 3 * k, s + 4 * k], i = rnd(1, 3), ans = seq[i], shown = seq.map(function (x, j) { return j === i ? '___' : x; });
    return make('pr-missing-mid', 'What number is missing? ' + shown.join(', '), ans, near(ans, [ans + k, ans - k]), 'The pattern adds ' + k + ' each time, so the missing number is ' + ans + '.',
      ['Find the rule from the numbers you can see: add ' + k + '.', 'Add ' + k + ' to ' + seq[i - 1] + '.', 'The missing number is ' + ans + '.']);
  }
  function prNextTwo() {
    var s = pick([2, 3, 4, 5]), r = pick([2, 3]), a = s * r, b = a * r, c = b * r, d = c * r;
    return make('pr-next-two', 'A pattern starts at ' + s + ' and uses the rule "multiply by ' + r + '." What are the next two terms after ' + s + ', ' + a + ', ' + b + '?', c + ', ' + d,
      [(b + r) + ', ' + (b + 2 * r), c + ', ' + (c + r), (b * r) + ', ' + (b * r * (r + 1))], 'Multiply by ' + r + ' twice: ' + b + ' × ' + r + ' = ' + c + ' and ' + c + ' × ' + r + ' = ' + d + '.',
      ['Next term: ' + b + ' × ' + r + ' = ' + c + '.', 'Term after that: ' + c + ' × ' + r + ' = ' + d + '.', 'The next two terms are ' + c + ' and ' + d + '.']);
  }
  function prTiles() {
    var a = rnd(1, 4), d = rnd(2, 4), n = rnd(5, 7), ans = a + (n - 1) * d, n3 = n;
    return make('pr-tiles', pick(NAMES) + ' makes a pattern using tiles: row 1 has ' + a + ' tiles, row 2 has ' + (a + d) + ' tiles, row 3 has ' + (a + 2 * d) + ' tiles. How many tiles are in row ' + n3 + '?', ans, near(ans, [ans + d, ans - d, n3 * d]),
      'Each row adds ' + d + ' tiles, so row ' + n3 + ' has ' + a + ' + ' + (n3 - 1) + ' × ' + d + ' = ' + ans + '.', ['Each row has ' + d + ' more tiles than the row before.', 'Row ' + n3 + ' is ' + (n3 - 1) + ' rows after row 1: ' + a + ' + ' + (n3 - 1) + ' × ' + d + '.', 'Row ' + n3 + ' has ' + ans + ' tiles.']);
  }
  function prTable() {
    var plus = Math.random() < 0.4, k = plus ? rnd(3, 12) : rnd(3, 9), xs = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (a, b) { return a - b; }), f = function (x) { return plus ? x + k : x * k; };
    var mid = xs[1], ans = mid + ' → ' + f(mid);
    return make('pr-table', 'A rule machine uses the rule "output = input ' + (plus ? '+' : '×') + ' ' + k + '." When ' + xs[0] + ' goes in, ' + f(xs[0]) + ' comes out. Which input → output pair also follows the rule?', ans,
      [mid + ' → ' + (f(mid) + 1), mid + ' → ' + (f(mid) - 1), mid + ' → ' + (plus ? mid * k : mid + k)], 'Apply the rule to ' + mid + ': ' + mid + ' ' + (plus ? '+' : '×') + ' ' + k + ' = ' + f(mid) + '.',
      ['Check the rule on a row you can see: ' + xs[0] + ' ' + (plus ? '+' : '×') + ' ' + k + ' = ' + f(xs[0]) + '.', 'Apply it to ' + mid + '.', mid + ' ' + (plus ? '+' : '×') + ' ' + k + ' = ' + f(mid) + '.']);
  }
  function prSixth() {
    var k = rnd(3, 9), s = rnd(1, 3) * k, ans = s + 5 * k;
    return make('pr-sixth', 'A pattern adds ' + k + ' each time: ' + [0, 1, 2, 3].map(function (i) { return s + i * k; }).join(', ') + ', ___. What is the 6th term?', ans, near(ans, [ans + k, ans - k, s + 6 * k]),
      'The 5th term is ' + (s + 4 * k) + ' and the 6th is ' + ans + '.', ['Terms so far: ' + [0, 1, 2, 3].map(function (i) { return s + i * k; }).join(', ') + '.', 'Keep adding ' + k + ' to reach the 5th and 6th terms.', 'The 6th term is ' + ans + '.']);
  }
  def('patterns-rules', [prRuleAdd, prNextMultiply, prFillEnd, prMissingMid, prNextTwo, prTiles, prTable, prSixth]);

  // ═══ Fractions helpers ═════════════════════════════════════════════════════
  var ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  function fr(n, d) { return n + '/' + d; }
  function sameFrac(n1, d1, n2, d2) { return n1 * d2 === n2 * d1; }
  // an improper fraction as a mixed number: 9/5 -> "1 and 4/5", 8/4 -> "2", 3/4 -> "3/4"
  function mx(n, d) { var w = Math.floor(n / d), r = n % d; return r === 0 ? String(w) : (w ? w + ' and ' + r + '/' + d : r + '/' + d); }

  // ═══ Fractions on a Number Line (fractions-number-line) ═════════════════════
  function nlMark() {
    var d = rnd(3, 10), k = rnd(1, d - 1);
    return make('nl-mark', 'A number line goes from 0 to 1 and is split into ' + d + ' equal parts. What fraction is at the ' + ORD[k - 1] + ' mark?', fr(k, d),
      [fr(k + 1, d), k > 1 ? fr(k - 1, d) : fr(k + 2, d), fr(k, d + 1), fr(d - k, d)].filter(function (x) { return x !== fr(k, d); }),
      'Each part is 1/' + d + '. The ' + ORD[k - 1] + ' mark is ' + k + ' parts from 0, so it is ' + fr(k, d) + '.', ['The line is split into ' + d + ' equal parts, so the bottom number is ' + d + '.', 'Count ' + k + ' marks from 0.', 'The fraction is ' + fr(k, d) + '.']);
  }
  function nlWhere() {
    var d = rnd(5, 10), k = rnd(1, d - 1), marks = [];
    for (var i = 1; i < d; i++) if (i !== k) marks.push('At the ' + ORD[i - 1] + ' mark');
    return make('nl-where', 'Where is ' + fr(k, d) + ' on a number line from 0 to 1 divided into ' + d + ' equal parts?', 'At the ' + ORD[k - 1] + ' mark', marks,
      'The top number ' + k + ' tells how many parts to count from 0.', ['The line has ' + d + ' equal parts, so each part is 1/' + d + '.', 'The top number is ' + k + ', so count ' + k + ' parts from 0.', 'It is at the ' + ORD[k - 1] + ' mark.']);
  }
  function nlParts() {
    var d = rnd(3, 10), k = rnd(1, d - 1);
    return make('nl-parts', 'A number line from 0 to 1 has a point at ' + fr(k, d) + '. How many equal parts is the number line split into?', d, near(d, [k]),
      'The bottom number of a fraction tells how many equal parts make the whole: ' + d + '.', ['The point is ' + fr(k, d) + '.', 'The bottom number is the number of equal parts in the whole.', 'The line is split into ' + d + ' parts.']);
  }
  function nlWhole() {
    var d = rnd(3, 9), zero = Math.random() < 0.3, a = zero ? 0 : d, ans = zero ? 0 : 1;
    return make('nl-whole', 'On a number line, ' + fr(a, d) + ' is at the same point as which whole number?', ans, [zero ? 1 : 0, d, 2, d + 1].filter(function (x) { return x !== ans; }),
      zero ? 'Zero parts out of ' + d + ' is 0.' : 'All ' + d + ' parts out of ' + d + ' make 1 whole.', [zero ? 'Zero parts out of ' + d + ' means you have not moved from 0.' : 'All ' + d + ' of the ' + d + ' parts means you reached the end of the line.', 'The end of the line is the whole number ' + ans + '.', fr(a, d) + ' = ' + ans + '.']);
  }
  function nlCloser() {
    var d = rnd(3, 12), k = rnd(1, d - 1), ans = 2 * k < d ? 'Closer to 0' : 2 * k > d ? 'Closer to 1' : 'Exactly in the middle';
    return make('nl-closer', 'A point is at ' + fr(k, d) + ' on a number line from 0 to 1. Is it closer to 0, closer to 1, or exactly in the middle?', ans, ['Closer to 0', 'Closer to 1', 'Exactly in the middle', 'At 1'].filter(function (x) { return x !== ans; }),
      'Half of ' + d + ' is ' + d / 2 + '. ' + k + ' is ' + (2 * k < d ? 'less than' : 2 * k > d ? 'more than' : 'equal to') + ' half of ' + d + '.', ['The middle of the line is halfway, which is half of ' + d + ' parts (' + d / 2 + ' parts).', 'Compare ' + k + ' with ' + d / 2 + '.', ans + '.']);
  }
  function nlHalf() {
    var m = rnd(2, 6), d = 2 * m;
    return make('nl-half', 'Which fraction is exactly halfway between 0 and 1 on a number line divided into ' + d + ' equal parts?', fr(m, d), [fr(m - 1, d), fr(m + 1, d), fr(1, d), fr(d - 1, d)].filter(function (x) { return x !== fr(m, d); }),
      'Halfway is half of ' + d + ' parts, which is ' + m + ' parts: ' + fr(m, d) + '.', ['Half of ' + d + ' is ' + m + '.', 'Count ' + m + ' parts from 0.', 'The fraction is ' + fr(m, d) + '.']);
  }
  function nlRight() {
    var d = rnd(5, 12), ns = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(function (x) { return x < d; })).slice(0, 4), big = Math.max.apply(null, ns);
    return make('nl-right', 'Which fraction is farthest to the RIGHT on a number line: ' + ns.map(function (n) { return fr(n, d); }).join(', ') + '?', fr(big, d), ns.filter(function (n) { return n !== big; }).map(function (n) { return fr(n, d); }),
      'The parts are the same size, so the fraction with the most parts, ' + fr(big, d) + ', is farthest from 0.', ['All the fractions have ' + d + ' equal parts.', 'The one with the biggest top number is farthest from 0.', fr(big, d) + ' is farthest to the right.']);
  }
  function nlMixed() {
    var d = rnd(3, 8), k = rnd(1, d - 1), n = d + k;
    return make('nl-mixed', 'A number line from 0 to 2 has ' + d + ' equal parts between each whole number. What mixed number is at the mark ' + n + ' marks to the right of 0?', '1 ' + fr(k, d),
      [fr(k, d), '1 ' + fr(d - k, d), '2 ' + fr(k, d), '1 ' + fr(k, d + 1)].filter(function (x) { return x !== '1 ' + fr(k, d); }),
      'The first ' + d + ' marks reach 1. ' + k + ' more marks go past 1, so the point is at 1 ' + fr(k, d) + '.', ['Each whole number has ' + d + ' parts, so mark ' + d + ' is 1.', n + ' − ' + d + ' = ' + k + ' marks past 1.', 'The mixed number is 1 ' + fr(k, d) + '.']);
  }
  def('fractions-number-line', [nlMark, nlWhere, nlParts, nlWhole, nlCloser, nlHalf, nlRight, nlMixed]);

  // ═══ Comparing Fractions (fractions-compare) ═══════════════════════════════
  function cmpSame() {
    var d = rnd(4, 12), a = rnd(1, d - 1), b = rnd(1, d - 1); if (a === b) throw new Error('same');
    var big = Math.max(a, b);
    return make('cmp-same', 'Which fraction is greater: ' + fr(a, d) + ' or ' + fr(b, d) + '?', fr(big, d), [fr(Math.min(a, b), d), 'They are equal', 'Cannot be determined'],
      'The pieces are the same size, so more pieces is more: ' + fr(big, d) + ' is greater.', ['Both fractions have ' + d + ' equal parts.', 'Compare the top numbers: ' + a + ' and ' + b + '.', fr(big, d) + ' is greater.']);
  }
  function cmpUnit() {
    var x = rnd(2, 9), y = rnd(2, 9); if (x === y) throw new Error('same');
    var small = Math.min(x, y);
    return make('cmp-unit', 'Compare 1/' + x + ' and 1/' + y + '. Which is greater?', '1/' + small, ['1/' + Math.max(x, y), 'They are equal', 'Cannot be determined'],
      'With the same top number, the smaller bottom number means bigger pieces, so 1/' + small + ' is greater.', ['Both have 1 part, but the whole is cut into ' + x + ' and ' + y + ' pieces.', 'Fewer pieces means each piece is bigger.', '1/' + small + ' is greater.']);
  }
  function cmpStory() {
    var d = rnd(6, 12), a = rnd(2, d - 1), b = rnd(1, d - 1); if (a === b) throw new Error('same');
    var n1 = who(), n2 = who(); if (n1 === n2) throw new Error('names');
    var ans = a > b ? n1 : n2;
    return make('cmp-story', 'A pizza is cut into ' + d + ' slices. ' + n1 + ' ate ' + fr(a, d) + ' and ' + n2 + ' ate ' + fr(b, d) + '. Who ate more?', ans, [a > b ? n2 : n1, 'They ate the same amount', 'Cannot tell'],
      'The slices are the same size, so ' + Math.max(a, b) + ' slices is more than ' + Math.min(a, b) + '. ' + ans + ' ate more.', ['The pizza is cut into ' + d + ' equal slices.', 'Compare ' + a + ' and ' + b + '.', ans + ' ate more.']);
  }
  function cmpSymbol() {
    var n = rnd(1, 5), d1 = rnd(n + 1, 10), d2 = rnd(n + 1, 10); if (d1 === d2) throw new Error('same');
    var ans = d1 < d2 ? '>' : '<';
    return make('cmp-symbol', 'Which symbol makes this true? ' + fr(n, d1) + ' ___ ' + fr(n, d2), ans, ['>', '<', '=', 'none of these'].filter(function (x) { return x !== ans; }),
      'Same top number: the fraction with the smaller bottom number has bigger pieces, so it is greater.', ['Both fractions have ' + n + ' piece' + (n === 1 ? '' : 's') + '.', 'The pieces are bigger when the bottom number is smaller.', fr(n, d1) + ' ' + ans + ' ' + fr(n, d2) + '.']);
  }
  function cmpSmallest() {
    var ds = shuffle([2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 3), big = Math.max.apply(null, ds);
    return make('cmp-smallest', 'Which fraction is the smallest: ' + ds.map(function (d) { return '1/' + d; }).join(', ') + '?', '1/' + big, ds.filter(function (d) { return d !== big; }).map(function (d) { return '1/' + d; }).concat(['They are all equal']),
      'Cutting a whole into more pieces makes each piece smaller, so 1/' + big + ' is smallest.', ['Each fraction is 1 piece of a different-sized cut.', 'The most pieces (' + big + ') means the smallest piece.', '1/' + big + ' is the smallest.']);
  }
  function cmpTrue() {
    var d = rnd(4, 12), a = rnd(1, d - 2), b = rnd(a + 1, d - 1);
    return make('cmp-true', 'Which comparison is correct?', fr(a, d) + ' < ' + fr(b, d), [fr(a, d) + ' > ' + fr(b, d), fr(a, d) + ' = ' + fr(b, d), fr(b, d) + ' < ' + fr(a, d)],
      'The parts are the same size, and ' + a + ' is less than ' + b + ', so ' + fr(a, d) + ' < ' + fr(b, d) + '.', ['Both fractions have ' + d + ' equal parts.', 'Compare the top numbers: ' + a + ' is less than ' + b + '.', fr(a, d) + ' < ' + fr(b, d) + '.']);
  }
  function cmpEquiv() {
    var base = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [1, 5]], p = pick(base), m = rnd(2, 4), good = fr(p[0], p[1]) + ' and ' + fr(p[0] * m, p[1] * m), bads = [];
    for (var i = 0; i < 40 && bads.length < 3; i++) {
      var x = rnd(1, 5), y = rnd(x + 1, 9), z = rnd(1, 8), w = rnd(z + 1, 10);
      if (!sameFrac(x, y, z, w) && Math.abs(x * w - y * z) <= 12) { var s = fr(x, y) + ' and ' + fr(z, w); if (bads.indexOf(s) < 0) bads.push(s); }
    }
    return make('cmp-equiv', 'Which pair of fractions are equivalent (equal in value)?', good, bads, 'Multiply the top and bottom of ' + fr(p[0], p[1]) + ' by ' + m + ' to get ' + fr(p[0] * m, p[1] * m) + '.',
      ['Equivalent fractions name the same amount.', 'Multiply (or divide) the top and bottom by the same number.', good + ' match.']);
  }
  function cmpOrder() {
    var n = rnd(1, 5), ds = shuffle([n + 1, n + 2, n + 3, n + 4, n + 5, n + 6]).slice(0, 3), asc = ds.slice().sort(function (a, b) { return b - a; }), show = function (a) { return a.map(function (d) { return fr(n, d); }).join(', '); };
    var perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(function (p) { return show(p.map(function (i) { return asc[i]; })); }).filter(function (s) { return s !== show(asc); });
    return make('cmp-order', 'Order these fractions from least to greatest: ' + show(ds) + '.', show(asc), shuffle(perms).slice(0, 3),
      'Same top number: the bigger the bottom number, the smaller the fraction. Least to greatest is ' + show(asc) + '.', ['All the fractions have ' + n + ' on top.', 'A bigger bottom number means smaller pieces.', 'Order: ' + show(asc) + '.']);
  }
  def('fractions-compare', [cmpSame, cmpUnit, cmpStory, cmpSymbol, cmpSmallest, cmpTrue, cmpEquiv, cmpOrder]);

  // ═══ Fractions & Equivalence (fractions) ═══════════════════════════════════
  function faEquiv() {
    var b = rnd(2, 9), a = rnd(1, b - 1); if (gcd(a, b) !== 1) throw new Error('reduce'); var m = rnd(2, 5), ans = fr(a * m, b * m);
    var wr = [[a * m, b], [a * m, b * m + 1], [a, b * m], [a + m, b + m], [a * m + 1, b * m]].filter(function (x) { return !sameFrac(x[0], x[1], a, b); }).map(function (x) { return fr(x[0], x[1]); });
    return make('fa-equiv', 'Which fraction is equivalent to ' + fr(a, b) + '?', ans, wr, 'Multiply the top and bottom by ' + m + ': ' + fr(a, b) + ' = ' + ans + '.', ['Equivalent fractions come from multiplying the top and bottom by the same number.', a + ' × ' + m + ' = ' + a * m + ' and ' + b + ' × ' + m + ' = ' + b * m + '.', ans + '.']);
  }
  function faAdd() {
    var d = rnd(5, 12), a = rnd(1, d - 3), b = rnd(1, d - a - 1), s = a + b;
    return make('fa-add', 'What is ' + fr(a, d) + ' + ' + fr(b, d) + '?', fr(s, d), [fr(s, 2 * d), fr(s + 1, d), fr(a * b, d), fr(s, d + b)].filter(function (x) { return x !== fr(s, d); }),
      'Add the top numbers and keep the bottom number: ' + a + ' + ' + b + ' = ' + s + ', so ' + fr(s, d) + '.', ['The bottoms are the same (' + d + '), so keep ' + d + '.', 'Add the tops: ' + a + ' + ' + b + ' = ' + s + '.', 'The sum is ' + fr(s, d) + '.']);
  }
  function faSub() {
    var d = rnd(5, 12), a = rnd(3, d - 1), b = rnd(1, a - 1), s = a - b;
    return make('fa-sub', 'What is ' + fr(a, d) + ' − ' + fr(b, d) + '?', fr(s, d), [fr(a + b, d), fr(s, 2 * d), fr(s + 1, d), fr(s, d - b)].filter(function (x) { return x !== fr(s, d); }),
      'Subtract the top numbers and keep the bottom number: ' + a + ' − ' + b + ' = ' + s + '.', ['The bottoms are the same (' + d + '), so keep ' + d + '.', 'Subtract the tops: ' + a + ' − ' + b + ' = ' + s + '.', 'The difference is ' + fr(s, d) + '.']);
  }
  function faNotEquiv() {
    var b = rnd(2, 6), a = rnd(1, b - 1); if (gcd(a, b) !== 1) throw new Error('reduce');
    var ms = shuffle([2, 3, 4, 5, 6]).slice(0, 3), good = ms.map(function (m) { return fr(a * m, b * m); }), cand = [[a * 3 + 1, b * 3], [a * 2, b * 2 + 1], [a + 2, b + 2], [a * 4, b * 4 + 1]].filter(function (x) { return !sameFrac(x[0], x[1], a, b); }), bad = cand[0];
    return make('fa-not-equiv', 'Which fraction is NOT equivalent to ' + fr(a, b) + '?', fr(bad[0], bad[1]), good, fr(bad[0], bad[1]) + ' does not name the same amount as ' + fr(a, b) + '.', ['Equivalent fractions use the same multiplier on top and bottom.', 'Check each choice against ' + fr(a, b) + '.', fr(bad[0], bad[1]) + ' does not match.']);
  }
  function faHundredths() {
    var k = rnd(1, 9), n = who();
    return make('fa-hundredths', n + ' ate ' + k + ' out of 10 equal slices of pizza. Which fraction with a denominator of 100 is equal to the amount ' + n + ' ate?', fr(10 * k, 100), [fr(k, 100), fr(k + 10, 100), fr(11 * k, 100), fr(100 * k, 100)],
      fr(k, 10) + ' = ' + fr(10 * k, 100) + ' because 10 × 10 = 100, so multiply the top by 10 too.', [n + ' ate ' + fr(k, 10) + '.', 'To get 100 on the bottom, multiply by 10.', fr(k, 10) + ' = ' + fr(k * 10, 100) + '.']);
  }
  function faMixedAdd() {
    var d = rnd(3, 8), a = rnd(1, d - 1), b = rnd(1, d - 1), w1 = rnd(1, 4), w2 = rnd(1, 3); if (a + b === d) throw new Error('whole');
    var n1 = who(), n2 = who(); if (n1 === n2) throw new Error('names');
    var tot = (w1 + w2) * d + a + b, ans = mx(tot, d) + ' cups';
    var wr = [[tot + 1, d], [tot - 1, d], [tot + d, d], [tot - d, d]].filter(function (x) { return !sameFrac(x[0], x[1], tot, d) && x[0] > d; }).map(function (x) { return mx(x[0], x[1]) + ' cups'; });
    return make('fa-mixed-add', n1 + ' has ' + w1 + ' and ' + fr(a, d) + ' cups of juice. ' + n2 + ' has ' + w2 + ' and ' + fr(b, d) + ' cups. How much juice do they have together?', ans, wr,
      'Add the whole numbers (' + w1 + ' + ' + w2 + ' = ' + (w1 + w2) + ') and the fractions (' + fr(a, d) + ' + ' + fr(b, d) + ' = ' + fr(a + b, d) + ')' + (a + b > d ? ', then trade ' + fr(d, d) + ' for 1 whole.' : '.'),
      ['Add the whole numbers: ' + w1 + ' + ' + w2 + ' = ' + (w1 + w2) + '.', 'Add the fractions: ' + fr(a, d) + ' + ' + fr(b, d) + ' = ' + fr(a + b, d) + '.', a + b > d ? fr(a + b, d) + ' is more than 1 whole, so the total is ' + ans + '.' : 'Together: ' + ans + '.']);
  }
  function faTimesWhole() {
    var d = rnd(3, 8), a = rnd(2, d - 1), n = rnd(2, 5), tot = n * a; if (tot % d === 0 || tot < d) throw new Error('bad');
    var n1 = who(), ans = mx(tot, d) + ' cups';
    var wr = [[a, d], [tot, d * n], [tot + d, d], [tot - d, d], [a + n, d]].filter(function (x) { return !sameFrac(x[0], x[1], tot, d); }).map(function (x) { return x[0] >= x[1] ? mx(x[0], x[1]) + ' cups' : fr(x[0], x[1]) + ' cups'; });
    return make('fa-times-whole', 'A recipe needs ' + fr(a, d) + ' cup of sugar. If ' + n1 + ' wants to make ' + n + ' batches, how much sugar is needed in all?', ans, wr,
      n + ' × ' + fr(a, d) + ' = ' + fr(tot, d) + ', which is ' + ans + '.', ['Multiply the top number by ' + n + ': ' + n + ' × ' + a + ' = ' + tot + '.', 'Keep the bottom number ' + d + ': ' + fr(tot, d) + '.', fr(tot, d) + ' = ' + ans + '.']);
  }
  def('fractions', [faEquiv, faAdd, faSub, faNotEquiv, faHundredths, faMixedAdd, faTimesWhole, cmpTrue]);

  // ═══ Decimals & Money (decimals) ═══════════════════════════════════════════
  function cents(c) { return '$' + (c / 100).toFixed(2); }
  function dec(h) { var s = (h / 100).toFixed(2); return s.replace(/0+$/, '').replace(/\.$/, ''); }   // hundredths -> "2.15", "3.6", "5"
  function decTenths() {
    var k = rnd(1, 9);
    return make('dec-tenths', 'What decimal represents ' + k + ' TENTHS?', '0.' + k, ['0.0' + k, k + '.0', k + '0.0'], k + ' tenths is ' + k + '/10, which is written 0.' + k + '.', ['One tenth is 0.1.', k + ' tenths is ' + k + ' of those.', 'So it is 0.' + k + '.']);
  }
  function decGreater() {
    var t = rnd(2, 9), y = rnd(11, 99); if (y % 10 === 0 || y === t * 10) throw new Error('tie');
    var x = '0.' + t, z = '0.' + y, bigX = t * 10 > y;
    return make('dec-greater', 'Which decimal is GREATER: ' + x + ' or ' + z + '?', (bigX ? x : z) + ' is greater', [(bigX ? z : x) + ' is greater', 'They are equal', 'Cannot be determined'],
      'Write ' + x + ' as 0.' + t + '0 to compare: ' + (t * 10) + ' hundredths and ' + y + ' hundredths.', ['Give both decimals the same number of places: ' + x + ' = 0.' + t + '0.', 'Compare ' + (t * 10) + ' and ' + y + ' hundredths.', (bigX ? x : z) + ' is greater.']);
  }
  function decMoneyAdd() {
    var a = rnd(200, 900) + rnd(0, 99) * 0, ca = rnd(150, 899), cb = rnd(110, 480), n = who(), s = ca + cb;
    return make('dec-money-add', n + ' has ' + cents(ca) + '. ' + n + ' earns ' + cents(cb) + ' more. How much money does ' + n + ' have in all?', cents(s), [cents(s - 10), cents(s + 10), cents(s - 100), cents(s + 100)],
      cents(ca) + ' + ' + cents(cb) + ' = ' + cents(s) + '.', ['Line up the decimal points.', 'Add the cents, then the dollars, regrouping when needed.', 'The total is ' + cents(s) + '.']);
  }
  var DEC_FR = [['0.25', '1/4'], ['0.5', '1/2'], ['0.75', '3/4'], ['0.2', '1/5'], ['0.4', '2/5'], ['0.6', '3/5'], ['0.8', '4/5'], ['0.1', '1/10'], ['0.3', '3/10'], ['0.7', '7/10'], ['0.9', '9/10']];
  function decFraction() {
    var p = pick(DEC_FR), others = DEC_FR.filter(function (x) { return x[0] !== p[0]; }).map(function (x) { return x[1]; });
    return make('dec-fraction', 'Which fraction is equal to ' + p[0] + '?', p[1], shuffle(others).slice(0, 3).concat(['25/10']), p[0] + ' = ' + p[1] + '.', ['Say the decimal as a fraction: ' + p[0] + ' is ' + (p[0].length === 3 ? 'tenths' : 'hundredths') + '.', 'Simplify if you can.', p[0] + ' = ' + p[1] + '.']);
  }
  function decAdd() {
    var a = rnd(110, 990), b = rnd(110, 990); if (a % 100 === 0 && b % 100 === 0) throw new Error('both whole'); var s = a + b;
    return make('dec-add', 'What is ' + dec(a) + ' + ' + dec(b) + '?', dec(s), [dec(s + 10), dec(s - 10), dec(s + 100), dec(s - 1)], dec(a) + ' + ' + dec(b) + ' = ' + dec(s) + '.',
      ['Line up the decimal points (add zeros if it helps).', 'Add from the right, regrouping when needed.', 'The sum is ' + dec(s) + '.']);
  }
  function decChange() {
    var W = pick([5, 10, 20]), p = rnd(150, W * 100 - 120), n = who(), ans = W * 100 - p;
    return make('dec-change', n + ' has $' + W + '.00. ' + n + ' buys a book for ' + cents(p) + '. How much CHANGE does ' + n + ' get?', cents(ans), [cents(ans + 10), cents(ans - 10), cents(ans + 100), cents(ans - 100)],
      '$' + W + '.00 − ' + cents(p) + ' = ' + cents(ans) + '.', ['Subtract the price from the money: $' + W + '.00 − ' + cents(p) + '.', 'Regroup across the decimal point carefully.', 'The change is ' + cents(ans) + '.']);
  }
  function decHundredths() {
    var w = rnd(1, 9), k = rnd(1, 9);
    return make('dec-hundredths', 'Which decimal shows ' + w + ' AND ' + k + ' HUNDREDTHS?', w + '.0' + k, [w + '.' + k, w + '' + k + '.0', '0.' + w + k], 'The ' + w + ' is the whole number. ' + k + ' hundredths goes two places after the decimal point: ' + w + '.0' + k + '.',
      ['The whole number goes before the decimal point: ' + w + '.', 'Hundredths are the second place after the point.', 'Write ' + w + '.0' + k + '.']);
  }
  function decTotal() {
    var a = rnd(89, 299), b = rnd(89, 299), c = rnd(59, 199), s = a + b + c;
    return make('dec-total', 'A store sells 3 items for ' + cents(a) + ', ' + cents(b) + ', and ' + cents(c) + '. What is the TOTAL cost?', cents(s), [cents(s + 10), cents(s - 10), cents(s + 100), cents(s - 100)],
      cents(a) + ' + ' + cents(b) + ' + ' + cents(c) + ' = ' + cents(s) + '.', ['Line up the decimal points.', 'Add the cents, then the dollars.', 'The total is ' + cents(s) + '.']);
  }
  def('decimals', [decTenths, decGreater, decMoneyAdd, decFraction, decAdd, decChange, decHundredths, decTotal]);

  // ═══ Clock and measurement helpers ═════════════════════════════════════════
  function clock(m) { m = ((m % 1440) + 1440) % 1440; var h = Math.floor(m / 60), mm = m % 60; return ((h % 12) || 12) + ':' + (mm < 10 ? '0' : '') + mm + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function dur(m) { var h = Math.floor(m / 60), r = m % 60, o = []; if (h) o.push(h + ' hour' + (h === 1 ? '' : 's')); if (r) o.push(r + ' minutes'); return o.join(' '); }
  function five(lo, hi) { return 5 * rnd(Math.ceil(lo / 5), Math.floor(hi / 5)); }
  function durWrong(L) { return [L + 15, L - 15, L + 30, L - 30, L + 60, L - 60, L + 10, L - 10].filter(function (x) { return x > 0 && x !== L; }).map(dur); }
  function clockWrong(T) { return [T + 15, T - 15, T + 30, T - 30, T + 60, T - 60, T + 10, T - 10].map(clock); }

  // ═══ Time & Measurement (measurement) ══════════════════════════════════════
  function msTime() {
    var t = five(480, 900), L = five(35, 215); if (L % 60 === 0) throw new Error('whole');
    return make('ms-time', 'A movie starts at ' + clock(t) + ' and ends at ' + clock(t + L) + '. How long is the movie?', dur(L), durWrong(L), 'From ' + clock(t) + ' to ' + clock(t + L) + ' is ' + dur(L) + '.',
      ['Count up to the next hour from ' + clock(t) + '.', 'Then count the hours and minutes after that.', 'The movie is ' + dur(L) + ' long.']);
  }
  function msFeet() {
    var n = rnd(2, 9);
    return make('ms-feet', 'How many INCHES are in ' + n + ' feet?', n * 12 + ' inches', [10 * n + ' inches', 12 * (n + 1) + ' inches', 12 * (n - 1) + ' inches', 12 + n + ' inches'], 'There are 12 inches in 1 foot. ' + n + ' × 12 = ' + n * 12 + '.',
      ['1 foot = 12 inches.', 'Multiply: ' + n + ' × 12.', n + ' feet = ' + n * 12 + ' inches.']);
  }
  function msEnd() {
    var t = five(450, 780), L = five(75, 255); if (L % 60 === 0) throw new Error('whole');
    return make('ms-end', 'A recipe takes ' + dur(L) + '. You start at ' + clock(t) + '. What time will it be done?', clock(t + L), clockWrong(t + L), 'Add ' + dur(L) + ' to ' + clock(t) + ' to get ' + clock(t + L) + '.',
      ['Add the hours first: ' + clock(t + Math.floor(L / 60) * 60) + '.', 'Then add the minutes: ' + (L % 60) + '.', 'It will be done at ' + clock(t + L) + '.']);
  }
  function msOunces() {
    var p = rnd(2, 6), o = rnd(1, 15), r = 16 * p + o;
    return make('ms-ounces', 'A bag weighs ' + p + ' pounds and ' + o + ' ounces. How many OUNCES is that in all?', r + ' ounces', [10 * p + o + ' ounces', 16 * p + ' ounces', 12 * p + o + ' ounces', 16 * p + o + 16 + ' ounces'],
      'There are 16 ounces in 1 pound. ' + p + ' × 16 = ' + 16 * p + ', plus ' + o + ' is ' + r + '.', ['1 pound = 16 ounces.', p + ' × 16 = ' + 16 * p + '.', 'Add the extra ounces: ' + 16 * p + ' + ' + o + ' = ' + r + '.']);
  }
  function one(u) { return u === 'feet' ? 'foot' : u.replace(/s$/, ''); }
  var CONV = [['gallons', 'quarts', 4, 2, 5], ['quarts', 'pints', 2, 3, 9], ['pints', 'cups', 2, 3, 9], ['yards', 'feet', 3, 2, 9], ['feet', 'inches', 12, 2, 9], ['meters', 'centimeters', 100, 2, 9], ['kilograms', 'grams', 1000, 2, 9], ['liters', 'milliliters', 1000, 2, 9], ['pounds', 'ounces', 16, 2, 9]];
  function msConvert() {
    var c = pick(CONV), n = rnd(c[3], c[4]), r = n * c[2];
    return make('ms-convert', 'How many ' + c[1].toUpperCase() + ' are in ' + n + ' ' + c[0] + '?', r + ' ' + c[1], [n * c[2] * 10 + ' ' + c[1], n + c[2] + ' ' + c[1], r + c[2] + ' ' + c[1], r - c[2] + ' ' + c[1], (r % 10 === 0 ? r / 10 : r + 5) + ' ' + c[1]],
      '1 ' + one(c[0]) + ' = ' + c[2] + ' ' + c[1] + '. ' + n + ' × ' + c[2] + ' = ' + r + '.', ['1 ' + one(c[0]) + ' is ' + c[2] + ' ' + c[1] + '.', 'Multiply: ' + n + ' × ' + c[2] + '.', 'The answer is ' + r + ' ' + c[1] + '.']);
  }
  function msBefore() {
    var s = five(420, 500), L = five(35, 125), n = who(); if (L % 60 === 0) throw new Error('whole');
    return make('ms-before', 'School starts at ' + clock(s) + '. ' + n + ' wakes up ' + dur(L) + ' BEFORE school. What time does ' + n + ' wake up?', clock(s - L), clockWrong(s - L), 'Go back ' + dur(L) + ' from ' + clock(s) + ' to ' + clock(s - L) + '.',
      ['Back up the hours first: ' + clock(s - Math.floor(L / 60) * 60) + '.', 'Then back up the minutes: ' + (L % 60) + '.', 'The wake-up time is ' + clock(s - L) + '.']);
  }
  function msPlank() {
    var f = rnd(3, 9), i = rnd(1, 11), r = 12 * f + i;
    return make('ms-plank', 'A plank of wood is ' + f + ' feet ' + i + ' inches long. How many INCHES is that in all?', r + ' inches', [12 * f + ' inches', 10 * f + i + ' inches', r + 12 + ' inches', r - 12 + ' inches'], f + ' × 12 = ' + 12 * f + ', plus ' + i + ' is ' + r + '.',
      ['1 foot = 12 inches.', f + ' × 12 = ' + 12 * f + '.', 'Add the extra inches: ' + 12 * f + ' + ' + i + ' = ' + r + '.']);
  }
  function inchText(T) {
    var forms = [T + ' inches'];
    if (T % 12 === 0) forms.push(T / 12 + ' feet');
    if (T % 36 === 0) forms.push(T / 36 + (T === 36 ? ' yard' : ' yards'));
    if (T % 12 === 0 && T > 36 && T % 36 !== 0) forms.push(Math.floor(T / 36) + ' yard' + (T >= 72 ? 's' : '') + ' ' + (T % 36) / 12 + ((T % 36) / 12 === 1 ? ' foot' : ' feet'));
    return pick(forms);
  }
  function msLongest() {
    var pool = shuffle([24, 30, 36, 42, 48, 54, 60, 66, 72, 84, 96, 108]).slice(0, 4), big = Math.max.apply(null, pool), texts = pool.map(inchText), ans = texts[pool.indexOf(big)];
    return make('ms-longest', 'Which measurement is the LONGEST?', ans, texts.filter(function (t, i) { return pool[i] !== big; }), 'Change every length to inches to compare. The longest is ' + big + ' inches, which is ' + ans + '.',
      ['Use inches for every choice (1 foot = 12 inches, 1 yard = 36 inches).', 'Compare the numbers of inches.', ans + ' is the longest.']);
  }
  def('measurement', [msTime, msFeet, msEnd, msOunces, msConvert, msBefore, msPlank, msLongest]);

  // ═══ Elapsed Time (time-elapsed) ═══════════════════════════════════════════
  function teElapsed() {
    var t = five(420, 840), L = five(35, 245), thing = pick(['school field trip', 'concert', 'soccer game', 'art class']); if (L % 60 === 0) throw new Error('whole');
    return make('te-elapsed', 'A ' + thing + ' starts at ' + clock(t) + ' and ends at ' + clock(t + L) + '. How long is the ' + thing + '?', dur(L), durWrong(L), 'From ' + clock(t) + ' to ' + clock(t + L) + ' is ' + dur(L) + '.',
      ['Count to the next hour, then add the hours, then the leftover minutes.', 'Add the parts together.', 'The elapsed time is ' + dur(L) + '.']);
  }
  function teEndTime() {
    var t = five(480, 900), L = five(65, 215);
    return make('te-end', 'A movie starts at ' + clock(t) + ' and is ' + dur(L) + ' long. What time does it end?', clock(t + L), clockWrong(t + L), 'Add ' + dur(L) + ' to ' + clock(t) + ' to get ' + clock(t + L) + '.',
      ['Add the hours: ' + clock(t + Math.floor(L / 60) * 60) + '.', 'Add the minutes: ' + (L % 60 || 0) + '.', 'The movie ends at ' + clock(t + L) + '.']);
  }
  function teAfter() {
    var t = five(840, 1000), m = five(20, 55), n = who();
    return make('te-after', n + ' began reading at ' + clock(t) + ' and read for ' + m + ' minutes. What time did ' + n + ' stop reading?', clock(t + m), clockWrong(t + m), clock(t) + ' plus ' + m + ' minutes is ' + clock(t + m) + '.',
      ['Start at ' + clock(t) + '.', 'Count forward ' + m + ' minutes.', 'The reading stopped at ' + clock(t + m) + '.']);
  }
  function teAcross() {
    var a = five(360, 540), b = five(960, 1200), L = b - a;
    return make('te-across', 'The beach opened at ' + clock(a) + ' and closed at ' + clock(b) + '. How long was the beach open?', dur(L), durWrong(L), 'From ' + clock(a) + ' to ' + clock(b) + ' is ' + dur(L) + '.',
      ['Count from ' + clock(a) + ' to noon.', 'Then count from noon to ' + clock(b) + '.', 'Add the two parts: ' + dur(L) + '.']);
  }
  function teShort() {
    var t = five(480, 900), L = five(15, 55);
    return make('te-short', 'A bus left the stop at ' + clock(t) + ' and arrived at ' + clock(t + L) + '. How long was the ride?', L + ' minutes', [L + 10 + ' minutes', L - 10 + ' minutes', L + 5 + ' minutes', L - 5 + ' minutes'], 'From ' + clock(t) + ' to ' + clock(t + L) + ' is ' + L + ' minutes.',
      ['Both times are in the same hour or next hour.', 'Count the minutes from ' + clock(t) + ' to ' + clock(t + L) + '.', 'The ride was ' + L + ' minutes.']);
  }
  function teBreak() {
    var t = five(780, 900), L = five(90, 210), k = five(10, 30); if (L % 60 === 0) throw new Error('whole');
    return make('te-break', 'Practice started at ' + clock(t) + ' and ended at ' + clock(t + L) + '. If there was a ' + k + '-minute break, how long was the actual practice time?', dur(L - k), [dur(L), dur(L + k), dur(L - 2 * k), dur(L - k + 15)].filter(function (x) { return x !== dur(L - k); }),
      'The whole time was ' + dur(L) + '. Take away the ' + k + '-minute break: ' + dur(L - k) + '.', ['Find the total time: ' + dur(L) + '.', 'Subtract the break of ' + k + ' minutes.', 'Actual practice was ' + dur(L - k) + '.']);
  }
  function teLeave() {
    var t = five(540, 720), m = five(15, 50);
    return make('te-leave', 'It takes ' + m + ' minutes to drive to the aquarium. To arrive by ' + clock(t) + ', what is the latest time to leave?', clock(t - m), clockWrong(t - m).concat([clock(t + m)]), 'Count back ' + m + ' minutes from ' + clock(t) + ' to ' + clock(t - m) + '.',
      ['Work backward from the arrival time.', 'Subtract ' + m + ' minutes from ' + clock(t) + '.', 'Leave by ' + clock(t - m) + '.']);
  }
  function teLater() {
    var t = five(480, 900), L = five(75, 205);
    return make('te-later', 'What time is it ' + dur(L) + ' after ' + clock(t) + '?', clock(t + L), clockWrong(t + L), clock(t) + ' plus ' + dur(L) + ' is ' + clock(t + L) + '.', ['Add the hours to ' + clock(t) + '.', 'Then add the minutes.', 'The time is ' + clock(t + L) + '.']);
  }
  def('time-elapsed', [teElapsed, teEndTime, teAfter, teAcross, teShort, teBreak, teLeave, teLater]);

  // ═══ Lines, Angles and Shapes (geometry-shapes) and Angles & Lines (angles) ═
  function angleKind(d) { return d < 90 ? 'Acute' : d === 90 ? 'Right' : d < 180 ? 'Obtuse' : 'Straight'; }
  function gsAngleType() {
    var d = pick([rnd(3, 17) * 5, 90, rnd(19, 35) * 5, 180]), k = angleKind(d);
    return make('gs-angle-type', 'An angle measures ' + d + '°. Which type of angle is this?', k, ['Acute', 'Right', 'Obtuse', 'Straight'].filter(function (x) { return x !== k; }),
      k === 'Acute' ? 'Less than 90° is acute.' : k === 'Right' ? 'Exactly 90° is a right angle.' : k === 'Obtuse' ? 'More than 90° but less than 180° is obtuse.' : 'Exactly 180° is a straight angle.',
      ['Compare ' + d + '° with 90°.', 'Acute is less than 90°, right is 90°, obtuse is between 90° and 180°, straight is 180°.', d + '° is ' + k.toLowerCase() + '.']);
  }
  function anMeasure() {
    var kind = pick(['Acute', 'Right', 'Obtuse']), ex = { Acute: rnd(3, 17) * 5, Right: 90, Obtuse: rnd(19, 35) * 5 }, others = { Acute: [90, rnd(19, 35) * 5, 180], Right: [rnd(3, 17) * 5, rnd(19, 35) * 5, 180], Obtuse: [rnd(3, 17) * 5, 90, 180] };
    return make('an-measure', 'Which angle measure describes ' + (kind === 'Acute' ? 'an' : kind === 'Obtuse' ? 'an' : 'a') + ' ' + kind.toUpperCase() + ' angle?', ex[kind] + '°', others[kind].map(function (x) { return x + '°'; }),
      kind === 'Acute' ? 'Acute angles are less than 90°.' : kind === 'Right' ? 'A right angle is exactly 90°.' : 'Obtuse angles are between 90° and 180°.', ['Remember: acute < 90°, right = 90°, obtuse is between 90° and 180°.', 'Check each choice.', ex[kind] + '° is ' + kind.toLowerCase() + '.']);
  }
  function gsTriangle() {
    var kind = pick(['Equilateral', 'Isosceles', 'Scalene']), x, y, z;
    if (kind === 'Equilateral') { x = y = z = rnd(3, 12); }
    else if (kind === 'Isosceles') { x = y = rnd(4, 12); z = rnd(2, 2 * x - 1); if (z === x) throw new Error('equilateral'); }
    else { x = rnd(3, 12); y = rnd(3, 12); z = rnd(3, 12); if (x === y || y === z || x === z || x + y <= z || x + z <= y || y + z <= x) throw new Error('bad'); }
    var sides = shuffle([x, y, z]);
    return make('gs-triangle', 'A triangle has sides of ' + sides[0] + ' cm, ' + sides[1] + ' cm, and ' + sides[2] + ' cm. What type of triangle is it?', kind, ['Equilateral', 'Isosceles', 'Scalene', 'Quadrilateral'].filter(function (t) { return t !== kind; }),
      kind === 'Equilateral' ? 'All three sides are equal.' : kind === 'Isosceles' ? 'Exactly two sides are equal.' : 'No sides are equal.', ['Compare the side lengths.', 'Equilateral: all equal. Isosceles: exactly two equal. Scalene: none equal.', 'It is ' + kind.toLowerCase() + '.']);
  }
  var SYM = [['square', 4], ['rectangle (that is not a square)', 2], ['equilateral triangle', 3], ['regular pentagon', 5], ['regular hexagon', 6], ['regular octagon', 8]];
  function gsSymmetry() {
    var s = pick(SYM), n = s[1];
    return make('gs-symmetry', 'How many lines of symmetry does a ' + s[0] + ' have?', n, [1, 2, 3, 4, 5, 6, 8].filter(function (x) { return x !== n; }), 'A ' + s[0] + ' can be folded in half exactly ' + n + ' way' + (n === 1 ? '' : 's') + '.',
      ['A line of symmetry splits a shape into two matching halves.', 'Picture folding the ' + s[0] + ' so the halves match.', 'There are ' + n + ' lines of symmetry.']);
  }
  var QUAD = [['has exactly one pair of parallel sides', 'Trapezoid'], ['has 4 equal sides and 4 right angles', 'Square'], ['has 4 right angles, but its sides are not all the same length', 'Rectangle'], ['has two pairs of parallel sides but no right angles', 'Parallelogram']];
  function gsQuad() {
    var q = pick(QUAD);
    return make('gs-quad', 'Which quadrilateral ' + q[0] + '?', q[1], ['Trapezoid', 'Square', 'Rectangle', 'Parallelogram'].filter(function (x) { return x !== q[1]; }), 'A ' + q[1].toLowerCase() + ' is the quadrilateral that ' + q[0] + '.',
      ['A quadrilateral has 4 sides.', 'Match the clue to each shape.', 'The ' + q[1].toLowerCase() + ' ' + q[0] + '.']);
  }
  var POLY = [['triangle', 3], ['pentagon', 5], ['hexagon', 6], ['heptagon', 7], ['octagon', 8], ['nonagon', 9], ['decagon', 10]];
  function gsPoly() {
    var p = pick(POLY.slice(1)), forward = Math.random() < 0.5;
    if (forward) return make('gs-poly', 'How many sides does a ' + p[0] + ' have?', p[1], [3, 4, 5, 6, 7, 8, 9, 10, 12].filter(function (x) { return x !== p[1]; }), 'A ' + p[0] + ' is a polygon with ' + p[1] + ' sides.', ['The name tells the number of sides.', 'Penta = 5, hexa = 6, hepta = 7, octa = 8, nona = 9, deca = 10.', 'A ' + p[0] + ' has ' + p[1] + ' sides.']);
    return make('gs-poly', 'Which polygon has ' + p[1] + ' sides?', cap(p[0]), POLY.filter(function (x) { return x[0] !== p[0]; }).map(function (x) { return cap(x[0]); }), 'A polygon with ' + p[1] + ' sides is a ' + p[0] + '.', ['Count: ' + p[1] + ' sides.', 'Match the number to the name.', 'It is a ' + p[0] + '.']);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function gsNotPolygon() {
    var ans = pick(['Circle', 'Oval']);
    return make('gs-not-polygon', 'Which shape is NOT a polygon?', ans, shuffle(['Hexagon', 'Pentagon', 'Octagon', 'Triangle', 'Rectangle']).slice(0, 3), 'A polygon is made only of straight sides. A ' + ans.toLowerCase() + ' has a curved side.',
      ['A polygon has only straight sides and is closed.', 'Look for a shape with a curve.', 'The ' + ans.toLowerCase() + ' is not a polygon.']);
  }
  var TERMS = [['Parallel lines', 'two lines that never meet, no matter how far they go'], ['Perpendicular lines', 'two lines that meet to form a square corner (90°)'], ['A ray', 'a part of a line that starts at one point and goes on forever in one direction'],
    ['A line segment', 'a part of a line that has two endpoints'], ['A line', 'a straight path that goes on forever in both directions']];
  function gsTerm() {
    var t = pick(TERMS);
    return make('gs-term', 'Which term describes ' + t[1] + '?', t[0], shuffle(TERMS.filter(function (x) { return x[0] !== t[0]; })).slice(0, 3).map(function (x) { return x[0]; }), 'The term for ' + t[1] + ' is "' + t[0].toLowerCase() + '".',
      ['Think about what the words mean.', 'Compare the clue with each choice.', t[0] + ' is the answer.']);
  }
  function gsSupp() {
    var a = rnd(2, 17) * 10 + pick([0, 5]), r = 180 - a;
    return make('gs-supp', 'Two angles together form a straight line. One angle measures ' + a + '°. What does the OTHER angle measure?', r + '°', [90 - a > 0 ? 90 - a + '°' : a + 90 + '°', a + '°', r + 10 + '°', r - 10 + '°'], 'A straight line is 180°. ' + '180° − ' + a + '° = ' + r + '°.',
      ['A straight line measures 180°.', 'Subtract the angle you know: 180° − ' + a + '°.', 'The other angle is ' + r + '°.']);
  }
  function anTriangle() {
    var a = rnd(3, 11) * 5, b = rnd(3, 11) * 5, r = 180 - a - b; if (r < 15) throw new Error('small');
    return make('an-triangle', 'A triangle has angles of ' + a + '° and ' + b + '°. What is the measure of the THIRD angle?', r + '°', [180 - a + '°', a + b + '°', r + 10 + '°', r - 10 + '°'], 'The angles of a triangle add up to 180°. 180° − ' + a + '° − ' + b + '° = ' + r + '°.',
      ['The three angles of a triangle add up to 180°.', 'Add the two you know: ' + a + '° + ' + b + '° = ' + (a + b) + '°.', '180° − ' + (a + b) + '° = ' + r + '°.']);
  }
  function anRightTriangle() {
    var a = rnd(2, 16) * 5, r = 90 - a;
    return make('an-right-triangle', 'A right triangle has one 90° angle and one ' + a + '° angle. What is the measure of the THIRD angle?', r + '°', [a + '°', 180 - a + '°', 90 + a + '°', r + 10 + '°'], 'The angles of a triangle add up to 180°. 180° − 90° − ' + a + '° = ' + r + '°.',
      ['The three angles of a triangle add up to 180°.', '90° + ' + a + '° = ' + (90 + a) + '°.', '180° − ' + (90 + a) + '° = ' + r + '°.']);
  }
  function anComplement() {
    var a = rnd(2, 16) * 5, r = 90 - a;
    return make('an-complement', 'Two angles together make a right angle (90°). One angle measures ' + a + '°. What is the other angle?', r + '°', [a + '°', 180 - a + '°', 90 + a + '°', r + 10 + '°'], 'A right angle is 90°. 90° − ' + a + '° = ' + r + '°.',
      ['A right angle measures 90°.', 'Subtract the angle you know: 90° − ' + a + '°.', 'The other angle is ' + r + '°.']);
  }
  def('geometry-shapes', [gsAngleType, gsTriangle, gsSymmetry, gsQuad, gsPoly, gsNotPolygon, gsTerm, gsSupp]);
  def('angles', [gsAngleType, anMeasure, gsTerm, gsTerm, gsSupp, anTriangle, anRightTriangle, anComplement]);

  // ═══ Perimeter and Area (perimeter-grade3, area-square-units, area-perimeter) ═
  var UNITS = [['meters', 'meter'], ['feet', 'foot'], ['yards', 'yard'], ['inches', 'inch'], ['centimeters', 'centimeter']];
  var THINGS = ['swimming pool', 'garden', 'playground', 'rug', 'classroom floor', 'poster'];
  function pmRect() {
    var l = rnd(6, 20), w = rnd(3, l - 1), u = pick(UNITS), th = pick(THINGS), p = 2 * (l + w);
    return make('pm-rect', 'A rectangular ' + th + ' is ' + l + ' ' + u[0] + ' long and ' + w + ' ' + u[0] + ' wide. What is the perimeter of the ' + th + '?', p + ' ' + u[0], near(p, [l + w, l * w, 2 * l + w, l + 2 * w]).map(function (x) { return x + ' ' + u[0]; }),
      'Perimeter = 2 × (length + width) = 2 × (' + l + ' + ' + w + ') = ' + p + '.', ['Add the length and width: ' + l + ' + ' + w + ' = ' + (l + w) + '.', 'A rectangle has two of each, so double it: 2 × ' + (l + w) + '.', 'The perimeter is ' + p + ' ' + u[0] + '.']);
  }
  function pmFence() {
    var l = rnd(10, 30), w = rnd(6, l - 1), n = who(), p = 2 * (l + w);
    return make('pm-rect', n + ' wants to put a fence around a rectangular yard that is ' + l + ' feet long and ' + w + ' feet wide. How much fence is needed?', p + ' feet', near(p, [l + w, l * w, 2 * l + w]).map(function (x) { return x + ' feet'; }),
      'The fence goes all the way around: 2 × (' + l + ' + ' + w + ') = ' + p + ' feet.', ['The fence covers the perimeter.', 'Add length and width, then double: 2 × (' + l + ' + ' + w + ').', n + ' needs ' + p + ' feet.']);
  }
  function pmSquare() {
    var s = rnd(3, 15), u = pick(UNITS), th = pick(['sandbox', 'patio', 'picture frame', 'game board']), p = 4 * s;
    return make('pm-square', 'A square ' + th + ' has sides of ' + s + ' ' + u[0] + ' each. What is its perimeter?', p + ' ' + u[0], near(p, [2 * s, s * s, 3 * s]).map(function (x) { return x + ' ' + u[0]; }), 'A square has 4 equal sides: 4 × ' + s + ' = ' + p + '.',
      ['A square has 4 equal sides.', 'Multiply: 4 × ' + s + '.', 'The perimeter is ' + p + ' ' + u[0] + '.']);
  }
  function pmTriangle() {
    var a = rnd(3, 12), b = rnd(3, 12), c = rnd(3, 12); if (a + b <= c || a + c <= b || b + c <= a) throw new Error('bad'); var p = a + b + c;
    return make('pm-tri', 'A triangle has sides of ' + a + ' cm, ' + b + ' cm, and ' + c + ' cm. What is its perimeter?', p + ' cm', near(p, [a + b, 2 * (a + b)]).map(function (x) { return x + ' cm'; }), 'Add all three sides: ' + a + ' + ' + b + ' + ' + c + ' = ' + p + '.',
      ['Perimeter is the distance around.', 'Add all three sides.', a + ' + ' + b + ' + ' + c + ' = ' + p + '.']);
  }
  function pmMissing() {
    var l = rnd(6, 15), w = rnd(2, l - 1), P = 2 * (l + w);
    return make('pm-missing', 'A rectangle has a perimeter of ' + P + ' inches and a width of ' + w + ' inches. What is its length?', l + ' inches', near(l, [P - w, P / 2, P - 2 * w]).map(function (x) { return x + ' inches'; }),
      'Half of the perimeter is length + width = ' + P / 2 + '. Subtract the width: ' + P / 2 + ' − ' + w + ' = ' + l + '.', ['Half the perimeter is length + width: ' + P + ' ÷ 2 = ' + P / 2 + '.', 'Subtract the width: ' + P / 2 + ' − ' + w + '.', 'The length is ' + l + ' inches.']);
  }
  function pmList() {
    var s = [rnd(3, 9), rnd(3, 9), rnd(3, 9), rnd(3, 9), rnd(3, 9)], p = s.reduce(function (a, b) { return a + b; }, 0);
    return make('pm-list', 'A shape has these side lengths: ' + s.slice(0, 4).join(', ') + ', and ' + s[4] + '. What is its perimeter?', p, near(p, [p - s[4], p - s[0], s[0] * 5]), 'Add every side: ' + s.join(' + ') + ' = ' + p + '.', ['Perimeter is the sum of all the sides.', 'Add the five lengths: ' + s.join(' + ') + '.', 'The perimeter is ' + p + '.']);
  }
  function pmRegular() {
    var sh = pick([['pentagon', 5], ['hexagon', 6], ['octagon', 8]]), s = rnd(3, 12), p = sh[1] * s;
    return make('pm-regular', 'A regular ' + sh[0] + ' (' + sh[1] + ' equal sides) has a side length of ' + s + ' cm. What is its perimeter?', p + ' cm', near(p, [sh[1] + s, 2 * s * 2]).map(function (x) { return x + ' cm'; }), sh[1] + ' sides × ' + s + ' cm = ' + p + ' cm.',
      ['All ' + sh[1] + ' sides are equal.', 'Multiply: ' + sh[1] + ' × ' + s + '.', 'The perimeter is ' + p + ' cm.']);
  }
  function pmSquareSide() {
    var s = rnd(3, 15), P = 4 * s, u = pick(UNITS);
    return make('pm-square-side', 'A square has a perimeter of ' + P + ' ' + u[0] + '. What is the length of one side?', s + ' ' + u[0], near(s, [P / 2, P - 4, 2 * s]).map(function (x) { return x + ' ' + u[0]; }), 'A square has 4 equal sides, so one side is ' + P + ' ÷ 4 = ' + s + '.',
      ['A square has 4 equal sides.', 'Divide the perimeter by 4: ' + P + ' ÷ 4.', 'One side is ' + s + ' ' + u[0] + '.']);
  }
  def('perimeter-grade3', [pmRect, pmSquare, pmTriangle, pmMissing, pmFence, pmRegular, pmSquareSide, pmList]);

  function arRect() {
    var l = rnd(3, 12), w = rnd(2, 9), r = l * w;
    return make('ar-prod', 'A rectangle is ' + l + ' units long and ' + w + ' units wide. What is its area?', r + ' square units', near(r, [l + w, 2 * (l + w), r + l]).map(function (x) { return x + ' square units'; }), 'Area = length × width = ' + l + ' × ' + w + ' = ' + r + ' square units.',
      ['Area tells how many unit squares cover the shape.', 'Multiply length × width: ' + l + ' × ' + w + '.', 'The area is ' + r + ' square units.']);
  }
  function arSquare() {
    var s = rnd(3, 12), r = s * s, th = pick(['sandbox', 'patio', 'garden bed', 'game board']);
    return make('ar-square', 'A square ' + th + ' has sides that are each ' + s + ' feet long. What is the area of the ' + th + '?', r + ' square feet', near(r, [4 * s, 2 * s, r + s]).map(function (x) { return x + ' square feet'; }), 'Area of a square = side × side = ' + s + ' × ' + s + ' = ' + r + '.',
      ['A square has equal sides.', 'Multiply side × side: ' + s + ' × ' + s + '.', 'The area is ' + r + ' square feet.']);
  }
  function arRows() {
    var r = rnd(3, 10), c = rnd(4, 12), a = r * c;
    return make('ar-prod', 'A tile floor is covered with unit squares. There are ' + r + ' rows with ' + c + ' squares in each row. What is the area of the floor?', a + ' square units', near(a, [r + c, 2 * (r + c)]).map(function (x) { return x + ' square units'; }), r + ' rows × ' + c + ' squares = ' + a + ' square units.',
      ['Each row has ' + c + ' squares.', 'There are ' + r + ' rows: ' + r + ' × ' + c + '.', 'The area is ' + a + ' square units.']);
  }
  function arGarden() {
    var l = rnd(5, 15), w = rnd(2, 9), a = l * w;
    return make('ar-prod', 'A rectangular garden is ' + l + ' meters long and ' + w + ' meters wide. What is its area?', a + ' square meters', near(a, [l + w, 2 * (l + w), a + l]).map(function (x) { return x + ' square meters'; }), 'Area = ' + l + ' × ' + w + ' = ' + a + ' square meters.',
      ['Area is length times width.', l + ' × ' + w + '.', 'The area is ' + a + ' square meters.']);
  }
  function arCompare() {
    var a = rnd(3, 9), b = rnd(3, 9), c, d, equal = Math.random() < 0.3;
    if (equal) { var f = pick([[2, 12], [3, 8], [4, 6], [2, 18], [3, 12], [4, 9], [6, 8]]); a = f[0]; b = f[1]; var g = pick([[2, 12], [3, 8], [4, 6], [2, 18], [3, 12], [4, 9], [6, 8]].filter(function (x) { return x[0] * x[1] === a * b && x[0] !== a; }).concat([[b, a]])); c = g[0]; d = g[1]; }
    else { c = rnd(3, 9); d = rnd(3, 9); if (a * b === c * d) throw new Error('tie'); }
    var ans = a * b === c * d ? 'They are equal' : a * b > c * d ? 'Rectangle A' : 'Rectangle B';
    return make('ar-compare', 'Rectangle A is ' + a + ' × ' + b + ' and Rectangle B is ' + c + ' × ' + d + '. Which has the greater area?', ans, ['Rectangle A', 'Rectangle B', 'They are equal', 'Cannot tell'].filter(function (x) { return x !== ans; }),
      'A is ' + a + ' × ' + b + ' = ' + a * b + ' and B is ' + c + ' × ' + d + ' = ' + c * d + '.', ['Find the area of A: ' + a + ' × ' + b + ' = ' + a * b + '.', 'Find the area of B: ' + c + ' × ' + d + ' = ' + c * d + '.', ans + '.']);
  }
  function arComposite() {
    var a = rnd(2, 6), b = rnd(3, 7), c = rnd(2, 6), d = rnd(3, 7), r = a * b + c * d;
    return make('ar-composite', 'A shape is made of two rectangles joined together. The first is ' + a + ' × ' + b + ' and the second is ' + c + ' × ' + d + '. What is the total area?', r + ' square units', near(r, [a * b, c * d, (a + c) * (b + d)]).map(function (x) { return x + ' square units'; }),
      a + ' × ' + b + ' = ' + a * b + ' and ' + c + ' × ' + d + ' = ' + c * d + '. Together ' + r + '.', ['Area of the first: ' + a + ' × ' + b + ' = ' + a * b + '.', 'Area of the second: ' + c + ' × ' + d + ' = ' + c * d + '.', 'Add: ' + a * b + ' + ' + c * d + ' = ' + r + '.']);
  }
  function arTiles() {
    var s = rnd(4, 12), n = who(), r = s * s;
    return make('ar-prod', n + ' wants to cover a ' + s + ' × ' + s + ' square with unit tiles. How many tiles are needed?', r, near(r, [4 * s, 2 * s, r + s]), 'Tiles = area = ' + s + ' × ' + s + ' = ' + r + '.', ['Each tile covers 1 square unit.', 'Area = ' + s + ' × ' + s + '.', n + ' needs ' + r + ' tiles.']);
  }
  function arMissing() {
    var l = rnd(4, 15), w = rnd(2, 9), A = l * w;
    return make('ar-missing', 'A rectangle has an area of ' + A + ' square feet and a length of ' + l + ' feet. What is its width?', w + ' feet', near(w, [A - l, l, A / 2 === Math.floor(A / 2) ? A / 2 : w + 3]).map(function (x) { return x + ' feet'; }),
      'Width = area ÷ length = ' + A + ' ÷ ' + l + ' = ' + w + '.', ['Area = length × width.', 'Divide the area by the length: ' + A + ' ÷ ' + l + '.', 'The width is ' + w + ' feet.']);
  }
  def('area-square-units', [arRect, arSquare, arRows, arGarden, arCompare, arComposite, arTiles, arMissing]);

  function apArea() {
    var l = rnd(7, 18), w = rnd(4, l - 1), a = l * w;
    return make('ar-prod', 'A rectangle is ' + l + ' feet long and ' + w + ' feet wide. What is the AREA?', a + ' sq ft', near(a, [2 * (l + w), a + l, a - l]).map(function (x) { return x + ' sq ft'; }), 'Area = ' + l + ' × ' + w + ' = ' + a + ' square feet.',
      ['Area is length × width.', l + ' × ' + w + '.', 'The area is ' + a + ' sq ft.']);
  }
  function apPerim() {
    var l = rnd(8, 20), w = rnd(3, l - 1), p = 2 * (l + w);
    return make('pm-rect', 'What is the PERIMETER of a rectangle that is ' + l + ' cm long and ' + w + ' cm wide?', p + ' cm', near(p, [l * w, l + w, 2 * l + w]).map(function (x) { return x + ' cm'; }), 'Perimeter = 2 × (' + l + ' + ' + w + ') = ' + p + ' cm.',
      ['Add length and width: ' + l + ' + ' + w + ' = ' + (l + w) + '.', 'Double it: 2 × ' + (l + w) + '.', 'The perimeter is ' + p + ' cm.']);
  }
  function apSamePerimeter() {
    var s = rnd(10, 16), a = rnd(2, 4), b = s - a, c = rnd(a + 2, Math.floor(s / 2)), d = s - c; if (a * b === c * d) throw new Error('tie');
    if (Math.random() < 0.5) { var ta = a, tb = b; a = c; b = d; c = ta; d = tb; }
    var ans = a * b > c * d ? 'Rectangle A' : 'Rectangle B';
    return make('ap-same-perim', 'Rectangle A is ' + a + ' in. by ' + b + ' in. Rectangle B is ' + c + ' in. by ' + d + ' in. Both have the SAME perimeter. Which has the GREATER area?', ans, ['Rectangle A', 'Rectangle B', 'They have the same area', 'Cannot be determined'].filter(function (x) { return x !== ans; }),
      'A: ' + a + ' × ' + b + ' = ' + a * b + '. B: ' + c + ' × ' + d + ' = ' + c * d + '. ' + ans + ' has the greater area.', ['Both perimeters are ' + 2 * s + ' in.', 'Area of A: ' + a + ' × ' + b + ' = ' + a * b + '. Area of B: ' + c + ' × ' + d + ' = ' + c * d + '.', ans + ' is greater.']);
  }
  function apSquareSide() {
    var s = rnd(4, 14), A = s * s;
    return make('ap-square-side', 'A square has an area of ' + A + ' square feet. What is the length of ONE side?', s + ' feet', near(s, [A / 2 === Math.floor(A / 2) ? A / 2 : s + 3, 4 * s, A - s]).map(function (x) { return x + ' feet'; }), 'A square’s area is side × side. ' + s + ' × ' + s + ' = ' + A + ', so one side is ' + s + '.',
      ['Area of a square = side × side.', 'Find the number that multiplied by itself is ' + A + '.', 'One side is ' + s + ' feet.']);
  }
  function apTimes() {
    var w = rnd(3, 12), k = rnd(2, 5), P = 2 * (w + k * w);
    return make('ap-times', 'The perimeter of a rectangle is ' + P + ' cm. The length is ' + k + ' times the width. What is the WIDTH?', w + ' cm', near(w, [P / (2 * k), P / 4, k * w]).map(function (x) { return x + ' cm'; }),
      'Width + length = ' + P / 2 + ', and the length is ' + k + ' widths, so ' + (k + 1) + ' widths = ' + P / 2 + '. One width is ' + w + '.', ['Half the perimeter is ' + P / 2 + ' (length + width).', 'Length is ' + k + ' widths, so ' + P / 2 + ' is ' + (k + 1) + ' widths.', P / 2 + ' ÷ ' + (k + 1) + ' = ' + w + ' cm.']);
  }
  function apCarpet() {
    var l = rnd(15, 40), w = rnd(10, l - 1), a = l * w;
    return make('ar-prod', 'A classroom floor is ' + l + ' feet long and ' + w + ' feet wide. How many square feet of carpet are needed to cover the entire floor?', a + ' sq ft', near(a, [2 * (l + w), a + 100, a - 50]).map(function (x) { return x + ' sq ft'; }), 'Carpet covers the area: ' + l + ' × ' + w + ' = ' + a + '.',
      ['Covering a floor means finding the area.', l + ' × ' + w + '.', 'The carpet needed is ' + a + ' sq ft.']);
  }
  def('area-perimeter', [apArea, apPerim, pmMissingFeet, apSamePerimeter, apCarpet, pmFenceMeters, apSquareSide, apTimes]);
  function pmMissingFeet() {
    var l = rnd(8, 20), w = rnd(3, l - 1), P = 2 * (l + w);
    return make('pm-missing-feet', 'A garden has a perimeter of ' + P + ' feet and is ' + l + ' feet long. What is the WIDTH?', w + ' feet', near(w, [P - l, P / 2, P / 2 - 2 * w]).map(function (x) { return x + ' feet'; }), 'Half the perimeter is ' + P / 2 + '. Subtract the length: ' + P / 2 + ' − ' + l + ' = ' + w + '.',
      ['Half the perimeter is length + width: ' + P + ' ÷ 2 = ' + P / 2 + '.', 'Subtract the length: ' + P / 2 + ' − ' + l + '.', 'The width is ' + w + ' feet.']);
  }
  function pmFenceMeters() {
    var l = rnd(12, 30), w = rnd(6, l - 1), n = who(), p = 2 * (l + w);
    return make('pm-rect', n + ' wants to put a fence around a rectangular yard that is ' + l + ' meters long and ' + w + ' meters wide. How many meters of fence are needed?', p + ' meters', near(p, [l * w, l + w, 2 * l + w]).map(function (x) { return x + ' meters'; }),
      'The fence goes around the yard: 2 × (' + l + ' + ' + w + ') = ' + p + ' meters.', ['The fence covers the perimeter.', 'Add length and width, then double: 2 × (' + l + ' + ' + w + ').', n + ' needs ' + p + ' meters.']);
  }

  // ── install: each lesson keeps its id and title; its questions are now built fresh on first read (and kept for the page) ──
  MATH_SETS.forEach(function (set) {
    var makers = FRESH[set.id];
    if (!makers) return;
    if (!set.legacyQuestions) set.legacyQuestions = set.questions;   // the old fixed questions, kept for reference
    var cache = null;
    set.fresh = true;   // NOT `dynamic`: these lessons stay on math.html's learning path and in the parent totals
    Object.defineProperty(set, 'questions', { enumerable: true, configurable: true, get: function () { return cache || (cache = collect(makers)); } });
  });
})();
