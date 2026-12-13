#!/usr/bin/env node
// Builds every Grade 4 "new every time" set (public/math-grade4.js) many times and re-derives each correct
// answer from the question text itself, so a generator bug (wrong answer key, two right answers, NaN) is caught
// before a child sees it.   node scripts/test-grade4.js [iterations]
const fs = require('fs'), path = require('path'), vm = require('vm');
const pub = path.join(__dirname, '..', 'public');
const mathData = fs.readFileSync(path.join(pub, 'math-data.js'), 'utf8');
const code = fs.readFileSync(path.join(pub, 'math-grade4.js'), 'utf8');
const ITER = parseInt(process.argv[2], 10) || 300;
const problems = [];
const bad = (set, q, msg) => { if (problems.length < 25) problems.push(`${set} :: "${String(q).replace(/\n/g, ' / ').slice(0, 110)}" — ${msg}`); else if (problems.length === 25) problems.push('…more'); };

// ── independent helpers (deliberately not shared with math-grade4.js) ───────────
const num = s => Number(String(s).replace(/[,$]/g, ''));
const nums = s => (String(s).match(/\d[\d,]*(?:\.\d+)?/g) || []).map(num);
const fmt = n => n.toLocaleString('en-US');
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const roundTo = (n, p) => Math.floor(n / p + 0.5) * p;
const ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function words3(n) { let o = []; if (n >= 100) { o.push(ones[Math.floor(n / 100)] + ' hundred'); n %= 100; } if (n >= 20) o.push(tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '')); else if (n) o.push(ones[n]); return o.join(' '); }
const words = n => { const t = Math.floor(n / 1000), r = n % 1000; return (t ? words3(t) + ' thousand' + (r ? ', ' : '') : '') + (r ? words3(r) : ''); };
// "3 2/5", "7/5", "4", "2 3/4 miles" → {n, d} (not reduced); null when it is not a number
function frac(s) {
  const m = String(s).trim().match(/^(?:(\d+) )?(?:(\d+)\/(\d+))?(?!\S)|^(\d+)(?!\S)/);
  const t = String(s).trim().match(/^(\d+)(?: (\d+)\/(\d+))?(?=\s|$)|^(\d+)\/(\d+)(?=\s|$)/);
  if (!t) return null;
  if (t[4] !== undefined) return { n: +t[4], d: +t[5] };
  if (t[2] !== undefined) return { n: +t[1] * +t[3] + +t[2], d: +t[3] };
  return { n: +t[1], d: 1 };
}
const feq = (a, b) => a && b && a.n * b.d === b.n * a.d;
const factorsOf = n => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };
const isPrime = n => factorsOf(n).length === 2;
const evalSide = s => Function('"use strict"; return (' + s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-') + ')')();
const stmtTrue = s => { const p = s.split(' = '); return Math.abs(evalSide(p[0]) - evalSide(p[1])) < 1e-9; };
const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const UNIT = { 'feet>inches': 12, 'yards>feet': 3, 'pounds>ounces': 16, 'gallons>quarts': 4, 'quarts>pints': 2, 'pints>cups': 2, 'kilometers>meters': 1000, 'meters>centimeters': 100, 'centimeters>millimeters': 10, 'kilograms>grams': 1000, 'liters>milliliters': 1000, 'minutes>seconds': 60, 'hours>minutes': 60, 'days>hours': 24 };
const TOOL = { 'measure the length of a pencil': 'a ruler', 'find how much juice is in a pitcher': 'a measuring cup', 'find the weight of a bag of apples': 'a scale', 'find the size of an angle': 'a protractor', 'time how long a race takes': 'a stopwatch', 'find the temperature of a cup of water': 'a thermometer' };
const SCENE = { 'about half of a right angle': 45, 'the same as the corner of a book': 90, 'almost a straight line, but a little bit smaller': 170, 'a very narrow slice, like a thin wedge of pie': 10, 'wider than a right angle, like a door opened partway back': 120 };

