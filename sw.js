// Offline support: cache the app shell, serve it cache-first, refresh in the background.
// Bump CACHE on every release: that is how installed apps detect an update.
const CACHE = 'littlespring-v434';
// Bump SND_CACHE whenever a file in snd/ changes, so phones drop the old copy
const SND_CACHE = 'littlespring-sounds-2';
// The computer's private voice (vendor/speech, about 150 MB) lives in its own cache, filled by js/voicepc.js. Change both names when a file in that folder changes.
const VOICE_CACHE = 'littlespring-voice-1';
const FILES = ['./js/load.js', './js/app.bundle.js', './js/load2.js', './img/art/buddy-idle.webp', './img/art/buddy-idle-poster.webp', './img/art/buddy-talk.webp', './img/art/buddy-popin.webp', './img/art/buddy-sleep.webp', './img/art/icon-buddy.webp', './img/art/anim-flag-poster.webp', './img/art/anim-splash-first.webp', './img/art/anim-flag-sprite.webp', './img/art/badge-ch-daylight.webp', './img/art/badge-ch-dry.webp', './img/art/badge-ch-foodlog.webp', './img/art/badge-ch-meditate.webp', './img/art/badge-ch-protein.webp', './img/art/badge-ch-sleep.webp', './img/art/badge-ch-steps.webp', './img/art/badge-ch-sugar.webp', './img/art/badge-ch-water.webp', './img/art/badge-ch-workouts.webp', './img/art/badge-ch-yoga.webp', './img/art/sprig-chef.webp', './img/art/th-sprig-flex.webp', './img/art/th-sprig-meditate.webp', './img/art/th-sprig-wave.webp', './img/art/sprig-doctor.webp', './img/art/sprig-flag.webp', './img/art/sprig-stretch.webp', './img/emo/bell.webp', './img/emo/blood.webp', './img/emo/bone.webp', './img/emo/brain.webp', './img/emo/calendar.webp', './img/emo/check.webp', './img/emo/checkup.webp', './img/emo/close.webp', './img/emo/coffee.webp', './img/emo/dessert.webp', './img/emo/donut.webp', './img/emo/drink.webp', './img/emo/drinks.webp', './img/emo/export.webp', './img/emo/eye.webp', './img/emo/favorite-empty.webp', './img/emo/favorite.webp', './img/emo/globe.webp', './img/emo/habit-check.webp', './img/emo/heart.webp', './img/emo/hide.webp', './img/emo/import.webp', './img/emo/leaf.webp', './img/emo/link.webp', './img/emo/lock.webp', './img/emo/lunch.webp', './img/emo/meds.webp', './img/emo/menu.webp', './img/emo/moon.webp', './img/emo/pause.webp', './img/emo/phone.webp', './img/emo/protein.webp', './img/emo/record.webp', './img/emo/salt.webp', './img/emo/screen-off.webp', './img/emo/secure-backup.webp', './img/emo/shoe.webp', './img/emo/snack.webp', './img/emo/sprout.webp', './img/emo/stand.webp', './img/emo/star.webp', './img/emo/steps.webp', './img/emo/sugar.webp', './img/emo/sun.webp', './img/emo/swap.webp', './img/emo/symptoms.webp', './img/emo/unsorted.webp', './img/emo/warning.webp', './', './index.html', './manifest.webmanifest', './icon-192.png', './apple-touch-icon.png', './logo-64.png', './data/recipes.js', './data/recipes2.js', './data/cook.js', './data/rxpics.js', './data/foodpics.js', './data/foods.js', './data/courses.js', './data/fooddupes.js', './data/ingredients.js', './data/foodnutr.js', './data/prices.js', './css/app.css', './js/core.js', './js/home.js', './js/training.js', './js/meals.js', './js/wellbeing.js', './js/extras.js', './js/yoga.js', './js/warmup.js', './js/units.js', './js/online.js', './js/mealtag.js', './js/nutrients.js', './js/health.js', './js/insights.js', './js/hub.js', './js/native.js', './js/layout.js', './js/stats.js', './js/more.js', './js/emoji.js', './img/emo/alarm.webp', './img/emo/bike.webp', './img/emo/breath.webp', './img/emo/bronze.webp', './img/emo/build.webp', './img/emo/camera.webp', './img/emo/carrot.webp', './img/emo/cart.webp', './img/emo/cook.webp', './img/emo/down.webp', './img/emo/energy-high.webp', './img/emo/energy-low.webp', './img/emo/glass.webp', './img/emo/goal.webp', './img/emo/gold.webp', './img/emo/gratitude.webp', './img/emo/hike.webp', './img/emo/leftovers.webp', './img/emo/level-up.webp', './img/emo/medal.webp', './img/emo/mic.webp', './img/emo/mix.webp', './img/emo/mood-1.webp', './img/emo/mood-2.webp', './img/emo/mood-3.webp', './img/emo/mood-4.webp', './img/emo/mood-5.webp', './img/emo/mountain.webp', './img/emo/none.webp', './img/emo/note.webp', './img/emo/pain.webp', './img/emo/palette.webp', './img/emo/pantry.webp', './img/emo/party.webp', './img/emo/plate.webp', './img/emo/receipt.webp', './img/emo/repeat.webp', './img/emo/report.webp', './img/emo/rocket.webp', './img/emo/run.webp', './img/emo/salad.webp', './img/emo/save.webp', './img/emo/scale.webp', './img/emo/settings.webp', './img/emo/silver.webp', './img/emo/sleep.webp', './img/emo/sound-off.webp', './img/emo/sound-on.webp', './img/emo/sparkle.webp', './img/emo/sports.webp', './img/emo/streak.webp', './img/emo/strong.webp', './img/emo/swim.webp', './img/emo/ten.webp', './img/emo/thumbs-down.webp', './img/emo/thumbs-up.webp', './img/emo/timer.webp', './img/emo/tip.webp', './img/emo/tough.webp', './img/emo/treat.webp', './img/emo/trend-down.webp', './img/emo/trend-up.webp', './img/emo/trophy.webp', './img/emo/walk.webp', './img/emo/water.webp', './img/emo/workout.webp', './img/emo/yoga.webp', './js/badges.js', './js/garden.js', './js/garden-data.js', './js/garden2.js', './js/guide.js', './js/guide2.js', './js/garden3.js', './js/notify.js', './js/changelog.js', './js/vacation.js', './js/ux.js', './js/feedback.js', './js/i18n.js', './js/foodlang.js', './js/scapes.js', './js/medmix.js', './js/debug.js', './js/backup2.js', './js/rewards2.js', './js/sleep2.js', './js/charts2.js', './js/remind2.js', './js/repeat2.js', './js/org2.js', './js/insights2.js', './js/food2.js', './js/goals2.js', './js/cool2.js', './js/privacy2.js', './js/voice2.js', './js/media2.js', './js/sprig2.js', './js/layout2.js', './js/polish2.js', './js/measure2.js', './js/cycle2.js', './js/cheer2.js', './js/checkrem2.js', './js/vault2.js', './js/timing2.js', './js/insights3.js', './js/timing3.js', './js/lab2.js', './js/forecast2.js', './js/body2.js', './js/feel2.js', './js/appt2.js', './js/progress2.js', './js/garden4.js', './js/fast2.js', './js/friends2.js', './js/night2.js', './js/therapy2.js', './js/badges2.js', './js/pick2.js', './js/maint2.js', './js/fill2.js', './js/labs2.js', './js/sos2.js', './js/learn2.js', './js/ios.js', './js/dewdrag.js', './js/journal2.js', './js/sync.js', './js/hc.js', './js/strength.js', './js/sounds.js', './js/app.js', './js/boot.js', './js/anim.js', './js/onboard.js', './js/vaultread.js', './js/symptoms2.js', './js/atrest2.js', './js/coach2.js', './js/backup3.js', './js/platform.js', './js/stay.js', './js/wide.js', './js/ambient.js', './js/sleeplog.js', './js/widget2.js', './js/atrest.js', './vendor/noble/noble-gcm.js', './js/tour.js', './js/selfcare.js', './js/fitness.js', './js/coach.js', './js/quicklog.js', './js/homedrag.js', './js/credits.js', './js/art13.js', './js/nightscreen.js', './img/art/anim-cheer-poster.webp', './img/art/anim-cheer.webp', './img/art/anim-idle-poster.webp', './img/art/anim-idle.webp', './img/art/anim-meditate-poster.webp', './img/art/anim-meditate-sprite.webp', './img/art/anim-sleep-poster.webp', './img/art/anim-sleep.webp', './img/art/anim-splash-poster.webp', './img/art/anim-splash-sprite.webp', './img/art/anim-treat-poster.webp', './img/art/anim-treat-sprite.webp', './img/art/anim-water-poster.webp', './img/art/anim-water-sprite.webp', './img/art/badge-10-workouts.webp', './img/art/badge-first-workout.webp', './img/art/badge-goal-weight.webp', './img/art/badge-good-sleep.webp', './img/art/badge-hydrated.webp', './img/art/badge-meal-planner.webp', './img/art/badge-mindful.webp', './img/art/badge-streak.webp', './img/art/empty-grocery.webp', './img/art/empty-journal.webp', './img/art/empty-meals.webp', './img/art/empty-mood.webp', './img/art/empty-photos.webp', './img/art/empty-workouts.webp', './img/art/gratitude.webp', './img/art/grow-1-seed.webp', './img/art/grow-2-sprout.webp', './img/art/grow-3-sprig.webp', './img/art/grow-4-leafy.webp', './img/art/grow-5-bud.webp', './img/art/grow-6-bloom.webp', './img/art/hero-bg.webp', './img/art/hero-hills-back.webp', './img/art/hero-hills-front.webp', './img/art/hero-leaves.webp', './img/art/hero-sky.webp', './img/art/hero-sun.webp', './img/art/mind.webp', './img/art/sprig-carrot.webp', './img/art/sprig-cheer.webp', './img/art/sprig-flex.webp', './img/art/sprig-meditate.webp', './img/art/sprig-sleep.webp', './img/art/sprig-wave.webp', './img/art/treat.webp', './img/art/welcome.webp',
  './fonts/barlow-condensed-latin-600-normal.woff2', './fonts/barlow-condensed-latin-700-normal.woff2',
  './fonts/inter-latin-400-normal.woff2', './fonts/inter-latin-600-normal.woff2', './fonts/nunito-latin-800-normal.woff2', './fonts/nunito-latin-900-normal.woff2'];
