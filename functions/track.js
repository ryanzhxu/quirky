/* /track — receives an anonymous usage event from the browser.
   Independent jobs, each active only when its binding/env is present:
     1. COUNTER (KV binding)   → bumps total + per-day pageview counts (see /stats)
     2. Mixpanel (env)         → product analytics: uid becomes a distinct_id whose
                                 journey across the games is visible in Mixpanel.
     3. Grafana Cloud Loki (env) → raw log stream for a Grafana log-tail / LogQL view.
   Missing binding/env = that job is skipped; the endpoint still returns 204.
   The browser loads no third-party script — all forwarding is server-side. */
export async function onRequestPost({ request, env }) {
  let ev;
  try { ev = await request.json(); } catch (e) { return new Response(null, { status: 204 }); }

  // 1) traffic counter (KV). Only the "open" event counts, so 1 pageview = 1 view.
  if (env.COUNTER && ev && ev.event === "open") {
    const day = new Date().toISOString().slice(0, 10);
    try {
      const [t, d] = await Promise.all([env.COUNTER.get("total"), env.COUNTER.get("day:" + day)]);
      await Promise.all([
        env.COUNTER.put("total", String((parseInt(t || "0", 10) || 0) + 1)),
        env.COUNTER.put("day:" + day, String((parseInt(d || "0", 10) || 0) + 1), { expirationTtl: 60 * 60 * 24 * 120 })
      ]);
    } catch (e) { /* KV write cap or transient — best effort */ }
  }

  // 2) Mixpanel (product analytics). Set MIXPANEL_TOKEN (+ MIXPANEL_HOST for EU).
  if (env.MIXPANEL_TOKEN && ev) {
    try {
      const host = (env.MIXPANEL_HOST || "https://api.mixpanel.com").replace(/\/$/, "");
      const properties = Object.assign(
        { token: env.MIXPANEL_TOKEN, distinct_id: ev.uid || "anon",
          time: Math.floor((ev.ts || Date.now()) / 1000), app: ev.app, path: ev.path },
        ev.props || {}
      );
      await fetch(host + "/track", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "text/plain" },
        body: JSON.stringify([{ event: ev.event || "open", properties }])
      });
    } catch (e) { /* best effort */ }
  }

  // 3) Grafana Cloud Loki (raw logs). Set LOKI_URL, LOKI_USER, LOKI_TOKEN.
  if (env.LOKI_URL && env.LOKI_USER && env.LOKI_TOKEN && ev) {
    try {
      const line = JSON.stringify({ uid: ev.uid, app: ev.app, event: ev.event, props: ev.props, path: ev.path });
      const auth = btoa(env.LOKI_USER + ":" + env.LOKI_TOKEN);
      await fetch(env.LOKI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Basic " + auth },
        body: JSON.stringify({ streams: [{ stream: { source: "quirky", app: ev.app || "hub", event: ev.event || "open" },
                                            values: [[String(Date.now()) + "000000", line]] }] })
      });
    } catch (e) { /* best effort */ }
  }

  return new Response(null, { status: 204 });
}
