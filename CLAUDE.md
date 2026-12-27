# FAST Track Reading & Math — Claude Code Guide

## Project
- **Firebase project:** `school-cbdc7` (school-cbdc7.web.app)
- **GitHub repo:** mceleste4157/fast-track-reading-math
- **Stack:** Vanilla HTML/CSS/JS, Firebase SDK v10 (compat, CDN), Firestore, Firebase Auth, Firebase Hosting

## Deploy
```bash
# Hosting + rules
firebase deploy --only hosting,firestore:rules

# Hosting only (faster, no rule changes)
firebase deploy --only hosting
```

## Git workflow — always push after changes

After every session, commit and push to GitHub:
```bash
cd /Users/mark/Desktop/school-app

# Stage changed files specifically (not git add -A)
git add public/<changed-files> firestore.rules

# Commit
git commit -m "Description of changes"

# Push to main
git push origin main
```

Branch naming for larger features: `feature/`, `fix/`, or `chore/` prefix.

## Firebase rules (who can read/write what)
- Rules file: `firestore.rules`. Kids don't sign in — the **parent's** Firebase sign-in stays on the device and a child's
  data is only readable/writable by the parent who owns that child (`StudentProfiles/{readerId}.parentUid`).
  Every page that touches Firestore must load `firebase-auth-compat.js` (otherwise requests are anonymous and rejected)
  and kid pages load `auth-guard.js` (sends you to sign-in if the parent's session expired). `scripts/check.js` enforces both.
- A child's `readerId` = the id of their StudentProfiles document. Only Leo (`leo-school-2024-fixed`) predates that and is
  listed explicitly in the rules (`legacyReader/legacyOwner`).
- A new collection needs a `match` block in the rules or every save to it fails silently (this bit SpellingProgress and StoryRatings).
- Admin = the account with email celeste1311@gmail.com (reads everything; dashboard).
- Deploy rules with: `firebase deploy --only firestore:rules` (hosting deploys automatically from main).
- Test rules locally: `npm run test:rules` (Firestore emulator; needs Java). Checks: `npm run check`.
- Derived data: `public/stories-meta.js` and `public/stories-vocab.js` are generated from `stories.js` — run `npm run build:data`
  after editing stories (check.js fails if they're stale). Practice sets that are "new every time" live in `math-practice.js` (older topics) and `math-grade4.js` (Grade 4 course).

## Code conventions
- Firebase SDK loaded via `/__/firebase/10.0.0/*.js` (hosting auto-config)
- Real-time data: use `onSnapshot` for live views, `.get()` for one-time reads
- All Firestore writes include `timestamp: firebase.firestore.FieldValue.serverTimestamp()`
- Escape user content with `escHtml()` before injecting into innerHTML
- CSS variables in `:root` — Inter font, `--purple: #7c3aed`, `--teal: #0891b2`

## Auth model
- Parents log in via Firebase Auth (email/password) on `login.html`
- After auth, parent sees kid selector — tap a kid to start their session
- Kid session stored in `localStorage.readerProfile`
- Parent portal (`parent-portal.html`, `parent.html`) requires a 4-digit portal PIN
- PIN stored in `ParentProfiles/{uid}.portalPin`
- Student Switch User button requires parent PIN (enforced on `index.html`)

## Key collections
| Collection | Purpose |
|---|---|
| `StudentProfiles` | Kid profiles (name, grade, PIN, avatar, math settings) |
| `ParentProfiles`  | Parent accounts (email, displayName, portalPin) |
| `Progress`        | Reading quiz results |
| `MathProgress`    | Math quiz results |
| `TypingProgress`  | Typing lesson results |
| `StudentStats`    | Streak, badges, weekly counts |
| `StudentActivity` | Activity log (story/math/skills completions) |
| `Suggestions`     | Parent suggestions (admin-only read) |

## Reading Skills Coach
- `skills.html` (hub) + `skills-quiz.html` (rounds). Content: `skills-data.js` (13 FAST grade-4 skills + the three question banks),
  `skills-literary.js` and `skills-informational.js` (passage rounds); `skills-more.js`, `skills-poetry.js`, `skills-extra.js` and `skills-extra2.js` add more rounds/questions
  on top (they must load after the first three, and every skills file must be in check.js section 2c, sw.js, index.html and both skills pages).
  Passage markup also supports `- ` bullet and `1. ` numbered list blocks. All original text; `scripts/check.js` validates keys.
- Progress lives on `StudentStats`: `skillStats.<skillId>.{c,t}` (first-try correct / attempted) and `skillsXp` (also added into `totalXp`;
  results.html and math-results.html add `skillsXp` back in when they recompute totalXp). No new collection, so no rules change.

## This week (parent portal)
- `this-week.js` (`ThisWeek.build`, Node-requirable, pure) makes one card per child for the top of `parent-portal.html` ("📆 This week", filled by `loadThisWeek(children)`): 7 LOCAL-day dots (quizzes + math sets + skill rounds + plan blocks that day), a headline (great/steady/light/quiet by active days), counts from `buildWeeklySummary` (weekly-summary.js; the portal passes empty skills/mathSets lists because it only needs the numbers),
  the Winter Break Plan strip (day x of y, today's 4 blocks, minutes, check-up progress, stuck lessons named from `planLog[...].goal.items`) and at most 4 notes ordered act, info, good. No new collection or rule: it reads Progress, MathProgress, StudentActivity and StudentStats per child.
- Reads are cached in `sessionStorage` (`twCard_<readerId>_<date>`, 10 minutes, version field `v`; bump `v` if the card shape changes) and the Refresh button bypasses the cache, to protect the Firestore free read quota. check.js section 2n covers it.

## AI grading of typed answers (Gemini, opt-in, needs setup by the owner)
- Only for the Daily Check in typed mode, and only when the built-in grader (`DailyGoal.gradeTyped`) returns 'unclear' AND the parent turned on "AI helper for typed answers" (`StudentProfiles.aiGrading`, default off; portal Daily Goal box; quick setups never touch it). Then `daily-test.html` calls the callable `gradeAnswer` (9 s timeout) with { question, correct, wrong[], answer } only: no name, ids or story text. 'correct'/'wrong' finish the question; 'unclear', any error, offline or the daily cap fall back to the normal "I couldn't tell" nudge and Show choices. `typedStats.ai` counts answers the AI decided (parent.html shows it under "Typed answers in the Daily Check").
- Server side: `functions/` (`index.js` the callable, `grader.js` pure logic: validate, prompt, request, parse, judge; `smoke-test.js`). Requires a signed-in caller, caps 300 answers per parent per day (`AiGradeUsage/{uid}_{day}`, admin SDK only, so no rules entry), never logs answers, key in the Firebase secret `GEMINI_API_KEY`, model in `grader.js` MODEL (override with the `GEMINI_MODEL` param). The reply is schema-limited to correct/wrong/unclear and anything else counts as unclear, so a bad reply can never mark an answer right. The child's typed text is sent quoted as data with an instruction to ignore commands inside it.
- The GitHub deploy is hosting-only on purpose: functions are deployed BY HAND after the owner sets them up: enable the Blaze plan, create a Gemini API key in a billing-enabled Google project (the free tier lets Google use and human-review submitted content, the paid tier does not), `firebase functions:secrets:set GEMINI_API_KEY`, `cd functions && npm install`, `GEMINI_API_KEY=... node functions/smoke-test.js` (expects correct / wrong / unclear; fix MODEL if it errors), then `firebase deploy --only functions`. check.js section 2q tests grader.js with a fake fetch and the wiring; the real Gemini call has NOT been exercised from this repo.

## Quick setups (parent portal)
- `setting-presets.js` (`SettingPresets`, Node-requirable, pure) holds the one-tap presets at the top of the child's settings form in `parent-portal.html`: **Unlock everything** (Math Zone always open, no reading goal/test, no math or screen limit, all course units and all 7 days open; for testing), **Full catch-up program** (30 min reading + typed Daily Check at 80%, math gate 3 stars, 20 min math, 2-hour screen limit so the plan fits, Winter Break Plan on in Break mode (app lock) for 2 weeks from today or the dates already entered, units in order, goal 10 stories/week) and **Recommended settings** (the ⭐ values; leaves the plan alone).
- A preset only FILLS THE FORM (keys are the form field ids) and lists what changed; nothing is saved until the parent presses Save, so closing the form cancels it. check.js section 2p checks every field id exists and every preset value is an option of its select. To add a preset or setting: add it to `BASE`/`LABELS` in the module and the form field to parent-portal.html.

## Winter Break Plan
- `break-plan.js` (`BreakPlan`, Node-requirable, pure) + `plan.html` (the child's day) + `checkup.html` (placement) + `session-bar.js` (the floating timer). Setting: `StudentProfiles.breakPlan = { on, start, end, weekends, blockMin, schoolUnit }` (portal: "Winter break plan"; synced via login.html and refreshed by index.html / plan.html). All dates are LOCAL dates (not UTC).
- Day = morning + afternoon session, each a reading block and a math block (`BLOCKS`). A block is DONE only when its GOAL is met (evidence read from saved results: MathProgress, Progress, StudentActivity, ptHistory since the block started) AND the active seconds reach the WHOLE block (`MIN_SHARE` = 1; it was 60% before). `blockMin` is minutes per block (portal select "Learning time per session": 15/20/23/25/30 = 30/40/45+/50/60 minutes a session; default and the Full catch-up preset use 23, so a session is at least 46 active minutes). The timer running out never finishes a block (state `overtime`); a goal met early waits for the time (`goalmet`). 3 failed tries on a lesson = "stuck": flagged for the parent, counts as handled.
- Goals are frozen when a block starts (`StudentStats.planLog.<date>.<blockId> = { startedAt, secs, done, goal, stuck }`); before that they are previews from the live queue. Timer: plan.html writes `localStorage.planActive_<readerId>`; session-bar.js (on every activity page, enforced by check.js 2m) adds ACTIVE seconds only (page visible and input in the last 3 min), never moves time backwards, and is not loaded on plan/login (nor on checkup, except the mid-break re-check `checkup.html?round=2`). During a math block math-quiz.html skips the Math Zone unlock and the daily math limit (`IN_PLAN_MATH`).
- Math queue (`mathQueue`/`mathGoals`): morning math = the school unit (`schoolUnit`) then new units; afternoon math = gaps (check-up weak/review units BEFORE the school unit); strong units (4/4) are skipped. Empty queue -> a `mathAny` review goal (16 questions at 75%) so a block can always be finished. Reading: morning = the Reading Course step (skill rounds or story/test), afternoon = a new story at 80%.
- Check-up (`CHECKUP_PARTS`): mathA (units 1-6) and mathB (7-12) 4 questions per unit via `MathCourse.sample`, `vocab` 4 per bank skill, and FAST Practice Test 2 (read from ptHistory). Saved in `StudentStats.checkup = { parts, math:{unit:{c,t}}, vocab:{skill:{c,t}} }`; levels: 4/4 strong, 3/4 review, under 3/4 weak. Plan blocks stay locked until all 4 parts are done.
- **Break mode (app lock + make-up)**: `breakPlan.lock` (portal "Mode": School mode / Break mode), `lockSince` (the day Break mode was switched on; set by the portal, kept while it stays on) and `unlockedOn` (portal "Today only: open the app for today", a parent override for one date). `BreakPlan.locked(S, today, unlockedDay)` is true on an active plan day until `localStorage.planUnlocked_<readerId>` = today. ONLY plan.html writes that flag (when every block incl. make-up is done, or `S.unlockedOn` is today; it removes it otherwise), so a new device starts locked and plan.html re-checks the database. `plan-lock.js` (Node-requirable, in the <head> after break-plan.js of every kid page that is NOT in `PlanLock.ALLOW`) redirects to `plan.html?locked=1`; ALLOW = plan, checkup, login, read, quiz, results, math-quiz, math-results, math-course, skills, skills-quiz, reading-course, practice-test, library + the parent pages. A new kid page therefore needs the two script tags unless it is part of the plan's work (check.js 2r fails otherwise). index.html calls `PlanLock.check()` again after it refreshes the profile, login.html syncs breakPlan, plan.html refreshes it on load.
- **Make-up is currently OFF** (parent's choice): `makeupOwed` returns nothing unless `breakPlan.makeup === true` (no portal field yet; add one to the Break-mode form to bring it back). The text below describes how it works when on.
- **Optional make-up on rest days**: on weekends / days off (`where()` = 'rest') in Break mode, plan.html calls `makeupOwed(S, log, today, true)` and shows the owed blocks as an optional card (nothing locked, no effect on the day's completion); computeDay then builds only make-up specs.
- **Make-up**: `BreakPlan.makeupOwed(S, planLog, today)` counts, for plan days from `lockSince` up to yesterday, every regular block (4 a day) that is not `done`, minus make-up blocks done on earlier days. Today gets up to `MAKEUP_MAX` (2) make-up reading and 2 make-up math blocks (`mu1-reading`, `mu1-math`, `mu2-...`, session 'makeup', stored in `planLog.<date>` like the others, same 23-minute rule); the rest of the debt waits for later days. Goals come from `makeupGoals` (new stories / next lessons not used by today's own blocks; a started block keeps its goal). This-week note in the parent portal says what is still owed. A debt left after the last plan day is not collected. Portal save keeps `lockSince`; turning Break mode off and on again restarts the count (forgives the debt). check.js 2r covers it.
- **Plan money (opt-in)**: `breakPlan.pay = { on, budget (cents), since }` (portal "💰 Money for the plan"; quick setups never touch it). The parent sets ONE number, the most he can be paid for the whole break (e.g. $30); `BreakPlan.deriveRates(budget, planDaysLeft)` turns it into cents per first-try right / first-try miss (2.5x) / finished block (half of a perfect day's pay comes from the 4 block bonuses, half from ~45 answers a day) and `wallet` never lets the saved total pass the budget. `pay.right/wrong/block` are only read when there is no budget (old saves; defaults 2c / 5c / 25c). Only work inside plan blocks counts, first-try only: `BreakPlan.payDocs` turns MathProgress (`firstTry`, a NEW field saved by math-results.html; older docs lack it and are skipped), Progress (`answers[].attempts === 1`) and skills StudentActivity (`starsEarned` of `quizTotal`) into {r, w}; `blockPays` gives each result to the latest-started block whose window (start to doneAt, or the end of that day while open) contains it, so nothing is counted twice and work after the day is finished counts for nothing. plan.html stores `rec.pay = {r, w, c, f}` in `planLog` (f=1 once the day is over: rates frozen, never recomputed). `BreakPlan.wallet(S, planLog, paid, today)` folds the days: a day adds the sum of its blocks, EACH block floored at $0 (a bad block never cancels a good one), and a MISSED plan day (after `pay.since`, fewer than 4 regular blocks done; make-up blocks do not redeem it) halves the saved total (rounded down). Balance = that minus `StudentStats.moneyPaid`, which parent.html raises with its "paid out" button (plus `moneyPaidLog`); the plan expects one payout at the end of the break. Note: `quizScore` always equals `quizTotal` for story and math quizzes (a question only finishes when it is right), so first-try data is the only real accuracy signal. Plan block goals therefore use FIRST-TRY accuracy (`right1`/`ratio` in break-plan.js: math sets and math review 75%, new story quiz 80%, skill rounds 70% as before); results saved without first-try detail fall back to `score`. Escape hatch so nothing traps him: 3 tries on one lesson, or 3 new stories, under the mark = "needs a grown-up" (flagged on the parent page and This week card, block can finish). check.js 2s covers it.
- **Breaks, rewards, mid-break re-check** (all in break-plan.js + plan.html; settings `breakPlan.rest` 0/3/5/10 (default 5), `recheck` (default on), `rewards` [{t, d}] up to 4; portal fields `f-bp-rest`, `f-bp-recheck`, `f-rw-1..4-t/-d`):
  - **Break**: `breakOffered` / `restFor` in plan.html show a skippable break card in place of the Start button of `am-math`/`pm-math`, only within 30 minutes (+ the break length) of the reading block being finished. State in localStorage `planBreak_<rid>` only (no database); the block timer has not started yet so a break never costs working time. Make-up blocks get no break.
  - **Re-check**: `settings().recheckDate` = the middle plan day (needs 6+ plan days). `BreakPlan.recheckDue(S, today, stats)` (check-up complete, re-check not complete, today >= recheckDate, so a missed re-check stays due) makes the afternoon MATH block's goal `{ type: 'recheck', parts }` (`recheckGoal`); a block that already started keeps its frozen goal. The parts are the check-up's math A, math B and vocab (no practice test) on `checkup.html?round=2`, saved in `StudentStats.recheck = { parts: { id: { d, at, secs } }, math, vocab }`; `evaluate` counts a part only if `at` is after the block started. session-bar.js runs on checkup.html only with `round=2` so the block's time counts. `placement()` POOLS check-up + re-check (8 answers a unit); `growth(stats)` compares each unit/skill's level before vs after (plan.html card, checkup hub, parent.html, This week note). Re-check answers earn or lose no per-answer money (a diagnostic), the finished block still pays its bonus.
  - **Excused days**: `breakPlan.excused` [YYYY-MM-DD] (portal "Days off", saved with the form). `planDays()` skips them, so an excused day is simply not a plan day: `where()` says 'rest' (plan.html "Day off 🌴"), `locked()` is false, `makeupOwed`, `wallet` (no halving), `summarize`, rewards and the money rates (`payRates` counts the remaining days) all ignore it; excusing every day is ignored. It lives in the profile (not StudentStats) so plan-lock.js, login sync and every page see it without extra reads.
  - **Final practice test**: `finalDue(S, today, stats)` = the LAST plan day (excused days are not plan days, so it moves back) and an untaken test of `FINAL_TESTS` (pt-7, pt-6, pt-4) exists: the `pm-reading` goal becomes `{ type: 'test', testId, final: true }` (frozen once the block starts). `finalReport(stats)` = Practice Test 2 (the check-up's) vs the final one, with skills (`k`), shown in plan.html (`finalCard`), parent.html and This week.
  - **Rewards**: `rewardStatus(S, planLog, given, today)` = full days (all 4 regular blocks finished, make-up does not count) against each reward's day count; progress never goes down. Given = `StudentStats.rewardsGiven` (array of reward keys, arrayUnion from the "Given" button in parent.html). plan.html shows `rewardCard`; This week notes earned-but-not-given rewards. check.js 2t covers all of it.
- Parent.html "Winter Break Plan" section shows the check-up, placement, per-day blocks/minutes and stuck lessons. No new collection, no rules change. check.js section 2m covers all of it.

## Reading Course
- `reading-course.js` (`ReadingCourse`, Node-requirable, pure) = the 13 FAST skills in 3 phases (one per FAST reporting category: rgv vocabulary, ri informational, rp prose/poetry), 13 units, a FAST practice test after each phase (`CHECK_TESTS` pt-1/pt-3/pt-5 by position) and a final pt-7.
  A unit is done when skill rounds are "Got it" (8+ answered, 80%, from `skillStats`) AND 3+ story-quiz questions of that skill were answered (only for skills with at least 10 stories carrying it; `storyPicks` suggests unread stories). Nothing is locked.
- Phase ORDER comes from the parent: `StudentProfiles.fastResults = { rgv, ri, rp }` each `below|near|above` (portal: "Latest FAST reading report"; synced via login.html, index.html and reading-course.html). Below-the-Standard phases go first; default order is rgv, ri, rp.
- `status({skills, skillStats, ptHistory, progress, meta, fastResults, grade})` returns phases/units/next. Used by reading-course.html (map), skills.html (course card), index.html + mission.js (`Mission.build({course})`: the mission's skill and story follow the course), parent.html ("Reading Course" section), prep.html (tile). `practice-test.html?test=pt-3` deep-links into a test.
  check.js section 2l covers it. No new collection, so no rules change.
- Nonfiction Power needs a deep pool of reading-level stories: check.js 2l fails if fewer than 15 unread stories at his level (rg <= grade + 1.5) practise any of the four `ri` skills. To add passages for a skill, write the quiz questions with the stems in `SkillReport.RULES`
  (text-features: "Which heading/section...", "text structure", "organized", timeline/sequence of; claim-evidence: "Which detail best supports...", "Which reason..."; author-perspective: "What does the author want/believe...", "Why does the author..."; central-idea: "main idea").
  Keep the correct answer from being the longest option, put the correct answer in a mix of positions, bold each vocabulary word once in the text, aim for reading grade under 5.5 (the estimator treats bullet lines without periods as one long sentence), then `npm run build:data`.

## FAST skills report
- `skill-report.js` (`SkillReport`, also `require`-able in Node) combines three data sources by reading skill: `StudentStats.skillStats` (Skills Coach rounds), `ptHistory[].k` (practice tests) and story-quiz answers
  (`Progress.answers[i]` = {correct, attempts}; only each story's FIRST quiz counts, first-try right only). No new data is stored.
- Story questions are sorted into the 13 FAST skills plus `inference` and `details` by regex rules on the question text (`SkillReport.classify`). `scripts/build-data.js` writes one letter per question into `stories-meta.js` as `qs`
  (so a new story needs `npm run build:data`; check.js 2k fails if `qs` is stale or the classifier stops matching the common stems).
- Used by: parent.html (the "FAST Skills Report" section), skills.html ("Up next" + "why this one") and mission.js (`nextSkill(skills, skillStats, combined)`). "Got it" on the hub still comes from the rounds alone.
- A skill needs 5+ answers (`MIN_EVIDENCE`) before it is flagged; 80%+ = strong, 60-79% = building, under 60% = needs practice.

## Second question sets (read a story again, get new questions)
- 40 informational stories at the Reading Course level (rg <= 5.6, the whole pool the course offers) carry a SECOND set of 5 quiz questions: each extra question has `set: 2` and sits after the original five in `stories.js` (indexes 5-9). They practise the same Nonfiction Power skills
  (vocabulary in context, text features/structure, claim & evidence, author's purpose, central idea of a section); `garden-after-storm` (fiction) uses story skills instead.
- `story-variants.js` (`StoryVariants`, Node-requirable) decides which set a quiz shows: first read = originals, each later read on a LATER day alternates, a retry the same day repeats the set just taken. Runs are counted in localStorage `storyRuns_<readerId>` = { storyId: {n, s, d} } (quiz.html records a finished quiz; library.html tops it up from the Progress docs it already loads, so a new device knows what was read).
- Question indexes never change, so everything that uses `story.questions` just sees a bigger pool (daily test, trivia, Fix My Misses keys `storyId#index`). The quiz saves `qidx` (which story questions it asked, in order) on its result and on the Progress doc; results.html, `MissTracker.fromProgress` and `SkillReport.storyTallies` map answer i to `qidx[i]` (docs without `qidx` mean 0,1,2…). The skills report still counts only each story's FIRST quiz.
- Add or change a set: edit `scripts/second-sets/*.js` ({ storyId: [[question, CORRECT answer, wrong1, wrong2, wrong3, explanation] x 5] }), run `node scripts/add-second-sets.js` (checks stems, answer length, repeats) then `--apply` (puts the correct answer in a balanced but scrambled position, re-running replaces the old set 2), then `npm run build:data` and `npm run check` (section 2o), bump the sw.js cache name. Use the stems in `SkillReport.RULES`, and keep the correct answer from being clearly the longest option.

## Chapter books
- A chapter is an ordinary story in `stories.js` with extra fields `book` (id from `public/books.js`), `chapter` (1, 2, 3…) and, for chapters 2+, `recap` ("Last time…").
  Everything else (quiz, results, XP, vocab, Daily Check) treats it like any story. `books.js` holds `BOOKS` (title, blurb, emoji, color) plus `bookChapters`/`bookStatus`.
  `build-data.js` copies `book`/`chapter` into `stories-meta.js`. Chapters are hidden from the normal Library grids, Surprise Me, Story of the Day, the daily mission and the
  results-page suggestions (`!s.book`); they live on the Library's "Chapter Books" shelf, where chapter n+1 opens once chapter n has a Progress doc. index.html shows a
  "Your book" card; results.html shows "Next chapter" / "You finished the book". check.js section 3b validates books. No new collection, so no rules change.
- Add a book: write chapters with `book`/`chapter`/`recap` (5 questions + 3-5 vocab words each), add them with the scratchpad add-stories tool (chapters use ~150 wpm for readTimeMin),
  add the book to `BOOKS`, run `npm run build:data`, bump the sw.js cache name.

## Test prep (Fix My Misses, Fluency, Practice Tests, Talk About It)
- `prep.html` is the hub (home screen card "Test Prep"). No new collections: everything lives on `StudentStats`.
- **Fix My Misses** (`review.html`, `miss-tracker.js`): `missedQs["<storyId>#<qIndex>"] = {m, s, t, d}` (misses, right-in-a-row, last date, next review date). A miss is due the next day, one right answer pushes
  it 3 days out, two in a row (on different days) = fixed. Recorded from results.html (first-try wrong), daily-test.html and the review page itself. The first visit reads old `Progress` answers once (`missBackfill`).
  The page also drills spelling-list words (`wordStats`) as "What does ___ mean?" cards. Review XP: 3 per first-try right answer, once a day (`reviewXpDate`).
- **Weekly 1-minute check** (top card of `fluency.html`, helpers in `fluency.js`): once per Monday-to-Sunday week (local dates) the child reads a NEW grade-4 passage (220-420 words, reading grade <= 4.8, never used for a check before, unread if possible; `Fluency.pickCheck` is deterministic per week so the passage stays the same all week) out loud for exactly 60 seconds, taps the last word reached, a grown-up counts missed words. Saved apart from practice in `StudentStats.fluencyChecks` (last 30, same entry shape as `fluencyLog`) because re-reading a practice passage inflates the speed; +15 XP once a week (`fluencyCheckXpWeek` = that week's Monday). `Fluency.checkSummary` gives latest vs the average of up to 3 checks before it (5+ wpm either way = up/down). Shown in parent.html (Test Prep section), as a note in the parent portal's This week card (nudge from Thursday if not done) and as a "Weekly check ready" badge on the prep.html tile. check.js section 2h covers it.
- **Fluency** (`fluency.html`, `fluency.js`): child reads a short story passage aloud, a grown-up counts missed words; `fluencyLog` keeps the last 40 readings {d,id,w,s,e,c,r}. WCPM = (words - missed) / minutes.
  Grade-4 median norms (94/112/123 fall/winter/spring) are only a guide. +10 XP once a day (`fluencyXpDate`). No microphone is used.
- **Practice tests** (`practice-test.html`, `practice-tests.js`): 7 tests x 2 passages x 5 items (mc, two-part A/B, choose-two); a `## Heading` line in a passage shows as a section heading. Part B options must be word-for-word from the passage (check.js enforces it).
  Results go to `ptHistory` (last 20: {id,d,c,n,pct,s,k:{skill:[right,total]}}); +20 XP once a day (`ptXpDate`). To add a test, copy the shape of an existing one; skill ids come from skills-data.js.
- **Talk About It** (`discussion.js`): 3 questions per chapter (check.js requires them for every chapter) and 3 general questions for other stories. Shown in parent.html and as one random question on results.html.
- parent.html has "Test Prep" and "Talk About It" sections. check.js section 2h tests all of this.

## Grade 4 Math Course
- `math-course.js` (`MathCourse`) is the course map: 12 `UNITS` in teaching order, each with ordered `lessons` (practice-set ids) and a unit Checkpoint (set id `cp-<unit id>`, 12 questions sampled from the unit's lessons, 80% to pass).
  A lesson is "done" at 75% (same rule as math.html's "mastered"). `MathCourse.status(bestPerSet)` is a pure function returning units/lessons/next item/benchmark mastery; a unit is done only by passing its Checkpoint (kids can "test out" of any unit).
  No new collection: it reads the existing `MathProgress` docs (best score per `setId`), so no rules change.
- Every lesson is tagged with the official Florida B.E.S.T. Grade 4 benchmarks (39 codes in `MathCourse.BENCHMARKS`, each with a kid-friendly "I can" statement). New `g4-*` sets carry `benchmarks`; older sets are tagged in `EXISTING_BM`.
  check.js section 2i fails if a benchmark is not taught by any lesson, a lesson is missing, or a Checkpoint does not build 12 clean questions.
- `math-grade4.js` holds 18 "new every time" Grade 4 sets (ids `g4-*`, 8 questions each, worked steps on every question) written to fill benchmark gaps. `scripts/test-grade4.js` (run by check.js) rebuilds every set many times and re-derives each answer from the question text, so a
  new generator needs a matching `case` in that test (it fails on question shapes it cannot recognise).
- `math-fresh.js` (loaded right after `math-grade4.js`, before `math-course.js`) makes the 17 older fixed lessons "new every time" too: same lesson ids (progress carries over), 8 freshly generated questions per page load, worked steps on each, a `kind` on every question (template name).
  They get `set.fresh = true` (NOT `dynamic`: `dynamic` would drop them from math.html's learning path and the parent totals) and keep the old questions as `set.legacyQuestions`. `scripts/test-fresh.js` (run by check.js) rebuilds each many times and re-derives every answer from the question text, so a new generator needs a matching `CHECK[kind]` there (it fails on an unknown kind). Load order matters: math-fresh.js must come after math-grade4.js and before math-course.js on every page, and in check.js's vm lists.
- Pages: `math-course.html` (course map; later units are locked but any unit can be tested out; a parent can set `courseUnlockAll` on the StudentProfiles doc (portal: "Grade 4 course: unit locks") which makes `MathCourse.status(progress, {unlockAll:true})` return state `open` instead of `later`, so nothing is locked; synced via login.html / math.html / math-course.html), `math.html` (the "Up next" hero follows the course for Grade 4 unless a parent set a weekly focus; Checkpoints are hidden from the topic grid), `math-results.html` (course card: lesson done / unit complete / next),
  `parent.html` ("Grade 4 Math Course" section: units, skills by strand, weakest skills). The course only applies to Grade 4 profiles (`MathCourse.appliesTo`).
- Add a lesson: write the set (or generator), add its id to a unit in `UNITS`, give it benchmark tags, add the file to sw.js/index.html if it is new, run `npm run check`, bump the sw.js cache name.

## Spelling list
- `word-tracker.js` records vocabulary words a child misses into `StudentStats.wordStats` ({ word: {m: misses, s: right in a row, t: date} }).
  Recorded from story quizzes (via results.html), spelling.html, spelling-quiz.html, fill-in-blank.html and vocab-game.html.
  A word is on the list while m > 0 and s < 3. `spelling-practice.html` drills the list; parent.html shows it. No rules change needed.

## Weekly summary
- `weekly-summary.js` (`buildWeeklySummary`) builds the parent's "Week in Review" card in parent.html from Progress, MathProgress,
  StudentActivity (type 'skills') and StudentStats. Pure function; tested in scripts/check.js (section 2e).

## Daily mission
- `mission.js` (`Mission.build`) builds the home screen's "Today's Reading Mission" (skill round + adaptive story + spelling words).
  Done-today state comes from saved data: StudentStats.lastSkillDate / wordPracticeDate and today's Progress docs. Bonus XP (25) is
  claimed once per day via StudentStats.missionBonusDate (+ skillsXp/totalXp increments). Tested in scripts/check.js (section 2f).

## Daily goal
- Parent sets, per child: `dailyReadMinutes`, `dailyTestMode` ('off'|'type'|'choice'), `dailyTestPass` (default 80), `dailyTestQuestions` (default 10).
  `daily-goal.js` (`DailyGoal`) holds the pure logic (settings, status, typed-answer grading, question picking, streak); tested in scripts/check.js section 2g.
- Reading seconds live in localStorage (`readTimeSecs_<readerId>`, written by read.html, visible-time only); stories opened today in `goalStories_<readerId>`.
  `daily-test.html` asks questions from those stories (topped up from recently finished ones) and, on a pass, writes StudentStats
  `goalDoneDate/goalStreak/goalStreakDate/goalLastPct/goalHistory.<date>` (+30 XP once per day through skillsXp/totalXp). math.html stays locked until
  the reading minutes and the test are done. index.html shows the Daily Goal card; weekly-summary.js counts days met.
- Typed-answer tracking: daily-test.html keeps `StudentStats.typedStats` {n, ok, bad, unclear, fallback} and the last 15 un-gradable answers in
  `typedSamples`; parent.html shows the unclear rate (`DailyGoal.typedSummary`). Use it to decide whether the grader needs to be smarter.

## Admin email
- `celeste1311@gmail.com` — sees all suggestions in parent portal
- Can read `Suggestions` collection (enforced in Firestore rules)

## Per-child configurable settings (stored on StudentProfile)
- `mathUnlockScore` — stars needed to unlock Math Zone (0 = always unlocked)
- `dailyReadMinutes` — reading required before math each day (0 = no gate)
- `dailyMathMinutes` — daily math time limit (0 = no limit)
- `weeklyGoalStories` — weekly story goal shown on home screen