// The marked answer must be the ONE option that satisfies pred (so no question has two right answers).
function onlyOne(set, q, pred, why) {
  const good = q.options.map((o, i) => [o, i]).filter(([o]) => { try { return pred(o); } catch (e) { return false; } });
  if (good.length !== 1) bad(set, q.question, `${good.length} choices satisfy "${why}" (${q.options.join(' | ')})`);
  else if (good[0][1] !== q.correctIndex) bad(set, q.question, `marked "${q.options[q.correctIndex]}" but the right choice is "${good[0][0]}" (${why})`);
}
const want = (set, q, expected) => { if (q.options[q.correctIndex] !== expected) bad(set, q.question, `marked "${q.options[q.correctIndex]}" but the right answer is "${expected}"`); };

function verify(id, q) {
  const T = q.question, correct = q.options[q.correctIndex];
  let m;
  switch (id) {
    case 'g4-digit-value':
      if ((m = T.match(/^What is the value of the digit (\d) in ([\d,]+)\?$/))) { const s = String(num(m[2])), p = s.length - 1 - s.indexOf(m[1]); if (s.split(m[1]).length !== 2) bad(id, T, 'digit not unique'); return want(id, q, fmt(+m[1] * Math.pow(10, p))); }
      if ((m = T.match(/^In ([\d,]+), the digit (\d) appears two times\./))) { const s = String(num(m[1])), a = s.indexOf(m[2]), b = s.lastIndexOf(m[2]); if (s.split(m[2]).length !== 3) bad(id, T, 'digit count wrong'); return want(id, q, (b - a === 1 ? 10 : b - a === 2 ? 100 : -1) + ' times as much'); }
      if ((m = T.match(/^What is the standard form of (.+)\?$/))) return want(id, q, fmt(m[1].split(' + ').reduce((s, x) => s + num(x), 0)));
      if ((m = T.match(/^Which shows ([\d,]+) in expanded form\?$/))) { const N = num(m[1]), nz = String(N).replace(/0/g, '').length; return onlyOne(id, q, o => { const t = o.split(' + ').map(num); return t.reduce((a, b) => a + b, 0) === N && t.length === nz && t.every(x => /^\d0*$/.test(String(x))); }, 'expanded form'); }
      if ((m = T.match(/^Which number is "(.+)"\?$/))) return onlyOne(id, q, o => words(num(o)) === m[1], 'matches the words');
      if ((m = T.match(/^Which is the word form of ([\d,]+)\?$/))) return want(id, q, words(num(m[1])));
      break;
    case 'g4-compare-order':
      if ((m = T.match(/^Which number is the (greatest|least)\?$/))) { const v = q.options.map(num); return want(id, q, fmt(m[1] === 'greatest' ? Math.max(...v) : Math.min(...v))); }
      if ((m = T.match(/^Which list shows the numbers in order from (least to greatest|greatest to least)\?$/))) return onlyOne(id, q, o => { const v = o.split(', ').map(num); return v.every((x, i) => i === 0 || (m[1] === 'least to greatest' ? v[i - 1] < x : v[i - 1] > x)); }, 'in order');
      if ((m = T.match(/^Which number is between ([\d,]+) and ([\d,]+)\?$/))) return onlyOne(id, q, o => num(o) > num(m[1]) && num(o) < num(m[2]), 'between');
      if (T === 'Which comparison is true?') return onlyOne(id, q, o => { const p = o.split(/ ([<>=]) /); return p[1] === '>' ? num(p[0]) > num(p[2]) : p[1] === '<' ? num(p[0]) < num(p[2]) : num(p[0]) === num(p[2]); }, 'true statement');
      if ((m = T.match(/^The populations are (.*)\. Which city has the (greatest|least) population\?$/))) { const pairs = m[1].split(', ').map(x => x.split(': ')); const vals = pairs.map(p => num(p[1])); const t = m[2] === 'greatest' ? Math.max(...vals) : Math.min(...vals); return want(id, q, pairs[vals.indexOf(t)][0]); }
      break;
    case 'g4-rounding': {
      const P = { ten: 10, hundred: 100, thousand: 1000 };
      if ((m = T.match(/^Round ([\d,]+) to the nearest (ten|hundred|thousand)\.$/))) return want(id, q, fmt(roundTo(num(m[1]), P[m[2]])));
      if ((m = T.match(/To the nearest (ten|hundred|thousand), about how many is that\?$/))) return want(id, q, fmt(roundTo(nums(T)[0], P[m[1]])));
      if ((m = T.match(/^Which number rounds to ([\d,]+) when rounded to the nearest hundred\?$/))) return onlyOne(id, q, o => roundTo(num(o), 100) === num(m[1]), 'rounds to target');
      break;
    }
    case 'g4-multiply-bigger':
      if ((m = T.match(/^What is ([\d,]+) × (\d+)\?$/))) return want(id, q, fmt(num(m[1]) * +m[2]));
      { const n = nums(T); return want(id, q, fmt(n[0] * n[1]) + ' ' + correct.split(' ').slice(1).join(' ')); }
    case 'g4-estimate':
      if ((m = T.match(/^Estimate ([\d,]+) × (\d+) \(round each factor to the nearest ten\)\.$/))) return want(id, q, fmt(roundTo(num(m[1]), 10) * roundTo(+m[2], 10)));
      if ((m = T.match(/^Estimate ([\d,]+) × (\d+) \(round ([\d,]+) to the nearest hundred and (\d+) to the nearest ten\)\.$/))) return want(id, q, fmt(roundTo(num(m[1]), 100) * roundTo(+m[2], 10)));
      if ((m = T.match(/^Estimate ([\d,]+) ÷ (\d+)\. Use the compatible numbers ([\d,]+) ÷ (\d+)\.$/))) { if (num(m[3]) % +m[4] !== 0 || Math.abs(num(m[1]) - num(m[3])) > 4) bad(id, T, 'compatible numbers not compatible'); return want(id, q, fmt(num(m[3]) / +m[4])); }
      if (/Round each number to the nearest ten to estimate/.test(T)) { const n = nums(T); return want(id, q, fmt(roundTo(n[0], 10) * roundTo(n[1], 10))); }
      break;
    case 'g4-equations':
      if (T === 'Which equation is TRUE?') return onlyOne(id, q, stmtTrue, 'true');
      if (T === 'Which equation is FALSE?') return onlyOne(id, q, o => !stmtTrue(o), 'false');
      if ((m = T.match(/^What number (?:makes this equation true\?|goes in the box to make the equation true\?) (.+)$/))) return onlyOne(id, q, o => stmtTrue(m[1].replace('□', o)), 'equation true');
      if ((m = T.match(/^(\w+) has (\d+) stickers\. She puts (\d+) stickers on each page/))) return want(id, q, m[2] + ' ÷ ' + m[3] + ' = p');
      if ((m = T.match(/^An auditorium has (\d+) rows with (\d+) seats/))) return want(id, q, m[1] + ' × ' + m[2] + ' = t');
      if ((m = T.match(/^Dan has (\d+) trading cards\. Eli has (\d+) times/))) return want(id, q, m[2] + ' × ' + m[1] + ' = c');
      break;
    case 'g4-factors-primes':
      if ((m = T.match(/^Which is a factor pair of (\d+)\?$/))) return onlyOne(id, q, o => o.split(' × ').map(Number).reduce((a, b) => a * b) === +m[1], 'multiplies to N');
      if ((m = T.match(/^Which number is a factor of (\d+)\?$/))) return onlyOne(id, q, o => +m[1] % +o === 0, 'divides N');
      if (T === 'Which number is PRIME?') return onlyOne(id, q, o => isPrime(+o), 'prime');
      if (T === 'Which number is COMPOSITE?') return onlyOne(id, q, o => +o > 1 && !isPrime(+o), 'composite');
      if (T === 'Which number is neither prime nor composite?') return onlyOne(id, q, o => +o === 1, 'is 1');
      if ((m = T.match(/^How many factors does (\d+) have\?$/))) return want(id, q, String(factorsOf(+m[1]).length));
      if ((m = T.match(/^Which list shows ALL the factors of (\d+)\?$/))) return want(id, q, factorsOf(+m[1]).join(', '));
      if ((m = T.match(/^Which number is a multiple of (\d+)\?$/))) return onlyOne(id, q, o => +o % +m[1] === 0, 'multiple');
      break;
    case 'g4-equivalent-fractions':
      if ((m = T.match(/^Which fraction is equivalent to (\d+)\/(\d+)\?$/))) return onlyOne(id, q, o => feq(frac(o), { n: +m[1], d: +m[2] }), 'equivalent');
      if ((m = T.match(/^What number makes the fractions equal\? (\d+)\/(\d+) = (.+)$/))) return onlyOne(id, q, o => { const r = m[3].replace('□', o).split('/'); return feq({ n: +m[1], d: +m[2] }, { n: +r[0], d: +r[1] }); }, 'equal fractions');
      if ((m = T.match(/^How can you change (\d+)\/(\d+) into (\d+)\/(\d+)\?$/))) { const k = +m[3] / +m[1]; if (k !== +m[4] / +m[2]) bad(id, T, 'not a multiple pair'); return want(id, q, 'Multiply the numerator and the denominator by ' + k); }
      if (T === 'Which pair of fractions is NOT equal?') return onlyOne(id, q, o => { const p = o.split(' = '); return !feq(frac(p[0]), frac(p[1])); }, 'not equal');
      if ((m = T.match(/^Which fraction is equal to (\d+) wholes?\?$/))) return onlyOne(id, q, o => feq(frac(o), { n: +m[1], d: 1 }), 'equals whole');
      if ((m = T.match(/ate (\d+)\/(\d+) of a pizza\. .* ate (\d+)\/(\d+) of an identical pizza/))) { if (!feq({ n: +m[1], d: +m[2] }, { n: +m[3], d: +m[4] })) bad(id, T, 'fractions not equal'); return want(id, q, 'They ate the same amount'); }
      break;
    case 'g4-mixed-numbers': {
      const val = s => frac(s);
      if ((m = T.match(/^Which shows (\d+)\/(\d+) as a sum of fractions with the same denominator\?$/))) return onlyOne(id, q, o => { const p = o.split(' + ').map(frac); return p.every(x => x.d === +m[2]) && p.reduce((a, x) => a + x.n, 0) === +m[1]; }, 'same-denominator sum');
      if ((m = T.match(/^Write (\d+ \d+\/\d+) as a fraction greater than 1\.$/))) return onlyOne(id, q, o => /^\d+\/\d+$/.test(o) && feq(frac(o), val(m[1])) && frac(o).n > frac(o).d, 'improper fraction');
      if ((m = T.match(/^Write (\d+\/\d+) as a mixed number\.$/))) return onlyOne(id, q, o => /^\d+ \d+\/\d+$/.test(o) && feq(frac(o), val(m[1])), 'mixed number');
      let a, b, op;
      if ((m = T.match(/^What is (\d+ \d+\/\d+) ([+−]) (\d+ \d+\/\d+)\?$/))) { a = val(m[1]); b = val(m[3]); op = m[2]; }
      else { const mm = T.match(/(\d+ \d+\/\d+)[^\d]+(\d+ \d+\/\d+)/); if (!mm) break; a = val(mm[1]); b = val(mm[2]); op = /in all|Together|dry ingredients/.test(T) ? '+' : '−'; }
      const r = op === '+' ? { n: a.n * b.d + b.n * a.d, d: a.d * b.d } : { n: a.n * b.d - b.n * a.d, d: a.d * b.d };
      if (r.n <= 0) bad(id, T, 'non-positive result');
      return onlyOne(id, q, o => feq(frac(o), r) && /^\d+( \d+\/\d+)?\b/.test(o) && !/^\d+\/\d+\b/.test(o) || (r.n < r.d && feq(frac(o), r)), 'right value in mixed form');
    }
    case 'g4-fraction-times-whole':
      if ((m = T.match(/^What is (\d+) × (\d+)\/(\d+)\?$/))) return onlyOne(id, q, o => feq(frac(o), { n: +m[1] * +m[2], d: +m[3] }), 'product');
      if ((m = T.match(/^Which repeated addition equals (\d+) × (\d+)\/(\d+)\?$/))) return onlyOne(id, q, o => { const p = o.split(' + '); return p.length === +m[1] && p.every(x => x === m[2] + '/' + m[3]); }, 'n copies');
      if ((m = T.match(/^(\d+)\/(\d+) is the same as how many copies of 1\/(\d+)\?$/))) return want(id, q, m[1]);
      if ((m = T.match(/^What is (\d+)\/(\d+) of (\d+)\?$/))) { if (+m[3] % +m[2]) bad(id, T, 'not a whole-number share'); return want(id, q, String(+m[1] * +m[3] / +m[2])); }
      if ((m = T.match(/^Which is the same as (\d+) × (\d+)\/(\d+)\?$/))) return onlyOne(id, q, o => feq(frac(o), { n: +m[1] * +m[2], d: +m[3] }) && /^\d+\/\d+$/.test(o), 'product');
      { const f = T.match(/(\d+)\/(\d+)/), rest = T.slice(T.indexOf(f[0]) + f[0].length), n = +rest.match(/\d+/)[0]; if (!f) break;
        return onlyOne(id, q, o => feq(frac(o), { n: n * +f[1], d: +f[2] }), 'story product'); }
    case 'g4-fractions-decimals':
      if ((m = T.match(/^Write (\d+)\/10 as an equivalent fraction with a denominator of 100\.$/))) return onlyOne(id, q, o => /\/100$/.test(o) && feq(frac(o), { n: +m[1], d: 10 }), 'hundredths');
      if ((m = T.match(/^Write (\d+)\/(10|100) as a decimal\.$/))) return onlyOne(id, q, o => Math.abs(Number(o) - +m[1] / +m[2]) < 1e-9, 'decimal value');
      if ((m = T.match(/^Write ([\d.]+) as a fraction\.$/))) return onlyOne(id, q, o => { const f = frac(o); return f && Math.abs(f.n / f.d - Number(m[1])) < 1e-9 && /\/(10|100)$/.test(o); }, 'fraction value');
      if ((m = T.match(/^Write (\d+) (\d+)\/(10|100) as a decimal\.$/))) return onlyOne(id, q, o => Math.abs(Number(o) - (+m[1] + +m[2] / +m[3])) < 1e-9 && o.split('.')[1].length === (m[3] === '10' ? 1 : 2), 'decimal value');
      if ((m = T.match(/^Which mixed number is equal to ([\d.]+)\?$/))) return onlyOne(id, q, o => { const f = frac(o); return f && Math.abs(f.n / f.d - Number(m[1])) < 1e-9 && /\/(10|100)$/.test(o); }, 'mixed value');
      { const f = T.match(/(\d+)\/10\b.*?(\d+)\/100/); if (!f) break; return onlyOne(id, q, o => /\/100$/.test(o) && feq(frac(o), { n: +f[1] * 10 + +f[2], d: 100 }), 'sum in hundredths'); }
    case 'g4-compare-decimals':
      if ((m = T.match(/^Which decimal is the (greatest|least)\?$/))) { const v = q.options.map(Number); return want(id, q, q.options[v.indexOf(m[1] === 'greatest' ? Math.max(...v) : Math.min(...v))]); }
      if (T === 'Which list shows the decimals in order from least to greatest?') return onlyOne(id, q, o => { const v = o.split(', ').map(Number); return v.every((x, i) => !i || v[i - 1] < x); }, 'ascending');
      if ((m = T.match(/^Which decimal is between ([\d.]+) and ([\d.]+)\?$/))) return onlyOne(id, q, o => Number(o) > Number(m[1]) && Number(o) < Number(m[2]), 'between');
      if ((m = T.match(/^What is one-(tenth|hundredth) (more|less) than ([\d.]+)\?$/))) { const u = m[1] === 'tenth' ? 0.1 : 0.01; return want(id, q, (Math.round((Number(m[3]) + (m[2] === 'more' ? u : -u)) * 100) / 100).toFixed(2)); }
      if ((m = T.match(/^Which decimal is equal to ([\d.]+)\?$/))) return onlyOne(id, q, o => Number(o) === Number(m[1]) && o !== m[1], 'same value');
      if (T === 'Which comparison is true?') return onlyOne(id, q, o => { const p = o.split(' > '); return Number(p[0]) > Number(p[1]); }, 'true');
      break;
    case 'g4-add-subtract-decimals': {
      if ((m = T.match(/^What is ([\d.]+) ([+−]) ([\d.]+)\?$/))) { const r = m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]); if (r <= 0) bad(id, T, 'non-positive'); const dp = Math.max((m[1].split('.')[1] || '').length, (m[3].split('.')[1] || '').length); return want(id, q, (Math.round(r * 100) / 100).toFixed(dp)); }
      const d = (T.match(/\$\d+(?:\.\d+)?/g) || []).map(x => Number(x.slice(1))), r2 = x => '$' + (Math.round(x * 100) / 100).toFixed(2);
      if (/total cost/.test(T)) return want(id, q, r2(d[0] + d[1]));
      if (/have left/.test(T)) return want(id, q, r2(d[0] - d[1]));
      if (/change/.test(T) && d.length === 3) return want(id, q, r2(d[2] - d[0] - d[1]));
      if (/change/.test(T)) return want(id, q, r2(d[1] - d[0]));
      break;
    }
    case 'g4-conversions':
      if ((m = T.match(/^Which tool is best to (.+)\?$/))) return want(id, q, TOOL[m[1]]);
      if ((m = T.match(/^How many (\w+) are in (\d+) (\w+)\?$/))) return want(id, q, fmt(+m[2] * UNIT[m[3] + '>' + m[1]]) + ' ' + m[1]);
      if ((m = T.match(/^Convert (\d+) (\w+) to (\w+)\.$/))) return want(id, q, fmt(+m[1] * UNIT[m[2] + '>' + m[3]]) + ' ' + m[3]);
      if ((m = T.match(/ is (\d+) feet (\d+) inches long\./))) return want(id, q, (+m[1] * 12 + +m[2]) + ' inches');
      break;
    case 'g4-angles':
      if ((m = T.match(/^An angle measures (\d+)°\. What type of angle is it\?$/))) { const a = +m[1]; return want(id, q, a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : a === 180 ? 'straight' : 'reflex'); }
      if ((m = T.match(/^Which is the best estimate for an angle that looks (.+)\?$/))) return want(id, q, SCENE[m[1]] + '°');
      if ((m = T.match(/^A protractor has two scales\. One ray of an angle crosses (\d+)° on one scale and (\d+)° on the other scale\./))) { if (+m[1] + +m[2] !== 180) bad(id, T, 'scales do not add to 180'); return want(id, q, Math.min(+m[1], +m[2]) + '°'); }
      if ((m = T.match(/^Angle ABC is made of two smaller angles that measure (\d+)° and (\d+)°/))) return want(id, q, (+m[1] + +m[2]) + '°');
      if ((m = T.match(/^A right angle is split into two smaller angles\. One of the angles measures (\d+)°/))) return want(id, q, (90 - +m[1]) + '°');
      if ((m = T.match(/^Two angles together form a straight line\. One angle measures (\d+)°/))) return want(id, q, (180 - +m[1]) + '°');
      if ((m = T.match(/^A (straight line|right angle) is split into a (\d+)° angle and an unknown angle, x\./))) return want(id, q, m[2] + ' + x = ' + (m[1] === 'right angle' ? 90 : 180));
      break;
    case 'g4-rectangles': {
      const n = nums(T);
      if (/What is its area\?$/.test(T)) return want(id, q, n[0] * n[1] + ' square ' + correct.split(' square ')[1]);
      if (/What is its perimeter\?$/.test(T) && /long and .* wide/.test(T)) return want(id, q, 2 * (n[0] + n[1]) + ' ' + correct.split(' ')[1]);
      if (/has an area of .* length of .* What is its width\?$/.test(T)) return want(id, q, n[0] / n[1] + ' ' + correct.split(' ')[1]);
      if (/has a perimeter of .* length of .* What is its width\?$/.test(T)) return want(id, q, (n[0] / 2 - n[1]) + ' ' + correct.split(' ')[1]);
      if (/same perimeter as Rectangle A and a length/.test(T)) return want(id, q, (n[0] + n[1] - n[2]) + ' ' + correct.split(' ')[1]);
      if (/Which rectangle has the greater area\?$/.test(T)) { if (n[0] + n[1] !== n[2] + n[3]) bad(id, T, 'perimeters differ'); return want(id, q, n[0] * n[1] > n[2] * n[3] ? 'Rectangle A' : 'Rectangle B'); }
      if (/Which rectangle has the greater perimeter\?$/.test(T)) { if (n[0] * n[1] !== n[2] * n[3]) bad(id, T, 'areas differ'); return want(id, q, n[0] + n[1] > n[2] + n[3] ? 'Rectangle A' : 'Rectangle B'); }
      if (/area of .* and a length of .* What is its perimeter\?$/.test(T)) return want(id, q, 2 * (n[1] + n[0] / n[1]) + ' ' + correct.split(' ')[1]);
      break;
    }
    case 'g4-data-problems': {
      if (/^A line plot shows/.test(T)) {
        const L = [1, 2, 3, 4], pts = [];
        T.split('\n').forEach(l => { const k = l.match(/^(1\/4|2\/4|3\/4|1) inch: (.*)$/); if (k) { const c = k[2] === '(none)' ? 0 : k[2].split(' ').length; const v = { '1/4': 1, '2/4': 2, '3/4': 3, '1': 4 }[k[1]]; for (let i = 0; i < c; i++) pts.push(v); } });
        const tot = pts.reduce((a, b) => a + b, 0);
        return want(id, q, (tot % 4 === 0 ? tot / 4 : tot > 4 ? Math.floor(tot / 4) + ' ' + (tot % 4) + '/4' : tot + '/4') + ' inches');
      }
      if (/^The stem-and-leaf plot/.test(T)) {
        const vals = [];
        T.split('\n').filter(l => /^ ?\d+ +\| /.test(l)).forEach(l => { const p = l.split('|'), st = +p[0].trim(); p[1].trim().split(' ').forEach(lf => vals.push(st * 10 + +lf)); });
        return want(id, q, String(median(vals)));
      }
      if (/^Books sold by a book fair/.test(T)) { const v = nums(T.split('.')[0].replace(/[A-Za-z ]+: /, '')); return want(id, q, String(Math.max(...v) - Math.min(...v))); }
      const mm = T.match(/^[^:]+: (.+?)\. (.+\?)$/);
      if (mm) {
        const items = mm[1].split(', ').map(x => { const k = x.match(/^(.+) (\d+)$/); return [k[1], +k[2]]; }), Q = mm[2], val = n => items.find(i => i[0] === n)[1];
        if (/were counted in all\?$/.test(Q)) return want(id, q, String(items.reduce((a, b) => a + b[1], 0)));
        let k;
        if ((k = Q.match(/^How many (more|fewer) \w+ chose (.+) than (.+)\?$/))) { const d = k[1] === 'more' ? val(k[2]) - val(k[3]) : val(k[3]) - val(k[2]); if (d <= 0) bad(id, T, 'negative difference'); return want(id, q, String(d)); }
        if ((k = Q.match(/^Which two choices together were chosen by exactly (\d+) \w+\?$/))) return onlyOne(id, q, o => { const p = o.split(' and '); return val(p[0]) + val(p[1]) === +k[1]; }, 'pair adds to target');
        if (/^Which choice did the most/.test(Q)) return want(id, q, items.slice().sort((a, b) => b[1] - a[1])[0][0]);
      }
      break;
    }
    case 'g4-data': {
      const list = T.match(/: ([\d, ]+)\./);
      if (list) {
        const arr = list[1].split(', ').map(Number);
        if (/What is the mode\?$/.test(T)) { const c = {}; arr.forEach(x => c[x] = (c[x] || 0) + 1); const mx = Math.max(...Object.values(c)); if (Object.values(c).filter(v => v === mx).length !== 1) bad(id, T, 'no single mode'); return want(id, q, Object.keys(c).find(k => c[k] === mx)); }
        if (/What is the median\?$/.test(T)) return want(id, q, String(median(arr)));
        if (/What is the range\?$/.test(T)) return want(id, q, String(Math.max(...arr) - Math.min(...arr)));
      }
      if (/stem-and-leaf plot/.test(T)) {
        const rows = T.split('\n').filter(l => /^ ?\d+ +\| /.test(l)), vals = [];
        rows.forEach(l => { const p = l.split('|'), st = +p[0].trim(); p[1].trim().split(' ').forEach(lf => vals.push(st * 10 + +lf)); });
        if ((m = T.match(/practiced (\d+) minutes or more\?$/))) return want(id, q, String(vals.filter(v => v >= +m[1]).length));
        if ((m = T.match(/practiced less than (\d+) minutes\?$/))) return want(id, q, String(vals.filter(v => v < +m[1]).length));
        if (/What is the range of the data\?$/.test(T)) return want(id, q, String(Math.max(...vals) - Math.min(...vals)));
      }
      if (/A line plot shows/.test(T)) {
        const L = { '1/4': 1, '2/4': 2, '3/4': 3, '1': 4 }, pts = [];
        T.split('\n').forEach(l => { const k = l.match(/^(1\/4|2\/4|3\/4|1) inch: (.*)$/); if (k) { const c = k[2] === '(none)' ? 0 : k[2].split(' ').length; for (let i = 0; i < c; i++) pts.push(L[k[1]]); } });
        if ((m = T.match(/longer than (\d\/4|1) inch\?$/))) return want(id, q, String(pts.filter(p => p > L[m[1]]).length));
        if (/difference in length between the longest and the shortest/.test(T)) { const d = Math.max(...pts) - Math.min(...pts); return want(id, q, (d % 4 === 0 ? d / 4 : d + '/4') + ' inch'); }
      }
      break;
    }
  }
  bad(id, T, 'test cannot recognise this question shape');
}

