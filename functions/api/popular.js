/* /api/popular — the hub's popularity ranking.
   Returns ONLY an ordering, never the underlying counts: the hub needs to know
   which apps do well, and nobody browsing the site needs to learn how much
   traffic we get. Counts stay behind the key-gated /stats page.

   `sampled` is the honesty switch. Ranking a set of apps whose top scorer has
   five opens is ranking noise, so until the data clears MIN_OPENS on enough
   apps we report sampled:false and the hub keeps its editorial order. */

const MIN_OPENS = 25;   // per-app opens before that app's rank means anything
const MIN_APPS  = 5;    // how many must clear it before we trust the ordering

export async function onRequestGet({ env }) {
  const body = { ok: false, sampled: false, ids: [] };
  if (env.COUNTER) {
    try {
      const raw = await env.COUNTER.get("agg:all");
      const all = raw ? JSON.parse(raw) : null;
      const entries = Object.entries((all && all.a) || {})
        .filter(([id]) => id !== "hub")
        .map(([id, v]) => ({ id, o: v.o || 0 }))
        .sort((a, b) => b.o - a.o);
      body.ok = true;
      body.ids = entries.map((e) => e.id);
      body.sampled = entries.filter((e) => e.o >= MIN_OPENS).length >= MIN_APPS;
    } catch (e) { /* fall through as ok:false */ }
  }
  return new Response(JSON.stringify(body), {
    headers: {
      "Content-Type": "application/json",
      // Slow-moving data; cache hard so the hub never adds meaningful KV load.
      "Cache-Control": "public, max-age=600"
    }
  });
}
