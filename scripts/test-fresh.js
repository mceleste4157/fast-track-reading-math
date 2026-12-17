#!/usr/bin/env node
// Builds every "new every time" course lesson from public/math-fresh.js many times and re-derives each correct answer from the
// question text itself (independent maths, nothing shared with math-fresh.js), so a wrong answer key, a second right answer,
// NaN or a duplicate question is caught before a child sees it.   node scripts/test-fresh.js [iterations]
const fs = require('fs'), path = require('path'), vm = require('vm');
const pub = path.join(__dirname, '..', 'public');
const code = fs.readFileSync(path.join(pub, 'math-fresh.js'), 'utf8');
const mathData = fs.readFileSync(path.join(pub, 'math-data.js'), 'utf8');
const ITER = parseInt(process.argv[2], 10) || 300;
const IDS = ['place-value', 'math-facts', 'word-problems-grade3', 'multi-step-problems', 'factors-multiples', 'patterns-rules', 'fractions-number-line', 'fractions-compare', 'fractions',
  'decimals', 'measurement', 'time-elapsed', 'geometry-shapes', 'angles', 'perimeter-grade3', 'area-square-units', 'area-perimeter'];
const problems = [];
const bad = (set, q, msg) => { if (problems.length < 25) problems.push(`${set} :: "${String(q).replace(/\n/g, ' / ').slice(0, 120)}" — ${msg}`); else if (problems.length === 25) problems.push('… more'); };

