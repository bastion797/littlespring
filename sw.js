// Offline support: cache the app shell, serve it cache-first, refresh in the background.
// Bump CACHE on every release: that is how installed apps detect an update.
const CACHE = 'littlespring-v44';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './logo-64.png', './data/recipes.js', './data/foods.js', './data/prices.js', './css/app.css', './js/core.js', './js/home.js', './js/training.js', './js/meals.js', './js/wellbeing.js', './js/extras.js', './js/yoga.js', './js/emoji.js', './js/app.js', './js/anim.js', './img/art/anim-cheer-poster.webp', './img/art/anim-cheer.webp', './img/art/anim-idle-poster.webp', './img/art/anim-idle.webp', './img/art/anim-meditate-poster.webp', './img/art/anim-meditate-sprite.webp', './img/art/anim-sleep-poster.webp', './img/art/anim-sleep.webp', './img/art/anim-splash-poster.webp', './img/art/anim-splash-sprite.webp', './img/art/anim-treat-poster.webp', './img/art/anim-treat-sprite.webp', './img/art/anim-water-poster.webp', './img/art/anim-water-sprite.webp', './img/art/badge-10-workouts.webp', './img/art/badge-first-workout.webp', './img/art/badge-goal-weight.webp', './img/art/badge-good-sleep.webp', './img/art/badge-hydrated.webp', './img/art/badge-meal-planner.webp', './img/art/badge-mindful.webp', './img/art/badge-streak.webp', './img/art/empty-grocery.webp', './img/art/empty-journal.webp', './img/art/empty-meals.webp', './img/art/empty-mood.webp', './img/art/empty-photos.webp', './img/art/empty-workouts.webp', './img/art/gratitude.webp', './img/art/grow-1-seed.webp', './img/art/grow-2-sprout.webp', './img/art/grow-3-sprig.webp', './img/art/grow-4-leafy.webp', './img/art/grow-5-bud.webp', './img/art/grow-6-bloom.webp', './img/art/hero-bg.webp', './img/art/hero-hills-back.webp', './img/art/hero-hills-front.webp', './img/art/hero-leaves.webp', './img/art/hero-sky.webp', './img/art/hero-sun.webp', './img/art/mind.webp', './img/art/sprig-carrot.webp', './img/art/sprig-cheer.webp', './img/art/sprig-flex.webp', './img/art/sprig-meditate.webp', './img/art/sprig-sleep.webp', './img/art/sprig-wave.webp', './img/art/treat.webp', './img/art/welcome.webp',
  './fonts/barlow-condensed-latin-600-normal.woff2', './fonts/barlow-condensed-latin-700-normal.woff2',
  './fonts/inter-latin-400-normal.woff2', './fonts/inter-latin-600-normal.woff2', './fonts/nunito-latin-800-normal.woff2', './fonts/nunito-latin-900-normal.woff2'];
self.addEventListener('install', e => {
  // cache:'reload' skips the browser's HTTP cache so a new version never stores old files
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Pages: network first (skipping the HTTP cache) so updates show right away; cache when offline.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c2 = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', c2)); } return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c2 = r.clone(); caches.open(CACHE).then(c => c.put(e.request, c2)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
