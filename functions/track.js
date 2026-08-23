/* /track — receives an anonymous usage event from the browser.
   Two independent jobs, each active only when its binding/env is present:
     1. COUNTER (KV binding)   → bumps total + per-day pageview counts (see /stats)
     2. Mixpanel (env)         → forwards the event to Mixpanel, so each anonymous
                                 uid becomes a distinct_id whose journey across the
                                 8 games is visible in Mixpanel's reports/flows.
   Missing binding/env = that job is skipped; the endpoint still returns 204.
   The browser loads no Mixpanel script — ingestion is server-side only.
   Set MIXPANEL_TOKEN (project token) and, for EU residency,
   MIXPANEL_HOST=https://api-eu.mixpanel.com, on the Pages project in Phase B. */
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

  // 2) forward to Mixpanel (Ingestion API /track, JSON body).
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
  return new Response(null, { status: 204 });
}