let setsBuilt = 0, questionsChecked = 0;
for (let it = 0; it < ITER; it++) {
  const ctx = { window: {}, Math, Object, Error, Array, String, Number, Function };
  vm.createContext(ctx);
  vm.runInContext(mathData, ctx);
  vm.runInContext(code, ctx);
  const sets = vm.runInContext('MATH_SETS.filter(function (s) { return /^g4-/.test(s.id); })', ctx);
  if (it === 0 && sets.length < 18) bad('g4', '(sets)', 'expected at least 18 Grade 4 sets, found ' + sets.length);
  for (const set of sets) {
    let qs;
    try { qs = set.questions; setsBuilt++; } catch (e) { bad(set.id, '(build)', e.message); continue; }
    if (qs.length !== 8) bad(set.id, '(set)', 'expected 8 questions, got ' + qs.length);
    if (set.questions !== qs) bad(set.id, '(set)', 'questions changed between reads');
    if (!Array.isArray(set.benchmarks) || !set.benchmarks.length) bad(set.id, '(set)', 'no benchmarks tagged');
    for (const q of qs) {
      questionsChecked++;
      if (q.options.length !== 4 || new Set(q.options).size !== 4) bad(set.id, q.question, 'options not 4 distinct');
      if (!Number.isInteger(q.correctIndex) || q.options[q.correctIndex] === undefined) bad(set.id, q.question, 'bad correctIndex');
      if (!Array.isArray(q.steps) || q.steps.length < 3) bad(set.id, q.question, 'fewer than 3 steps');
      if (!q.explanation) bad(set.id, q.question, 'no explanation');
      const all = [q.question, q.explanation, ...q.options, ...q.steps].join('\n');
      if (/NaN|undefined|\[object|Infinity/.test(all)) bad(set.id, q.question, 'NaN/undefined in text');
      if (q.options.some(o => /^-|^\$-|\b-\d|\b0\.0*$/.test(o) || o.trim() === '' || /\.\d*\.\d/.test(o))) bad(set.id, q.question, 'odd option: ' + q.options.join(' | '));
      if (q.options.some(o => /(^|[ ])0( |$)/.test(o) && /[a-z]/.test(o) && /^0 /.test(o))) bad(set.id, q.question, 'zero-quantity option');
      try { verify(set.id, q); } catch (e) { bad(set.id, q.question, 'verifier crashed: ' + e.message); }
    }
    if (new Set(qs.map(q => q.question + '|' + q.options.slice().sort().join('|'))).size !== qs.length) bad(set.id, '(set)', 'duplicate question');
  }
}
if (problems.length) { console.error(`grade-4 set test FAILED (${problems.length}):\n  ✗ ` + problems.join('\n  ✗ ')); process.exit(1); }
console.log(`✓ grade-4 sets: ${setsBuilt} sets / ${questionsChecked} random questions built and re-verified`);
