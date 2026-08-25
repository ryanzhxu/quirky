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

export async function onRequestPost({ request, env }) {
  let ev;
  try { ev = await request.json(); } catch (e) { return new Response(null, { status: 204 }); }
  const name = (ev && ev.event) || "";
  const app = (ev && ev.app) || "hub";

  // 1) aggregate counters (best effort; concurrent losses acceptable)
  if (env.COUNTER && (name === "open" || isDone(name))) {
    const day = new Date().toISOString().slice(0, 10);
    try {
      const [allRaw, dayRaw, legacy] = await Promise.all([
        env.COUNTER.get("agg:all"), env.COUNTER.get("agg:d:" + day), env.COUNTER.get("total")
      ]);
      const all = allRaw ? JSON.parse(allRaw) : { t: parseInt(legacy || "0", 10) || 0, a: {} };
      const d = dayRaw ? JSON.parse(dayRaw) : { t: 0, a: {} };
      for (const blob of [all, d]) {
        blob.a[app] = blob.a[app] || { o: 0, d: 0 };
        if (name === "open") { blob.t++; blob.a[app].o++; }
        else blob.a[app].d++;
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
      const line = JSON.stringify({ uid: ev.uid, app: app, event: name, props: ev.props, path: ev.path });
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
