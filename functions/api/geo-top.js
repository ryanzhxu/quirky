/* GET /api/geo-top?key=<STATS_KEY>&n=5

   Top (game, region) pairs by REAL PLAY, for the campaign session to check
   before drafting posts. Read-only, aggregate-only, key-gated.

   RANKED BY PLAYS, NOT OPENS — this is the whole point. Opens include
   crawlers: at the time of writing US·Oregon, US·Virginia and US·New York all
   showed opens with ZERO plays, which is the datacentre signature. Hong Kong
   showed 11 opens and 13 plays. A ranking built on opens would have pointed
   the campaign at AWS. A play is a puzzle someone actually finished, and bots
   do not finish puzzles.

   `sampled` is the honesty switch, same idea as api/popular.js: ranking pairs
   whose leader has three plays is ranking noise. Until the data clears the
   thresholds we return the pairs anyway — they are interesting — but flag
   sampled:false so the consumer knows not to steer on them.

   No IP is involved anywhere. The region label comes from Cloudflare at the
   edge (see functions/track.js) and is only ever stored aggregated, never
   beside the anonymous uid. */

const MIN_PLAYS = 5;  // plays before one (game, region) pair means anything
const MIN_PAIRS = 3;  // how many pairs must clear it before the ORDER is trustworthy

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);

  // Same gate as /stats: without a configured key this stays closed rather
  // than defaulting open.
  if (!env.STATS_KEY || url.searchParams.get("key") !== env.STATS_KEY) {
    return new Response("Not found", { status: 404 });
  }

  const n = Math.min(50, Math.max(1, parseInt(url.searchParams.get("n"), 10) || 5));
  const body = {
    ok: false,
    sampled: false,
    minPlays: MIN_PLAYS,
    minPairs: MIN_PAIRS,
    generated: new Date().toISOString(),
    pairs: []
  };

  if (!env.COUNTER) return json(body);

  try {
    const raw = await env.COUNTER.get("agg:all");
    const all = raw ? JSON.parse(raw) : null;
    const geo = (all && all.g) || {};

    const pairs = [];
    for (const [region, v] of Object.entries(geo)) {
      for (const [game, x] of Object.entries((v && v.a) || {})) {
        if (game === "hub") continue;           // the hub is not a game
        const opens = x.o || 0, plays = x.d || 0;
        if (!opens && !plays) continue;
        pairs.push({ game, region, opens, plays, score: plays });
      }
    }

    // Plays first; opens only break ties between equal play counts.
    pairs.sort((a, b) => b.plays - a.plays || b.opens - a.opens);

    body.pairs = pairs.slice(0, n);
    body.totalPairs = pairs.length;
    body.sampled = pairs.filter((p) => p.plays >= MIN_PLAYS).length >= MIN_PAIRS;
    body.ok = true;
  } catch (e) { /* best effort: an unreadable counter reports ok:false, not a 500 */ }

  return json(body);
}

function json(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      // Short cache: the consumer polls before drafting, not per request, and
      // this reads the same KV key /stats does.
      "Cache-Control": "public, max-age=300"
    }
  });
}
