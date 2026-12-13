// mission.js — the home screen's "Today's Reading Mission": three short jobs that both help and stretch a child.
//   1. a Reading Skills round (the skill they need most)        -> skills-quiz.html
//   2. a story picked for how their recent quizzes went          -> read.html   (challenge / just right / warm-up)
//   3. their spelling-list words, when there are any             -> spelling-practice.html
// Finish them all and today's bonus XP unlocks. Pure functions, covered by scripts/check.js.
(function () {
  var BONUS_XP = 25, MASTER_TRIES = 8, MASTER_ACC = 0.8;

  function share(p) { return (p.quizScore || 0) / (p.quizTotal || 5); }
  function ms(p) { var t = p.completedAt || p.timestamp; return t && t.toMillis ? t.toMillis() : (typeof t === 'number' ? t : 0); }

  // How the last few story quizzes went -> how far to stretch.
  //   >= 85%: a challenge (a grade up) | 60-84%: just right | below 60%: a warm-up two grades down
  function difficultyFrom(progress) {
    var recent = (progress || []).slice().sort(function (a, b) { return ms(b) - ms(a); }).slice(0, 5);
    if (recent.length < 2) return { delta: 0, label: 'Just right', note: 'A story to get started.', avg: null };
    var avg = recent.reduce(function (s, p) { return s + share(p); }, 0) / recent.length;
    var pct = Math.round(avg * 100);
    if (avg >= 0.85) return { delta: 1, label: 'Challenge', note: 'Your last quizzes averaged ' + pct + '%. Time to stretch!', avg: pct };
    if (avg >= 0.6) return { delta: 0, label: 'Just right', note: 'Your last quizzes averaged ' + pct + '%. This one fits you.', avg: pct };
    return { delta: -2, label: 'Warm-up', note: 'An easier one to build confidence. Your last quizzes averaged ' + pct + '%.', avg: pct };
  }

  // The unread story whose reading level is closest to (grade + delta).
  function pickStory(stories, readIds, grade, diff, rand) {
    var target = grade + diff.delta;
    var pool = (stories || []).filter(function (s) {
      return !s.book && !readIds[s.id] && s.level !== 'challenge' && typeof s.rg === 'number' && s.rg <= grade + 4;
    }).map(function (s) { return { s: s, d: Math.abs(s.rg - target) }; }).sort(function (a, b) { return a.d - b.d; });
    if (!pool.length) return null;
    var top = pool.slice(0, 3);
    return top[Math.floor((rand ? rand() : Math.random()) * top.length)].s;
  }

  // The skill to work on next (same rule as the Reading Skills hub).
  // `combined` (optional) = skill-report.js combinedStats: skill rounds + practice tests + story-quiz questions. "Got it" still comes
  // from the skill rounds alone, but WHICH open skill is next is ranked on all the evidence, so a skill he keeps missing in stories comes first.
  function nextSkill(skills, skillStats, combined) {
    var st = skillStats || {}, all = combined || st;
    var open = (skills || []).filter(function (sk) { var s = st[sk.id]; return !(s && s.t >= MASTER_TRIES && s.c / s.t >= MASTER_ACC); });
    if (!open.length) return (skills || [])[0] || null;
    function key(sk) { var s = all[sk.id]; return (s && s.t >= 4) ? s.c / s.t : -1; }
    return open.map(function (sk, i) { return { sk: sk, i: i }; }).sort(function (a, b) { return key(a.sk) - key(b.sk) || a.i - b.i; })[0].sk;
  }

  // o: { today:'YYYY-MM-DD', grade, stories, progress, stats, skills, rand }
  function buildMission(o) {
    var stats = o.stats || {}, today = o.today;
    var readIds = {};
    (stats.completedStoryIds || []).forEach(function (id) { readIds[id] = 1; });
    (o.progress || []).forEach(function (p) { readIds[p.storyId] = 1; });
    var diff = difficultyFrom(o.progress);
    var tasks = [];

    var combined = (typeof SkillReport !== 'undefined' && SkillReport.combinedStats) ? SkillReport.combinedStats(stats.skillStats, stats.ptHistory, o.progress, o.stories) : null;
    // The Reading Course (reading-course.js, passed in as o.course) decides the skill when it has a unit up next; otherwise the weakest-skill rule.
    var cn = o.course && o.course.next && o.course.next.kind === 'unit' ? o.course.next : null;
    var courseSk = cn ? (o.skills || []).filter(function (s) { return s.id === cn.skillId; })[0] : null;
    var sk = courseSk || nextSkill(o.skills, stats.skillStats, combined);
    if (sk) tasks.push({ id: 'skill', emoji: sk.emoji, title: sk.title, sub: courseSk ? 'Reading Course · skill ' + cn.unitNumber + ' of ' + (o.course.unitsTotal || 13) : 'Reading Skills round', href: 'skills-quiz.html?skill=' + sk.id, done: stats.lastSkillDate === today });

    var todays = (o.progress || []).filter(function (p) { return ms(p) && new Date(ms(p)).toISOString().slice(0, 10) === today; })
      .sort(function (a, b) { return ms(b) - ms(a); })[0];
    var doneStoryToday = !!todays;
    var story = pickStory(o.stories, readIds, o.grade || 4, diff, o.rand);
    var courseStory = cn && cn.action === 'story' && cn.picks && cn.picks.length ? (o.stories || []).filter(function (s) { return s.id === cn.picks[0]; })[0] : null;
    if (courseStory) story = courseStory;   // the course's story practice for this skill
    if (todays) {
      var read = (o.stories || []).filter(function (s) { return s.id === todays.storyId; })[0];
      tasks.push({ id: 'story', emoji: (read && read.coverEmoji) || '📖', title: read ? read.title : 'A story', sub: 'Read today. Quiz: ' + (todays.quizScore || 0) + '/' + (todays.quizTotal || 5), href: 'library.html', done: true });
    } else if (story) tasks.push({ id: 'story', emoji: story.coverEmoji || '📖', title: story.title, sub: courseStory ? 'Reading Course practice: ' + cn.title : diff.label + ' story · ' + diff.note, href: 'read.html?story=' + story.id, done: doneStoryToday, badge: diff.label });

    var ws = stats.wordStats || {};
    var toLearn = Object.keys(ws).filter(function (w) { return ws[w].m > 0 && ws[w].s < 3; }).length;
    if (toLearn > 0 || stats.wordPracticeDate === today) tasks.push({ id: 'words', emoji: '📋', title: 'Spelling words', sub: toLearn + ' word' + (toLearn === 1 ? '' : 's') + ' to learn', href: 'spelling-practice.html', done: stats.wordPracticeDate === today });

    var doneCount = tasks.filter(function (t) { return t.done; }).length;
    var complete = tasks.length > 0 && doneCount === tasks.length;
    return { tasks: tasks, doneCount: doneCount, complete: complete, bonusXp: BONUS_XP, bonusClaimed: stats.missionBonusDate === today, difficulty: diff };
  }

  window.Mission = { BONUS_XP: BONUS_XP, difficultyFrom: difficultyFrom, pickStory: pickStory, nextSkill: nextSkill, build: buildMission };
})();
