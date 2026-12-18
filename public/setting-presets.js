// setting-presets.js — "quick setups" for a child's settings in the parent portal: fill many form fields with one tap, so nothing has to be changed one by one.
// The portal fills the form and shows what changed; nothing is saved until the parent presses Save (so closing the form undoes it).
//   unlock   Unlock everything   every gate and limit off: for testing the app, or to let a child roam freely
//   program  Full catch-up program   all the learning structure on: reading goal + typed Daily Check, math gate and time, the Winter Break Plan, in-order course
//   standard Recommended   back to the recommended ⭐ values (the Winter Break Plan is left as it is)
// Keys are the ids of the form fields in parent-portal.html (check.js makes sure each exists and that each value is one of the field's options).
// Pure: SettingPresets.fields(id, ctx) -> { fieldId: value } with ctx = { today:'YYYY-MM-DD', bpStart, bpEnd, bpWeekends:'on'|'off', bpUnit }.
// Browser: window.SettingPresets. Node: require().
(function () {
  var PRESETS = [
    { id: 'unlock', emoji: '🔓', title: 'Unlock everything', blurb: 'For testing, or to let your child go anywhere: Math Zone always open, no daily reading goal or test, no math or screen time limit, every course unit open, every day available.' },
    { id: 'program', emoji: '🚀', title: 'Full catch-up program', blurb: 'All the structure on: 30 minutes of reading and a typed Daily Check (80%) before math, math time and the Winter Break Plan switched on in Break mode (the app stays locked until the morning and afternoon sessions of the day, at least 45 minutes of real work each, are done; missed blocks come back as make-up), course units in order.' },
    { id: 'standard', emoji: '⭐', title: 'Recommended settings', blurb: 'Back to the recommended values for the goals, math unlock, daily test, time limits and unit locks. The Winter Break Plan is left as it is.' }
  ];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function addDays(iso, n) { var p = String(iso).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  // what each preset sets; the values must be options of the form fields
  var BASE = {
    unlock:   { 'f-math-unlock': '0', 'f-read-mins': '0', 'f-test-mode': 'off', 'f-math-mins': '0', 'f-course-unlock': 'on', 'f-screen-mins': '0', 'f-bp-lock': 'off' },
    program:  { 'f-goal': '10', 'f-math-unlock': '3', 'f-read-mins': '30', 'f-test-mode': 'type', 'f-test-pass': '80', 'f-test-qs': '10', 'f-math-mins': '20', 'f-course-unlock': 'off', 'f-screen-mins': '120', 'f-bp-on': 'on', 'f-bp-min': '23', 'f-bp-lock': 'on' },
    standard: { 'f-goal': '7', 'f-math-unlock': '3', 'f-read-mins': '30', 'f-test-mode': 'type', 'f-test-pass': '80', 'f-test-qs': '10', 'f-math-mins': '10', 'f-course-unlock': 'off', 'f-screen-mins': '60' }
  };

  function fields(id, ctx) {
    var out = {}, b = BASE[id]; if (!b) return null;
    ctx = ctx || {};
    Object.keys(b).forEach(function (k) { out[k] = b[k]; });
    if (id === 'program') {
      // the plan runs from the day it is switched on (or the date already entered) for two weeks (or the end date already entered, if it is still ahead)
      var today = ctx.today;
      var running = !!(ctx.bpStart && ctx.bpEnd && ctx.bpEnd >= today && ctx.bpEnd >= ctx.bpStart);   // dates already entered and not over: keep them
      out['f-bp-start'] = running ? ctx.bpStart : today;
      out['f-bp-end'] = running ? ctx.bpEnd : addDays(today, 13);
    }
    return out;
  }
  // presets that also make the app available on all 7 days
  function allDays(id) { return id === 'unlock' || id === 'program'; }

  var LABELS = {
    'f-goal': 'Weekly reading goal', 'f-math-unlock': 'Stars to unlock the Math Zone', 'f-read-mins': 'Daily reading time', 'f-test-mode': 'Test after reading', 'f-test-pass': 'Score needed on the test',
    'f-test-qs': 'Questions in the test', 'f-math-mins': 'Daily math time limit', 'f-course-unlock': 'Grade 4 course unit locks', 'f-screen-mins': 'Daily screen time limit',
    'f-bp-on': 'Winter break plan', 'f-bp-start': 'Plan first day', 'f-bp-end': 'Plan last day', 'f-bp-min': 'Learning time per session', 'f-bp-lock': 'Break mode (app lock)'
  };

  var api = { PRESETS: PRESETS, LABELS: LABELS, fields: fields, allDays: allDays, addDays: addDays };
  if (typeof window !== 'undefined') window.SettingPresets = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