// ── independent helpers ─────────────────────────────────────────────────────────
const num = s => Number(String(s).replace(/[,$]/g, ''));
const nums = s => (String(s).match(/\d[\d,]*(?:\.\d+)?/g) || []).map(num);
const fmt = n => n.toLocaleString('en-US');
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const lcm = (a, b) => a / gcd(a, b) * b;
const roundTo = (n, p) => Math.floor(n / p + 0.5) * p;
const near = (a, b) => Math.abs(a - b) < 1e-9;
const fracs = s => [...String(s).matchAll(/(\d+)\/(\d+)/g)].map(m => ({ n: +m[1], d: +m[2], v: +m[1] / +m[2] }));
const money = c => '$' + (Math.round(c) / 100).toFixed(2);
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
// "1 and 2/5", "2/5", "3", "3 2/5", "$4.50", "12 inches" → a number (null when it is not one)
function val(s) {
  s = String(s).replace(/[$,]/g, '').trim();
  let m = s.match(/^(\d+) (?:and )?(\d+)\/(\d+)\b/); if (m) return +m[1] + m[2] / m[3];
  m = s.match(/^(\d+)\/(\d+)\b/); if (m) return m[1] / m[2];
  m = s.match(/^(\d+(?:\.\d+)?)/); return m ? +m[1] : null;
}
// clock "7:05 PM" → minutes since midnight; durations "1 hour 25 minutes" → minutes
const clocks = s => [...String(s).matchAll(/(\d{1,2}):(\d\d) (AM|PM)/g)].map(m => ((+m[1] % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2]);
const clockStr = m => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return `${(h % 12) || 12}:${String(mm).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const durOf = s => { const h = (String(s).match(/(\d+) hours?/) || [0, 0])[1], m = (String(s).match(/(\d+) minutes/) || [0, 0])[1]; return +h * 60 + +m; };
const durStr = m => { const h = Math.floor(m / 60), r = m % 60, o = []; if (h) o.push(`${h} hour${h === 1 ? '' : 's'}`); if (r) o.push(`${r} minutes`); return o.join(' '); };
const inchesOf = s => { const t = String(s); let v = 0, m; if ((m = t.match(/(\d+) yards?/))) v += +m[1] * 36; if ((m = t.match(/(\d+) (?:feet|foot)/))) v += +m[1] * 12; if ((m = t.match(/(\d+) inches/))) v += +m[1]; return v; };
const factors = n => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
const angleKind = d => d < 90 ? 'Acute' : d === 90 ? 'Right' : d < 180 ? 'Obtuse' : 'Straight';
const mixedStr = (tot, d) => { const w = Math.floor(tot / d), r = tot % d; return r === 0 ? String(w) : w ? `${w} and ${r}/${d}` : `${r}/${d}`; };
const TERMS = { 'two lines that never meet, no matter how far they go': 'Parallel lines', 'two lines that meet to form a square corner (90°)': 'Perpendicular lines',
  'a part of a line that starts at one point and goes on forever in one direction': 'A ray', 'a part of a line that has two endpoints': 'A line segment', 'a straight path that goes on forever in both directions': 'A line' };
const SYM = { 'square': 4, 'rectangle (that is not a square)': 2, 'equilateral triangle': 3, 'regular pentagon': 5, 'regular hexagon': 6, 'regular octagon': 8 };
const POLY = { triangle: 3, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8, nonagon: 9, decagon: 10 };
const QUAD = { 'has exactly one pair of parallel sides': 'Trapezoid', 'has 4 equal sides and 4 right angles': 'Square', 'has 4 right angles, but its sides are not all the same length': 'Rectangle', 'has two pairs of parallel sides but no right angles': 'Parallelogram' };
const CONV = { gallons: ['quarts', 4], quarts: ['pints', 2], pints: ['cups', 2], yards: ['feet', 3], feet: ['inches', 12], meters: ['centimeters', 100], kilograms: ['grams', 1000], liters: ['milliliters', 1000], pounds: ['ounces', 16] };

// Each checker returns one of: {num} (the correct option's number must equal it; no wrong option may), {str} (exact text), {ok: fn(optionText)} (true only for the correct option).
const N = q => nums(q.question);
const CHECK = {
  // place value
  'pv-value': q => { const m = q.question.match(/digit (\d) in ([\d,]+)\?/), s = m[2].replace(/,/g, ''); if (s.split(m[1]).length !== 2) return null; return { num: +m[1] * Math.pow(10, s.length - 1 - s.indexOf(m[1])) }; },
  'pv-place-digit': q => { const m = q.question.match(/in the ([A-Z-]+) place of ([\d,]+)/), i = ['ONES', 'TENS', 'HUNDREDS', 'THOUSANDS', 'TEN-THOUSANDS', 'HUNDRED-THOUSANDS'].indexOf(m[1]), s = m[2].replace(/,/g, ''); return { str: s[s.length - 1 - i] }; },
  'pv-round': q => { const p = { 'TEN': 10, 'HUNDRED': 100, 'THOUSAND': 1000, 'TEN-THOUSAND': 10000 }[q.question.match(/nearest ([A-Z-]+)/)[1]]; return { num: roundTo(N(q)[0], p) }; },
  'pv-standard': q => ({ num: N(q).reduce((a, b) => a + b, 0) }),
  'pv-expanded': q => { const n = N(q)[0], s = String(n), parts = []; s.split('').forEach((c, i) => { if (c !== '0') parts.push(fmt(+c * Math.pow(10, s.length - 1 - i))); }); return { str: parts.join(' + ') }; },
  'pv-order': q => { const l = N(q); return { num: /GREATEST/.test(q.question) ? Math.max(...l) : Math.min(...l) }; },
  'pv-between': q => { const [a, b] = N(q); return { ok: t => val(t) > a && val(t) < b }; },
  // facts
  'mf-mult': q => ({ num: N(q)[0] * N(q)[1] }), 'mf-div': q => ({ num: N(q)[0] / N(q)[1] }), 'mf-missing': q => ({ num: N(q)[1] / N(q)[0] }),
  'mf-related': q => ({ num: N(q)[2] / N(q)[4] }),
  'mf-product': q => { const p = N(q)[0]; return { ok: t => { const m = nums(t); return m[0] * m[1] === p; } }; },
  'mf-word-mult': q => ({ num: N(q)[0] * N(q)[1] }), 'mf-word-div': q => ({ num: N(q)[0] / N(q)[1] }),
  'mf-skip': q => { const l = N(q); if (!(l[1] - l[0] === l[2] - l[1] && l[2] - l[1] === l[3] - l[2])) return null; return { num: l[3] + l[1] - l[0] }; },
  // grade 3 / multi-step stories
  'w3-stickers': q => { const [A, B, C, D] = N(q); return { num: A - B + C * D }; }, 'w3-pools': q => { const [a, m, x] = N(q); return { num: a * m - x }; },
  'w3-cans': q => { const [A, B, T] = N(q); return { num: T - A - B }; }, 'w3-cupcakes': q => { const [T, P, Q, R] = N(q); return { num: T - P * Q - R }; },
  'w3-points': q => { const [A, B, C] = N(q); return { num: A * B + C }; }, 'w3-change': q => { const [B, P, W] = N(q); return { num: W - B * P }; },
  'w3-players': q => { const [a, m, k] = N(q); return { num: a * m - k }; }, 'w3-fish': q => { const [a, m, k] = N(q); return { num: a * (m + k) }; },
  'ms-sunscreen': q => { const [A, K] = N(q); return { num: A + K * A }; }, 'ms-boats': q => { const [n, b, p] = N(q); return { num: n / b * p }; },
  'ms-pages': q => { const [A, B, C, T] = N(q); return { num: T - A - B - C }; }, 'ms-pencils': q => { const [B, n, G, K] = N(q); return { num: B * n - G * K }; },
  'ms-shelter': q => { const [W, F, K] = N(q), d = Math.abs(W - F * K); return { str: W > F * K ? `Enough, with ${d} bottles left over` : `Not enough, short by ${d} bottles` }; },
  'ms-park': q => { const [c, a, nc, na] = N(q); return { num: c * nc + a * na }; }, 'ms-corn': q => { const [R, P, D] = N(q); return { num: R * P - D }; },
  'ms-shelves': q => { const [C, B, G] = N(q); return { num: C * B / G }; },
  // factors, patterns
  'fm-factor-of': q => { const n = N(q)[0]; return { ok: t => n % val(t) === 0 }; }, 'fm-all-factors': q => ({ str: factors(N(q)[0]).join(', ') }),
  'fm-multiple': q => { const k = N(q)[0]; return { ok: t => val(t) % k === 0 }; }, 'fm-not-multiple': q => { const k = N(q)[0]; return { ok: t => val(t) % k !== 0 }; },
  'fm-common-factor': q => { const [a, b] = N(q); return { ok: t => a % val(t) === 0 && b % val(t) === 0 }; }, 'fm-gcd-story': q => ({ num: gcd(N(q)[0], N(q)[1]) }),
  'fm-lcm': q => ({ num: lcm(N(q)[0], N(q)[1]) }), 'fm-prime': q => ({ ok: t => factors(val(t)).length === 2 }),
  'pr-rule-add': q => { const l = N(q); const d = l[1] - l[0]; if (!l.slice(1).every((x, i) => x - l[i] === d)) return null; return { str: 'Add ' + d }; },
  'pr-next-mult': q => { const l = N(q), r = l[1] / l[0]; if (!(l[2] === l[1] * r && l[3] === l[2] * r)) return null; return { num: l[3] * r }; },
  'pr-fill-end': q => { const l = N(q), d = l[0] - l[1]; if (!(l[2] === l[1] - d && l[3] === l[2] - d)) return null; return { num: l[3] - d }; },
  'pr-missing-mid': q => { const toks = q.question.replace(/^.*\? /, '').split(', '), known = toks.map((t, i) => [i, t]).filter(x => x[1] !== '___').map(x => [x[0], +x[1]]), i = toks.indexOf('___');
    const step = (known[known.length - 1][1] - known[0][1]) / (known[known.length - 1][0] - known[0][0]); if (!known.every(([j, v]) => near(v, known[0][1] + step * (j - known[0][0])))) return null; return { num: known[0][1] + step * (i - known[0][0]) }; },
  'pr-next-two': q => { const l = N(q), b = l[4], r = l[1]; return { str: `${b * r}, ${b * r * r}` }; },
  'pr-tiles': q => { const l = N(q), a = l[1], d = l[3] - l[1], n = l[6]; if (l[5] - l[3] !== d) return null; return { num: a + (n - 1) * d }; },
  'pr-table': q => { const l = N(q), k = l[0], plus = /input \+/.test(q.question), f = x => plus ? x + k : x * k; if (f(l[1]) !== l[2]) return null; return { ok: t => { const m = nums(t); return f(m[0]) === m[1]; } }; },
  'pr-sixth': q => { const l = N(q); return { num: l[1] + 5 * l[0] }; },
  // fractions
  'nl-mark': q => { const l = N(q), k = ORD.findIndex(o => q.question.includes(`the ${o} mark`)) + 1; return { str: `${k}/${l[2]}` }; },
  'nl-where': q => { const l = N(q); return { str: `At the ${ORD[l[0] - 1]} mark` }; }, 'nl-parts': q => ({ num: N(q)[3] }),
  'nl-whole': q => { const [a, d] = N(q); return { num: a === d ? 1 : a === 0 ? 0 : null }; },
  'nl-closer': q => { const [k, d] = N(q); return { str: 2 * k < d ? 'Closer to 0' : 2 * k > d ? 'Closer to 1' : 'Exactly in the middle' }; },
  'nl-half': q => { const d = N(q)[2]; return { str: `${d / 2}/${d}` }; },
  'nl-right': q => { const f = fracs(q.question.replace(/^.*: /, '')), m = Math.max(...f.map(x => x.n)); return { str: `${m}/${f[0].d}` }; },
  'nl-mixed': q => { const [, , d, n] = N(q); return { str: `1 ${n - d}/${d}` }; },
  'cmp-same': q => { const [a, b] = fracs(q.question); return { str: a.v > b.v ? `${a.n}/${a.d}` : `${b.n}/${b.d}` }; },
  'cmp-unit': q => { const [a, b] = fracs(q.question); return { str: a.d < b.d ? `1/${a.d}` : `1/${b.d}` }; },
  'cmp-story': q => { const m = q.question.match(/\. (\w+) ate (\d+)\/(\d+) and (\w+) ate (\d+)\/(\d+)/); return { str: +m[2] > +m[5] ? m[1] : m[4] }; },
  'cmp-symbol': q => { const [a, b] = fracs(q.question); return { str: a.v > b.v ? '>' : a.v < b.v ? '<' : '=' }; },
  'cmp-smallest': q => { const f = fracs(q.question.replace(/^.*: /, '')); return { str: `1/${Math.max(...f.map(x => x.d))}` }; },
  'cmp-true': q => ({ ok: t => { const m = t.match(/^(\d+)\/(\d+) ([<>=]) (\d+)\/(\d+)$/); if (!m) return false; const x = m[1] / m[2], y = m[4] / m[5]; return m[3] === '<' ? x < y : m[3] === '>' ? x > y : near(x, y); } }),
  'cmp-equiv': q => ({ ok: t => { const f = fracs(t); return f.length === 2 && near(f[0].v, f[1].v); } }),
  'cmp-order': q => { const f = fracs(q.question.replace(/^.*: /, '')).sort((a, b) => a.v - b.v); return { str: f.map(x => `${x.n}/${x.d}`).join(', ') }; },
  'fa-equiv': q => { const [a] = fracs(q.question); return { ok: t => { const f = fracs(t); return f.length === 1 && near(f[0].v, a.v); } }; },
  'fa-add': q => { const [a, b] = fracs(q.question); return { num: a.v + b.v }; }, 'fa-sub': q => { const [a, b] = fracs(q.question); return { num: a.v - b.v }; },
  'fa-not-equiv': q => { const [a] = fracs(q.question); return { ok: t => { const f = fracs(t); return f.length === 1 && !near(f[0].v, a.v); } }; },
  'fa-hundredths': q => ({ str: `${N(q)[0] * 10}/100` }),
  'fa-mixed-add': q => { const ms = [...q.question.matchAll(/(\d+) and (\d+)\/(\d+) cups/g)]; if (ms.length < 2) return null; const t = ms.slice(0, 2).reduce((a, m) => a + +m[1] + m[2] / m[3], 0); return { num: t, str: mixedStr(Math.round(t * +ms[0][3]), +ms[0][3]) + ' cups' }; },
  'fa-times-whole': q => { const [a, d, n] = N(q); return { str: mixedStr(n * a, d) + ' cups' }; },
  // decimals and money
  'dec-tenths': q => ({ str: '0.' + N(q)[0] }),
  'dec-greater': q => { const [a, b] = N(q); return { str: (a > b ? '0.' + String(a).slice(2) : '0.' + String(b).slice(2)) + ' is greater' }; },
  'dec-money-add': q => { const [a, b] = N(q); return { str: money(Math.round(a * 100) + Math.round(b * 100)) }; },
  'dec-fraction': q => { const d = N(q)[0]; return { ok: t => { const f = fracs(t); return f.length === 1 && near(f[0].v, d); } }; },
  'dec-add': q => { const [a, b] = N(q); return { str: String(Math.round(a * 100 + b * 100) / 100) }; },
  'dec-change': q => { const [W, p] = N(q); return { str: money(W * 100 - Math.round(p * 100)) }; },
  'dec-hundredths': q => { const [w, k] = N(q); return { str: `${w}.0${k}` }; },
  'dec-total': q => ({ str: money(N(q).slice(1).reduce((a, b) => a + Math.round(b * 100), 0)) }),
  // measurement and time
  'ms-time': q => { const [a, b] = clocks(q.question); return { str: durStr(b - a) }; }, 'ms-feet': q => ({ num: N(q)[0] * 12 }),
  'ms-end': q => { const t = clocks(q.question)[0]; return { str: clockStr(t + durOf(q.question.replace(/You start.*$/, ''))) }; },
  'ms-ounces': q => ({ num: N(q)[0] * 16 + N(q)[1] }),
  'ms-convert': q => { const m = q.question.match(/How many (\w+) are in (\d+) (\w+)\?/), c = CONV[m[3].toLowerCase()]; if (!c || c[0] !== m[1].toLowerCase()) return null; return { num: +m[2] * c[1] }; },
  'ms-before': q => { const t = clocks(q.question)[0]; return { str: clockStr(t - durOf(q.question.replace(/^.*wakes up /, ''))) }; },
  'ms-plank': q => ({ num: N(q)[0] * 12 + N(q)[1] }),
  'ms-longest': q => ({ ok: t => true, special: 'longest' }),
  'te-elapsed': q => { const [a, b] = clocks(q.question); return { str: durStr(b - a) }; }, 'te-end': q => ({ str: clockStr(clocks(q.question)[0] + durOf(q.question.replace(/^.*is /, ''))) }),
  'te-after': q => ({ str: clockStr(clocks(q.question)[0] + N(q)[2]) }), 'te-across': q => { const [a, b] = clocks(q.question); return { str: durStr(b - a) }; },
  'te-short': q => { const [a, b] = clocks(q.question); return { str: (b - a) + ' minutes' }; },
  'te-break': q => { const [a, b] = clocks(q.question), k = +q.question.match(/a (\d+)-minute break/)[1]; return { str: durStr(b - a - k) }; },
  'te-leave': q => { const m = +q.question.match(/takes (\d+) minutes/)[1]; return { str: clockStr(clocks(q.question)[0] - m) }; },
  'te-later': q => ({ str: clockStr(clocks(q.question)[0] + durOf(q.question.replace(/ after .*$/, ''))) }),
  // geometry, angles
  'gs-angle-type': q => ({ str: angleKind(N(q)[0]) }),
  'an-measure': q => { const k = q.question.match(/(ACUTE|RIGHT|OBTUSE)/)[1]; return { ok: t => angleKind(val(t)).toUpperCase() === k }; },
  'gs-triangle': q => { const [a, b, c] = N(q); return { str: a === b && b === c ? 'Equilateral' : (a === b || b === c || a === c) ? 'Isosceles' : 'Scalene' }; },
  'gs-symmetry': q => ({ num: SYM[q.question.match(/does a (.*) have\?/)[1]] }),
  'gs-quad': q => ({ str: QUAD[q.question.match(/quadrilateral (.*)\?/)[1]] }),
  'gs-poly': q => { let m = q.question.match(/does a (\w+) have/); if (m) return { num: POLY[m[1]] }; m = q.question.match(/has (\d+) sides/); const n = +m[1], name = Object.keys(POLY).find(k => POLY[k] === n); return { str: name[0].toUpperCase() + name.slice(1) }; },
  'gs-not-polygon': q => ({ ok: t => t === 'Circle' || t === 'Oval' }),
  'gs-term': q => ({ str: TERMS[q.question.match(/describes (.*)\?/)[1]] }),
  'gs-supp': q => ({ num: 180 - N(q)[0] }), 'an-triangle': q => ({ num: 180 - N(q)[0] - N(q)[1] }),
  'an-right-triangle': q => ({ num: 90 - N(q)[1] }), 'an-complement': q => ({ num: 90 - N(q)[1] }),
  // perimeter and area
  'pm-rect': q => ({ num: 2 * (N(q)[0] + N(q)[1]) }), 'pm-square': q => ({ num: 4 * N(q)[0] }), 'pm-tri': q => ({ num: N(q)[0] + N(q)[1] + N(q)[2] }),
  'pm-missing': q => ({ num: N(q)[0] / 2 - N(q)[1] }), 'pm-missing-feet': q => ({ num: N(q)[0] / 2 - N(q)[1] }),
  'pm-list': q => ({ num: N(q).reduce((a, b) => a + b, 0) }), 'pm-regular': q => ({ num: N(q)[0] * N(q)[1] }), 'pm-square-side': q => ({ num: N(q)[0] / 4 }),
  'ar-prod': q => ({ num: N(q)[0] * N(q)[1] }), 'ar-square': q => ({ num: N(q)[0] * N(q)[0] }),
  'ar-compare': q => { const [a, b, c, d] = N(q); return { str: a * b === c * d ? 'They are equal' : a * b > c * d ? 'Rectangle A' : 'Rectangle B' }; },
  'ar-composite': q => { const [a, b, c, d] = N(q); return { num: a * b + c * d }; }, 'ar-missing': q => ({ num: N(q)[0] / N(q)[1] }),
  'ap-same-perim': q => { const [a, b, c, d] = N(q); return { str: a * b > c * d ? 'Rectangle A' : 'Rectangle B' }; },
  'ap-square-side': q => ({ num: Math.sqrt(N(q)[0]) }), 'ap-times': q => { const [P, k] = N(q); return { num: P / 2 / (k + 1) }; },
};

// ── run ─────────────────────────────────────────────────────────────────────────
// 1) the real data: all 17 lessons exist, kept their ids, and were converted
{
  const ctx = { window: {}, Math, Object, Error, Array, String, Number, Function }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(mathData, ctx); vm.runInContext(code, ctx);
  const sets = vm.runInContext('MATH_SETS', ctx);
  IDS.forEach(id => { const s = sets.find(x => x.id === id); if (!s) return bad(id, '', 'lesson set missing from MATH_SETS'); if (!s.fresh || s.dynamic || !s.legacyQuestions || s.legacyQuestions.length !== 8) bad(id, '', 'not converted to a fresh set (fresh/legacyQuestions) or wrongly marked dynamic'); });
  const kinds = new Set(); ctx.__k = kinds;
}
// 2) rebuild many times (stub sets: ids only, so each iteration is cheap)
const seenKinds = new Set(), sigs = {}, pos = [0, 0, 0, 0], tally = { longest: 0, total: 0 };
for (let it = 0; it < ITER; it++) {
  const ctx = { window: {}, Math, Object, Error, Array, String, Number, Function }; ctx.window = ctx; vm.createContext(ctx);
  ctx.MATH_SETS = IDS.map(id => ({ id, title: id, questions: [] }));
  vm.runInContext(code, ctx);
  for (const set of ctx.MATH_SETS) {
    let qs; try { qs = set.questions; } catch (e) { bad(set.id, '', 'build failed: ' + e.message); continue; }
    if (qs.length !== 8) bad(set.id, '', `built ${qs.length} questions, wanted 8`);
    (sigs[set.id] = sigs[set.id] || new Set()).add(qs.map(q => q.question).join('|'));
    const seenQ = new Set();
    qs.forEach(q => {
      seenKinds.add(q.kind);
      if (seenQ.has(q.question)) bad(set.id, q.question, 'duplicate question in the same set'); seenQ.add(q.question);
      const text = JSON.stringify([q.question, q.options, q.explanation, q.steps]);
      if (/NaN|undefined|Infinity|\[object|null/.test(text)) bad(set.id, q.question, 'NaN/undefined in text: ' + text.slice(0, 80));
      if (q.options.length !== 4 || new Set(q.options).size !== 4) return bad(set.id, q.question, 'options are not 4 distinct');
      if (!(q.correctIndex >= 0 && q.correctIndex < 4)) return bad(set.id, q.question, 'bad correctIndex');
      if (!Array.isArray(q.steps) || q.steps.length < 3 || q.steps.some(s => typeof s !== 'string' || !s.trim())) bad(set.id, q.question, 'needs 3+ worked steps');
      if (!q.explanation) bad(set.id, q.question, 'no explanation');
      pos[q.correctIndex]++; tally.total++;
      const lens = q.options.map(o => o.length), L = lens[q.correctIndex]; if (lens.every((x, i) => i === q.correctIndex || x < L)) tally.longest++;
      const chk = CHECK[q.kind];
      if (!chk) return bad(set.id, q.question, `no checker for kind "${q.kind}" — add a case to scripts/test-fresh.js`);
      let want; try { want = chk(q); } catch (e) { return bad(set.id, q.question, `checker crashed (${e.message}) — question shape changed?`); }
      if (!want) return bad(set.id, q.question, 'checker could not re-derive the question');
      const right = q.options[q.correctIndex], wrongs = q.options.filter((_, i) => i !== q.correctIndex);
      if (want.special === 'longest') {
        const v = q.options.map(inchesOf), best = Math.max(...v);
        if (v[q.correctIndex] !== best || v.filter(x => x === best).length !== 1) bad(set.id, q.question, 'the keyed answer is not the single longest: ' + JSON.stringify(q.options) + ' key ' + q.correctIndex);
      } else if (want.ok) {
        if (!want.ok(right)) bad(set.id, q.question, `keyed answer "${right}" is not correct`);
        wrongs.forEach(w => { if (want.ok(w)) bad(set.id, q.question, `wrong option "${w}" is also correct`); });
      } else if (want.str !== undefined && !(want.num !== undefined && want.str.endsWith(' cups') && false)) {
        if (right !== want.str) bad(set.id, q.question, `keyed "${right}" but the question works out to "${want.str}"`);
        wrongs.forEach(w => { if (w === want.str) bad(set.id, q.question, `wrong option equals the answer "${want.str}"`); });
        if (want.num !== undefined) wrongs.forEach(w => { const v = val(w); if (v !== null && near(v, want.num)) bad(set.id, q.question, `wrong option "${w}" has the same value as the answer`); });
      } else if (want.num !== undefined) {
        const v = val(right); if (v === null || !near(v, want.num)) bad(set.id, q.question, `keyed "${right}" but the question works out to ${want.num}`);
        wrongs.forEach(w => { const x = val(w); if (x !== null && near(x, want.num)) bad(set.id, q.question, `wrong option "${w}" equals the answer ${want.num}`); });
      }
    });
  }
}
// 3) every checker is exercised, every lesson really is fresh, answer positions and lengths are not biased
Object.keys(CHECK).forEach(k => { if (!seenKinds.has(k)) bad('(all)', k, 'checker never exercised — the generator was renamed or removed?'); });
IDS.forEach(id => { const n = sigs[id] ? sigs[id].size : 0; if (n < Math.min(ITER, 100) * 0.9) bad(id, '', `only ${n} different sets in ${ITER} builds — not fresh enough`); });
pos.forEach((c, i) => { const p = c / tally.total; if (p < 0.18 || p > 0.32) bad('(all)', 'answer positions', `correct answer is option ${'ABCD'[i]} ${(p * 100).toFixed(0)}% of the time`); });
if (tally.longest / tally.total > 0.4) bad('(all)', 'answer length', `the correct answer is the longest option ${(tally.longest / tally.total * 100).toFixed(0)}% of the time`);

if (problems.length) { console.error(`✗ math-fresh: ${problems.length} problem(s)\n  ` + problems.join('\n  ')); process.exit(1); }
console.log(`✓ math-fresh: ${IDS.length} lessons × ${ITER} builds, ${seenKinds.size} question kinds, ${tally.total} questions re-derived (answers A–D ${pos.map(c => Math.round(c / tally.total * 100) + '%').join('/')}, correct answer longest ${(tally.longest / tally.total * 100).toFixed(0)}%)`);
