/* /track — receives an anonymous usage event from the browser.
   Jobs (each active only when its binding/env is present):
     1. COUNTER (KV)   → aggregate traffic: site total + per-day + PER-GAME
                         opens ("o") and completions ("d"), rendered by /stats.
     2. Mixpanel (env) → product analytics (per-user journeys, funnels).
     3. Loki (env)     → raw log stream for Grafana.
   KV shape: agg:all and agg:d:<date> hold {"t":N,"a":{appId:{"o":N,"d":N}}}.
   Only "open" and completion events write to KV (2 reads + 2 writes each), so
   the free-tier write budget (~1000/day) supports roughly 250–450 visits/day;
   past that, migrate this counter to Workers Analytics Engine. */

const DONE = new Set(["quiz_finish", "pulse_over", "pulse_daily", "cosmic_checkin",
  "glowup_result", "weeks_render", "split_calc"]);
function isDone(ev) { return DONE.has(ev) || /_done$/.test(ev); }

/* ---- Bot / automation filtering -------------------------------------------
   Server-side backstop for the traffic COUNTER only (Mixpanel/Loki still see
   everything, which is useful for ops). The client already skips known
   WebDriver automation and gates "open" behind a real interaction — this
   catches what a client can't be trusted to police itself: bots that
   self-identify in their UA, and traffic from cloud/CI compute rather than a
   residential/mobile ISP (the shape of a scraper or a forgotten agent/CI run
   against the live site, not a customer). Best-effort, not exhaustive. */
const BOT_UA = /bot|spider|crawl|headless|puppeteer|playwright|selenium|phantomjs|curl\/|wget\/|python-requests|go-http-client|scrapy|okhttp|node-fetch|axios\//i;

const DATACENTER_ASN = new Set([
  14618, 16509, 8987,   // AWS
  15169, 396982,        // Google Cloud
  8075, 8074,           // Microsoft Azure (incl. GitHub Actions runners)
  14061,                // DigitalOcean
  24940,                // Hetzner
  16276,                // OVH
  63949,                // Linode / Akamai Connected Cloud
  31898,                // Oracle Cloud
  20473,                // Vultr
  45102, 37963,         // Alibaba Cloud
  12876,                // Scaleway
  51167,                // Contabo
  132203, 45090         // Tencent Cloud
]);

function isBotRequest(request) {
  const ua = (request.headers.get("user-agent") || "").toLowerCase();
  if (BOT_UA.test(ua)) return true;
  const asn = request.cf && request.cf.asn;
  return !!(asn && DATACENTER_ASN.has(asn));
}

/* ---- Region ---------------------------------------------------------------
   Cloudflare resolves the visitor's location at the edge and hands it to us on
   request.cf, so THE IP ADDRESS IS NEVER READ OR STORED — we only ever see a
   label like "TW · Taipei City". That is deliberately more private than doing
   our own IP lookup, not less.

   cf.region is the ISO 3166-2 first-level subdivision name and can be null
   (city-states, and anywhere Cloudflare cannot resolve it), so the key falls
   back to the country alone, then to "unknown". Cloudflare documents this as
   an estimate, not a fact.

   Counts are aggregate ONLY. The region is never written next to the anonymous
   uid — a per-visitor location trail would be profiling, which this site does
   not do. */
const GEO_CAP = 300; // distinct regions per blob before overflow buckets to "other"

function regionKey(request) {
  const cf = (request && request.cf) || {};
  const country = cf.country || null;
  const region = cf.region || null;
  if (!country) return "unknown";
  return region ? country + "·" + region : country;
}

function bumpGeo(blob, key, app, isOpen) {
  blob.g = blob.g || {};
  // Bound the blob: it is read AND rewritten on every event, so unbounded
  // region growth (crawlers arrive from everywhere) would make each write
  // progressively more expensive.
  if (!blob.g[key] && Object.keys(blob.g).length >= GEO_CAP) key = "other";
  const g = blob.g[key] || (blob.g[key] = { t: 0, a: {} });
  const slot = g.a[app] || (g.a[app] = { o: 0, d: 0 });
  if (isOpen) { g.t++; slot.o++; } else slot.d++;
}

export async function onRequestPost({ request, env }) {
  let ev;
  try { ev = await request.json(); } catch (e) { return new Response(null, { status: 204 }); }
  const name = (ev && ev.event) || "";
  const app = (ev && ev.app) || "hub";

  // 1) aggregate counters (best effort; concurrent losses acceptable)
  if (env.COUNTER && !isBotRequest(request) && (name === "open" || isDone(name))) {
    const day = new Date().toISOString().slice(0, 10);
    try {
      const [allRaw, dayRaw, legacy] = await Promise.all([
        env.COUNTER.get("agg:all"), env.COUNTER.get("agg:d:" + day), env.COUNTER.get("total")
      ]);
      const all = allRaw ? JSON.parse(allRaw) : { t: parseInt(legacy || "0", 10) || 0, a: {} };
      const d = dayRaw ? JSON.parse(dayRaw) : { t: 0, a: {} };
      const geo = regionKey(request);
      for (const blob of [all, d]) {
        blob.a[app] = blob.a[app] || { o: 0, d: 0 };
        if (name === "open") { blob.t++; blob.a[app].o++; }
        else blob.a[app].d++;
        bumpGeo(blob, geo, app, name === "open");
      }
      await Promise.all([
        env.COUNTER.put("agg:all", JSON.stringify(all)),
        env.COUNTER.put("agg:d:" + day, JSON.stringify(d), { expirationTtl: 60 * 60 * 24 * 120 })
      ]);
    } catch (e) { /* best effort */ }
  }

  // 2) Mixpanel
  if (env.MIXPANEL_TOKEN && ev) {
    try {
      const host = (env.MIXPANEL_HOST || "https://api.mixpanel.com").replace(/\/$/, "");
      const properties = Object.assign(
        { token: env.MIXPANEL_TOKEN, distinct_id: ev.uid || "anon",
          time: Math.floor((ev.ts || Date.now()) / 1000), app: app, path: ev.path },
        ev.props || {}
      );
      await fetch(host + "/track", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "text/plain" },
        body: JSON.stringify([{ event: name || "open", properties }])
      });
    } catch (e) { /* best effort */ }
  }

  // 3) Grafana Cloud Loki
  if (env.LOKI_URL && env.LOKI_USER && env.LOKI_TOKEN && ev) {
    try {
      // ua (not asn/region — those stay aggregate-only per the region policy above)
      // lets a future day's traffic be re-checked against the bot UA regex after the fact.
      const ua = (request.headers.get("user-agent") || "").slice(0, 200);
      const line = JSON.stringify({ uid: ev.uid, app: app, event: name, props: ev.props, path: ev.path, ua: ua });
      const auth = btoa(env.LOKI_USER + ":" + env.LOKI_TOKEN);
      await fetch(env.LOKI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Basic " + auth },
        body: JSON.stringify({ streams: [{ stream: { source: "quirky", app: app, event: name || "open" },
                                            values: [[String(Date.now()) + "000000", line]] }] })
      });
    } catch (e) { /* best effort */ }
  }

  return new Response(null, { status: 204 });
}
