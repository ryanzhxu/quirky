/* /leaderboard — daily-best and all-time-best scores for the four games that
   have a natural numeric score: Pulse (daily accuracy %), Reflex (average
   reaction ms, lower is better), Push (vault amount) and Rankle (correct
   count out of 10).

   GET  /leaderboard?app=<id>              -> { ok, app, today:[...], allTime:[...] }
   POST /leaderboard  { app, nick, score }  -> { ok:true, today, allTime } | { ok:false, error }

   Storage: the SAME env.COUNTER KV namespace the analytics counters already
   use (see functions/track.js, functions/api/popular.js, functions/api/geo-top.js).
     lb:<app>:d:<date>   today's top N, best-first
     lb:<app>:all        all-time top N, best-first
   Each entry: { nick, score, region, ts }.

   Identity model (a deliberate, approved exception to this site's usual
   "never join identity to location" rule — see CLAUDE.md "Analytics"): a
   leaderboard entry is a NICKNAME the player typed (no account, kept in
   their own localStorage) plus a score, a timestamp and an aggregate REGION
   LABEL. The region is resolved from Cloudflare's edge data (request.cf)
   exactly the way track.js already does it for anonymous analytics — the
   raw IP is never read or stored, only ever a label like "TW·Taipei City".
   Nothing beyond nick + score + ts + region is collected here.

   Anti-cheat: every existing Function in this repo trusts whatever JSON the
   client sends — fine for vanity counters, not fine for a public,
   competitive leaderboard. Every submitted score is range/shape-checked
   below (see GAMES) before it is accepted; an implausible score gets a
   plain 400, never a silent store. This does not replay the game server-side
   (no server-side game logic exists), only bounds-checks the result. */

const TOP_N = 10;
const DAY_TTL = 60 * 60 * 24 * 120; // matches track.js's agg:d:<date> TTL

// ---- Per-game validation + sort direction ---------------------------------
// lowerIsBetter: Reflex measures reaction time, so a SMALLER number wins.
//   pulse  - apps/pulse/game.js: onDailyDone gets avg = Math.round(accSum /
//            12), the mean of 12 per-round accuracies each already 0-100.
//   reflex - apps/reflex/app.js: avg of 5 taps, Math.round'ed ms. Sub-80ms is
//            faster than the fastest recorded human simple-reaction time, so
//            it cannot be a real tap; >5000ms is not a reaction at all.
//   push   - apps/push/app.js buildDeck(): every card value is a multiple of
//            10 (raw values are 20-100 step 10; the late 1.5x bonus is
//            rounded to the nearest 10 too), so a real vault is always a
//            multiple of 10. The deck's own construction caps the best
//            possible single run at 1450 (12 cards, 5 of them eligible for
//            the late bonus) — 1500 leaves headroom without accepting
//            nonsense.
//   rankle - apps/rankle/app.js: state.score is a correct-count out of the
//            fixed ROUNDS = 10.
const GAMES = {
  pulse:  { lowerIsBetter: false, valid: (s) => Number.isInteger(s) && s >= 0 && s <= 100 },
  reflex: { lowerIsBetter: true,  valid: (s) => Number.isInteger(s) && s >= 80 && s <= 5000 },
  push:   { lowerIsBetter: false, valid: (s) => Number.isInteger(s) && s >= 0 && s <= 1500 && s % 10 === 0 },
  rankle: { lowerIsBetter: false, valid: (s) => Number.isInteger(s) && s >= 0 && s <= 10 },
  // clawrush - apps/clawrush/mine.js: SWINGS_TOTAL=6, highest single item value=300
  //            (diamond), so no legitimate run can exceed 1800.
  clawrush: { lowerIsBetter: false, valid: (s) => Number.isInteger(s) && s >= 0 && s <= 1800 },
  // blockexit - apps/blockexit/engine.js: MIN_PAR=6 is an engine-enforced floor
  //             on every generated level (and the hardcoded fallback), so a
  //             real score below 6 is a forged attempt at the #1 slot, not a
  //             skilled run. The upper bound is NOT a theoretical cap — illegal
  //             tilts cost nothing and par is hidden mid-run, so a genuinely
  //             bad player wandering a 24-cell floor can rack up hundreds of
  //             moves before finding the hole. 2000 rejects only nonsense.
  blockexit: { lowerIsBetter: true, valid: (s) => Number.isInteger(s) && s >= 6 && s <= 2000 }
};

