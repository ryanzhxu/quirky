/* Quirky service worker — offline cache for all pages except the Glow-Up ML
   model (which streams from its CDN and is intentionally not cached here).

   Navigations use network-first + redirect-stripping: static hosts (e.g.
   Cloudflare Pages) 308-redirect "/x/index.html" -> "/x/", and a service
   worker may NOT hand a redirected response back to a navigation (the browser
   shows an error page). So we refetch and rebuild a clean 200 for navigations,
   and fall back to cache only when offline. Assets stay cache-first.
   Bump VERSION to invalidate. */
var VERSION = "quirky-v113";

var CORE = [
  "./",
  "./index.html",
  "./hub.js",
  "./privacy/index.html", "./privacy/privacy.js",
  "./manifest.webmanifest",
  "./icons/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./common/theme.css",
  "./common/config.js",
  "./common/log.js",
  "./common/i18n.js",
  "./data/i18n/en.js",
  "./data/i18n/zh-tw.js",
  "./data/i18n/zh-hk.js",
  "./data/i18n/zh-cn.js",
  "./common/daily.js",
  "./common/hubembed.js",
  "./common/hub-rotate.js",
  "./hubplay.js",
  "./common/link.js",
  "./common/storage.js",
  "./common/geo.js",
  "./common/ui.js",
  "./common/share.js",
  "./common/ads.js",
  "./common/analytics.js",
  "./data/airports.js",
  "./data/cities.js",
  "./data/horoscope.js",
  "./data/tickers.js",
  "./data/quizzes/aesthetic.js",
  "./data/quizzes/era.js",
  "./data/quizzes/archetype.js",
  "./data/quizzes/city.js",
  "./data/quizzes/font.js",
  "./data/quizzes/drink.js",
  "./apps/quiz/index.html", "./apps/quiz/style.css", "./apps/quiz/app.js",
  "./apps/glowup/index.html", "./apps/glowup/style.css", "./apps/glowup/app.js",
  "./apps/cosmic/index.html", "./apps/cosmic/style.css", "./apps/cosmic/app.js", "./apps/cosmic/astro.js",
  "./apps/pulse/index.html", "./apps/pulse/style.css", "./apps/pulse/app.js", "./apps/pulse/game.js", "./apps/pulse/mini.js",
  "./data/globe-countries.js",
  "./apps/greatcircle/index.html", "./apps/greatcircle/style.css", "./apps/greatcircle/app.js",
  "./apps/tickertape/index.html", "./apps/tickertape/style.css", "./apps/tickertape/app.js",
  "./apps/skyline/index.html", "./apps/skyline/style.css", "./apps/skyline/app.js",
  "./apps/skyline/silhouette.js", "./apps/skyline/landmarks.js",
  "./data/connections.js",
  "./apps/connections/index.html", "./apps/connections/style.css", "./apps/connections/app.js",
  "./data/rankle.js",
  "./apps/rankle/index.html", "./apps/rankle/style.css", "./apps/rankle/app.js",
  "./data/movies.js",
  "./apps/plottwist/index.html", "./apps/plottwist/style.css", "./apps/plottwist/app.js",
  "./data/languages.js",
  "./apps/babel/index.html", "./apps/babel/style.css", "./apps/babel/app.js",
  "./data/rewind.js",
  "./apps/rewind/index.html", "./apps/rewind/style.css", "./apps/rewind/app.js",
  "./data/countries.js",
  "./apps/atlas/index.html", "./apps/atlas/style.css", "./apps/atlas/app.js",
  "./data/nonogram.js",
  "./apps/nonogram/index.html", "./apps/nonogram/style.css", "./apps/nonogram/app.js",
  "./apps/chroma/index.html", "./apps/chroma/style.css", "./apps/chroma/app.js",
  "./apps/reflex/index.html", "./apps/reflex/style.css", "./apps/reflex/app.js", "./apps/reflex/mini.js",
  "./data/constellations.js",
  "./apps/stargaze/index.html", "./apps/stargaze/style.css", "./apps/stargaze/app.js",
  "./apps/push/index.html", "./apps/push/style.css", "./apps/push/app.js",
  "./data/takes.js",
  "./apps/takes/index.html", "./apps/takes/style.css", "./apps/takes/app.js", "./apps/takes/link.js",
  "./data/freehand.js",
  "./apps/freehand/index.html", "./apps/freehand/style.css", "./apps/freehand/app.js", "./apps/freehand/score.js",
  "./apps/wrapped/index.html", "./apps/wrapped/style.css", "./apps/wrapped/app.js",
  "./data/telepathy.js",
  "./data/bluff.js",
  "./data/wyr.js",
  "./apps/telepathy/index.html", "./apps/telepathy/style.css", "./apps/telepathy/app.js", "./apps/telepathy/link.js",
  "./apps/bluff/index.html", "./apps/bluff/style.css", "./apps/bluff/app.js",
  "./apps/sequence/index.html", "./apps/sequence/style.css", "./apps/sequence/app.js",
  "./apps/wyr/index.html", "./apps/wyr/style.css", "./apps/wyr/app.js",
  "./apps/numberline/index.html", "./apps/numberline/style.css", "./apps/numberline/app.js", "./apps/numberline/puzzle.js",
  "./data/pricecheck.js",
  "./apps/pricecheck/index.html", "./apps/pricecheck/style.css", "./apps/pricecheck/app.js",
  "./apps/codebreak/index.html", "./apps/codebreak/style.css", "./apps/codebreak/app.js",
  "./apps/latinsquare/index.html", "./apps/latinsquare/style.css", "./apps/latinsquare/app.js",
  "./data/compatibility.js",
  "./apps/compatibility/index.html", "./apps/compatibility/style.css", "./apps/compatibility/app.js", "./apps/compatibility/link.js",
  "./apps/sorter/index.html", "./apps/sorter/style.css", "./apps/sorter/app.js",
  "./data/trivia.js",
  "./apps/trivia/index.html", "./apps/trivia/style.css", "./apps/trivia/app.js",
  "./data/earworm.js",
  "./apps/earworm/index.html", "./apps/earworm/style.css", "./apps/earworm/app.js",
  "./data/riddler.js",
  "./apps/riddler/index.html", "./apps/riddler/style.css", "./apps/riddler/app.js",
  "./data/firstline.js",
  "./apps/firstline/index.html", "./apps/firstline/style.css", "./apps/firstline/app.js",
  "./apps/roastcard/index.html", "./apps/roastcard/style.css", "./apps/roastcard/app.js",
  "./apps/pathfinder/index.html", "./apps/pathfinder/style.css", "./apps/pathfinder/app.js",
  "./apps/griddetective/index.html", "./apps/griddetective/style.css", "./apps/griddetective/app.js",
  "./data/snapcaption.js",
  "./apps/snapcaption/index.html", "./apps/snapcaption/style.css", "./apps/snapcaption/app.js",
  "./data/almanac.js",
  "./apps/almanac/index.html", "./apps/almanac/style.css", "./apps/almanac/app.js",
  "./data/tactics.js",
  "./apps/tactics/index.html", "./apps/tactics/style.css", "./apps/tactics/app.js", "./apps/tactics/chess.js",
  "./apps/runway/index.html", "./apps/runway/style.css", "./apps/runway/app.js",
  "./data/tierlist.js",
  "./apps/tierlist/index.html", "./apps/tierlist/style.css", "./apps/tierlist/app.js",
  "./apps/capsule/index.html", "./apps/capsule/style.css", "./apps/capsule/app.js",
  "./data/bracket.js",
  "./apps/bracket/index.html", "./apps/bracket/style.css", "./apps/bracket/app.js",
  "./apps/boba/index.html", "./apps/boba/style.css", "./apps/boba/app.js",
  "./apps/stack/index.html", "./apps/stack/style.css", "./apps/stack/app.js",
  "./apps/drift/index.html", "./apps/drift/style.css", "./apps/drift/app.js", "./apps/drift/course.js",
  "./apps/merge/index.html", "./apps/merge/style.css", "./apps/merge/app.js", "./apps/merge/engine.js",
  "./apps/sweep/index.html", "./apps/sweep/style.css", "./apps/sweep/app.js", "./apps/sweep/engine.js",
  "./apps/dropfour/index.html", "./apps/dropfour/style.css", "./apps/dropfour/app.js", "./apps/dropfour/engine.js",
  "./apps/clawrush/index.html", "./apps/clawrush/style.css", "./apps/clawrush/app.js", "./apps/clawrush/mine.js",
  "./apps/blockexit/index.html", "./apps/blockexit/style.css", "./apps/blockexit/app.js", "./apps/blockexit/engine.js",
  "./terms/index.html", "./terms/page.js",
  "./refunds/index.html", "./refunds/page.js",
  "./contact/index.html", "./contact/page.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // Best effort: one missing file must not break the whole install.
      //
      // cache: "reload" is load-bearing. A plain cache.add() fetches THROUGH the
      // browser's HTTP cache, and the host serves assets with max-age=14400 — so
      // a VERSION bump could faithfully repopulate the new cache with four-hour
      // old files, making the bump look applied while shipping stale code.
      return Promise.allSettled(CORE.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" }));
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// A response that followed a redirect cannot be returned to a navigation.
// Rebuild it as a plain 200 with the same body and headers.
function navSafe(res) {
  if (!res) return Promise.resolve(res);
  if (!res.redirected) return Promise.resolve(res);
  return res.blob().then(function (body) {
    return new Response(body, { status: 200, statusText: "OK", headers: res.headers });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  // Never intercept cross-origin (the ML model CDN, ads, analytics).
  if (new URL(req.url).origin !== location.origin) return;

  if (req.mode === "navigate") {
    // Network-first so redirects resolve correctly; strip the redirect flag;
    // fall back to cache (then the hub) when offline.
    e.respondWith(
      fetch(req).then(navSafe).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit ? navSafe(hit) : caches.match("./").then(navSafe);
        });
      })
    );
    return;
  }

  // Assets: cache-first with network fill.
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
