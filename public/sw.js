// FAST Track — Service Worker v55
// HTML: network-first (always fresh after deploys)
// JS/CSS/other assets: cache-first (fast loads)
// Offline: core pages + stories/math data + Firebase SDK pre-cached
const CACHE = 'fast-track-v67';
const STATIC_ASSETS = [
  // Core data
  '/stories-meta.js',
  '/stories-vocab.js',
  '/stories.js?v=20260705',
  '/math-data.js',
  '/math-topics.js',
  '/division-engine.js',
  '/math-practice.js',
  '/math-grade4.js',
  '/math-fresh.js',
  '/math-course.js',
  '/skills-data.js',
  '/skills-literary.js',
  '/skills-informational.js',
  '/skills-more.js',
  '/skills-poetry.js',
  '/skills-extra.js',
  '/skills-extra2.js',
  '/daily-goal.js',
  '/books.js',
  '/skill-report.js',
  '/reading-course.js',
  '/reading-course.html',
  '/break-plan.js',
  '/plan-lock.js',
  '/session-bar.js',
  '/plan.html',
  '/checkup.html',
  '/mission.js',
  '/word-tracker.js',
  '/miss-tracker.js',
  '/story-variants.js',
  '/fluency.js',
  '/discussion.js',
  '/practice-tests.js',
  '/weekly-summary.js',
  '/this-week.js',
  '/setting-presets.js',
  '/dark.css',
  '/app-errors.js',
  '/auth-guard.js',
  // Firebase SDK (served from same origin — must be cached for offline)
  '/__/firebase/10.0.0/firebase-app-compat.js',
  '/__/firebase/10.0.0/firebase-auth-compat.js',
  '/__/firebase/10.0.0/firebase-firestore-compat.js',
  '/__/firebase/init.js',
  // All app pages
  '/index.html',
  '/login.html',
  '/library.html',
  '/read.html',
  '/quiz.html',
  '/results.html',
  '/progress.html',
  '/math.html',
  '/math-quiz.html',
  '/math-course.html',
  '/math-results.html',
  '/skills.html',
  '/spelling-practice.html',
  '/skills-quiz.html',
  '/daily-test.html',
  '/prep.html',
  '/review.html',
  '/fluency.html',
  '/practice-test.html',
  '/spelling.html',
  '/vocab.html',
  '/vocab-game.html',
  '/trivia.html',
  '/typing.html',
  '/typing-practice.html',
  '/story-type.html',
  '/paired-read.html',
  '/spelling-quiz.html',
  '/flashcards.html',
  '/fill-in-blank.html',
  '/unscramble.html',
  '/memory-match.html',
  '/vocab-bank.html',
  '/parent-portal.html',
  '/parent.html',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll().then(clients =>
        clients.forEach(c => c.postMessage({ type: 'SW_UPDATED' }))
      ))
  );
});

self.addEventListener('fetch', e => {
  const url = e.request.url;

  // Only skip caching for live Firestore/Auth API network calls (not the SDK scripts)
  if (url.includes('firestore.googleapis.com') ||
      url.includes('identitytoolkit.googleapis.com') ||
      url.includes('securetoken.googleapis.com') ||
      url.includes('googleapis.com/google.firestore') ||
      url.includes('gstatic.com') ||
      url.includes('fonts.googleapis')) {
    return;
  }

  const isHTML = e.request.destination === 'document' ||
                 url.endsWith('.html') || url.endsWith('/');

  if (isHTML) {
    // Network-first: always try to get fresh HTML, fall back to cache if offline
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
        return res;
      }).catch(() => caches.match(e.request).then(c => c || caches.match('/index.html')))
    );
  } else {
    // Cache-first: serve from cache instantly, update in background
    e.respondWith(
      caches.match(e.request).then(cached => {
        const network = fetch(e.request).then(res => {
          if (res.ok && e.request.method === 'GET')
            caches.open(CACHE).then(c => c.put(e.request, res.clone()));
          return res;
        }).catch(() => cached);
        return cached || network;
      })
    );
  }
});