// ---- Region ----------------------------------------------------------------
// Mirrors functions/track.js's regionKey() exactly. Duplicated rather than
// imported: Pages Functions here have no shared-module mechanism, and this
// file is scoped to leave track.js untouched. Keep in sync if that changes.
function regionKey(request) {
  const cf = (request && request.cf) || {};
  const country = cf.country || null;
  const region = cf.region || null;
  if (!country) return "unknown";
  return region ? country + "·" + region : country;
}

function cleanNick(raw) {
  const n = String(raw == null ? "" : raw)
    .replace(/[\x00-\x1f\x7f]/g, "") // strip control chars
    .trim()
    .slice(0, 16);
  return n || null;
}

function sortAndTrim(list, lowerIsBetter) {
  list.sort((a, b) => (lowerIsBetter ? a.score - b.score : b.score - a.score));
  return list.slice(0, TOP_N);
}

// Keep-better-of upsert, keyed by nickname (exact match). There is no device
// identity here by design (see file header), so two different players who
// happen to type the same nickname will share one slot — an accepted
// trade-off of the no-accounts model, not a bug.
function upsert(list, entry, lowerIsBetter) {
  const i = list.findIndex((r) => r.nick === entry.nick);
  if (i === -1) list.push(entry);
  else {
    const better = lowerIsBetter ? entry.score < list[i].score : entry.score > list[i].score;
    if (better) list[i] = entry;
  }
  return sortAndTrim(list, lowerIsBetter);
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const app = url.searchParams.get("app");
  if (!GAMES[app]) return json({ ok: false, error: "unknown app" }, 400);
  if (!env.COUNTER) return json({ ok: true, app, today: [], allTime: [] });

  const day = new Date().toISOString().slice(0, 10);
  try {
    const [todayRaw, allRaw] = await Promise.all([
      env.COUNTER.get(`lb:${app}:d:${day}`),
      env.COUNTER.get(`lb:${app}:all`)
    ]);
    const today = todayRaw ? JSON.parse(todayRaw) : [];
    const allTime = allRaw ? JSON.parse(allRaw) : [];
    return json({ ok: true, app, today, allTime });
  } catch (e) {
    return json({ ok: false, error: "read failed" }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: "bad json" }, 400); }

  const game = GAMES[body && body.app];
  if (!game) return json({ ok: false, error: "unknown app" }, 400);

  const nick = cleanNick(body.nick);
  if (!nick) return json({ ok: false, error: "nickname required" }, 400);

  const score = Number(body.score);
  if (!game.valid(score)) return json({ ok: false, error: "implausible score" }, 400);

  if (!env.COUNTER) return json({ ok: false, error: "leaderboard unavailable" }, 503);

  const app = body.app;
  const day = new Date().toISOString().slice(0, 10);
  const entry = { nick, score, region: regionKey(request), ts: Date.now() };

  try {
    const dayKey = `lb:${app}:d:${day}`;
    const allKey = `lb:${app}:all`;
    const [todayRaw, allRaw] = await Promise.all([env.COUNTER.get(dayKey), env.COUNTER.get(allKey)]);
    const today = upsert(todayRaw ? JSON.parse(todayRaw) : [], entry, game.lowerIsBetter);
    // allTime needs its OWN copy of entry: upsert() may mutate objects into
    // the array by reference, and the two lists must stay independent.
    const allTime = upsert(allRaw ? JSON.parse(allRaw) : [], Object.assign({}, entry), game.lowerIsBetter);
    await Promise.all([
      env.COUNTER.put(dayKey, JSON.stringify(today), { expirationTtl: DAY_TTL }),
      env.COUNTER.put(allKey, JSON.stringify(allTime))
    ]);
    return json({ ok: true, today, allTime });
  } catch (e) {
    return json({ ok: false, error: "write failed" }, 500);
  }
}