self.addEventListener('install', e => {
  // Pictures, fonts and other files that rarely change are copied from the version already on the phone (they still
  // refresh in the background when shown). Code and data are checked with the server ('no-cache'): unchanged files
  // answer "not modified" and aren't downloaded again, changed ones always come fresh. So an update is small.
  const keep = f => /\/(img|fonts|vendor)\//.test(f) || /\.(png|webp|woff2|jpg|gif|mp3|ogg)$/.test(f);
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const olds = (await caches.keys()).filter(k => k !== CACHE && k !== SND_CACHE && k !== VOICE_CACHE);
    const oldCaches = await Promise.all(olds.map(k => caches.open(k)));
    await Promise.all(FILES.map(async f => {
      if (keep(f)) for (const oc of oldCaches) { const r = await oc.match(f); if (r) { await c.put(f, r); return; } }
      const r = await fetch(new Request(f, { cache: 'no-cache' }));
      if (!r.ok) throw new Error('Could not fetch ' + f);
      await c.put(f, r);
    }));
  })());
  // The new version waits until you tap Update (or next open the app), so old and new code never mix mid-session.
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => {
  // Keep pictures and the language file the phone already downloaded (Sprig's stages, exercise animations, Spanish) so an update doesn't make them load again.
  // They still refresh in the background the next time they're shown.
  e.waitUntil(caches.keys().then(async ks => {
    const old = ks.filter(k => k !== CACHE && k !== SND_CACHE && k !== VOICE_CACHE);
    try {
      const nc = await caches.open(CACHE);
      for (const k of old) {
        const oc = await caches.open(k);
        for (const req of await oc.keys()) {
          const pth = new URL(req.url).pathname; if (!pth.includes('/img/') && !pth.includes('/i18n/')) continue;
          if (await nc.match(req)) continue;
          const r = await oc.match(req); if (r) await nc.put(req, r);
        }
      }
    } catch (err) {}
    await Promise.all(old.map(k => caches.delete(k)));
  }).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Pages: network first (skipping the HTTP cache) so updates show right away; cache when offline.
  // 13.2: if the network answers within 1.5 seconds, use the newest page; otherwise open right away from this device and
  // save the newer page for next time. A slow connection no longer holds up the app.
  // Other pages on the site (privacy, health data notice, download page) are not the app: fetch them normally and never
  // save them as ./index.html (before 14.13 visiting one could replace the offline copy of the app with that page).
  if (e.request.mode === 'navigate' && !/(\/|\/index\.html)$/.test(u.pathname)) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || Response.error())));
    return;
  }
  if (e.request.mode === 'navigate') {
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c2 = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', c2)); } return r; });
    e.respondWith(caches.match('./index.html').then(hit => {
      if (!hit) return net;
      const late = new Promise(res => setTimeout(() => res(hit), 1500));
      return Promise.race([net.catch(() => hit), late]);
    }));
    e.waitUntil(net.catch(() => {}));
    return;
  }
  if (u.pathname.includes('/vendor/speech/')) {
    e.respondWith(caches.open(VOICE_CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request)));
    return;
  }
  if (u.pathname.includes('/snd/')) {
    e.respondWith(caches.open(SND_CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  // 13.2: files come straight from the copy on this device. Every release changes CACHE, which reloads them all, so
  // checking each file online on every start (160+ requests) isn't needed. Only files not saved yet go to the network.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c2 = r.clone(); caches.open(CACHE).then(c => c.put(e.request, c2)); } return r; })));
});
