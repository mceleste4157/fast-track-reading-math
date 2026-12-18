// plan-lock.js — "break mode": while the parent has the app lock on and today is a plan day, every page except the ones the plan itself needs
// sends the child back to plan.html until all of today's blocks (and any make-up blocks) are done.
//   Load it in the <head> AFTER break-plan.js. Pages that are part of the work (ALLOW) do not need it, and neither do the parent pages.
//   The "done for today" flag is localStorage `planUnlocked_<readerId>` = the local date; ONLY plan.html writes it, after reading the day from the database
//   (or because the parent opened the day in the portal: breakPlan.unlockedOn). A new device or cleared storage therefore starts locked and plan.html re-checks.
(function (root) {
  // pages the blocks send him to (reading, quizzes, results, math, skill rounds, practice tests, the story shelf) and the sign-in / plan screens
  var ALLOW = ['plan', 'checkup', 'login', 'read', 'quiz', 'results', 'math-quiz', 'math-results', 'math-course', 'skills', 'skills-quiz', 'reading-course', 'practice-test', 'library',
    'parent', 'parent-portal', 'parent-auth', 'admin-dashboard', '404', 'demo-seed'];
  function pageName(path) { var m = /([^\/]*)$/.exec(path || ''); var n = (m ? m[1] : '').replace(/\.html$/, ''); return n || 'index'; }

  // -> true when this page must be replaced by plan.html
  function blocked(BP, profile, page, unlockedDay, today) {
    if (!BP || !profile || !profile.readerId || ALLOW.indexOf(page) >= 0) return false;
    var S = BP.settings(profile.breakPlan);
    return BP.locked(S, today, unlockedDay);
  }
  function check() {
    try {
      var profile = JSON.parse(localStorage.getItem('readerProfile')), BP = root.BreakPlan;
      if (!profile || !BP) return false;
      var today = BP.iso(new Date()), page = pageName(root.location.pathname);
      var done = localStorage.getItem('planUnlocked_' + profile.readerId);
      if (blocked(BP, profile, page, done, today)) { root.location.replace('plan.html?locked=1'); return true; }
    } catch (e) {}
    return false;
  }
  var api = { ALLOW: ALLOW, pageName: pageName, blocked: blocked, check: check };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') { root.PlanLock = api; check(); }
})(typeof window !== 'undefined' ? window : this);
