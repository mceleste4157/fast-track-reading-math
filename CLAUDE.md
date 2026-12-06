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
  after editing stories (check.js fails if they're stale). Practice sets that are "new every time" live in `math-practice.js`.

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
- **Fluency** (`fluency.html`, `fluency.js`): child reads a short story passage aloud, a grown-up counts missed words; `fluencyLog` keeps the last 40 readings {d,id,w,s,e,c,r}. WCPM = (words - missed) / minutes.
  Grade-4 median norms (94/112/123 fall/winter/spring) are only a guide. +10 XP once a day (`fluencyXpDate`). No microphone is used.
- **Practice tests** (`practice-test.html`, `practice-tests.js`): 7 tests x 2 passages x 5 items (mc, two-part A/B, choose-two); a `## Heading` line in a passage shows as a section heading. Part B options must be word-for-word from the passage (check.js enforces it).
  Results go to `ptHistory` (last 20: {id,d,c,n,pct,s,k:{skill:[right,total]}}); +20 XP once a day (`ptXpDate`). To add a test, copy the shape of an existing one; skill ids come from skills-data.js.
- **Talk About It** (`discussion.js`): 3 questions per chapter (check.js requires them for every chapter) and 3 general questions for other stories. Shown in parent.html and as one random question on results.html.
- parent.html has "Test Prep" and "Talk About It" sections. check.js section 2h tests all of this.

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
