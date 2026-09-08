/* /feedback — a real way for visitors to reach Ryan, since the /contact
   mailto link alone has near-zero completion on mobile and carries no page
   context. POSTs land in the SAME env.COUNTER KV namespace every other
   Function here already uses (see functions/track.js, functions/leaderboard.js)
   as a single capped list, and are surfaced on /stats (already STATS_KEY-
   gated) rather than through a public GET endpoint — a submission's freeform
   text and optional email are not something to expose without that key.

   POST /feedback { message, email?, app?, path?, website? } -> { ok:true } | { ok:false, error }

   Storage: fb:list — one JSON array, newest-first, capped at CAP entries
   (oldest fall off). One KV read + one KV write per submission, the same
   budget shape as track.js's agg:all blob.

   Anti-abuse: `website` is a honeypot field the real form never shows a
   human (see contact/index.html) — any value there is silently accepted and
   dropped, never stored, so a bot filling every field gets no signal that it
   failed. Message and email are length- and shape-checked; region reuses the
   same request.cf label track.js and leaderboard.js already rely on (no IP
   stored). */

const CAP = 200;
const MAX_MESSAGE = 2000;
const MAX_EMAIL = 200;

// Mirrors functions/leaderboard.js's regionKey() exactly (see that file's
// comment for why it is duplicated rather than shared).
function regionKey(request) {
  const cf = (request && request.cf) || {};
  const country = cf.country || null;
  const region = cf.region || null;
  if (!country) return "unknown";
  return region ? country + "·" + region : country;
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function cleanText(raw, max) {
  const s = String(raw == null ? "" : raw).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").trim();
  return s.slice(0, max);
}

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: "bad json" }, 400); }

  if (body && body.website) return json({ ok: true }); // honeypot tripped: pretend success, store nothing

  const message = cleanText(body && body.message, MAX_MESSAGE);
  if (!message) return json({ ok: false, error: "message required" }, 400);

  const email = cleanText(body && body.email, MAX_EMAIL);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "invalid email" }, 400);

  const app = cleanText(body && body.app, 40) || "hub";
  const path = cleanText(body && body.path, 200);

  if (!env.COUNTER) return json({ ok: false, error: "feedback unavailable" }, 503);

  const entry = { message, email: email || null, app, path, region: regionKey(request), ts: Date.now() };

  try {
    const raw = await env.COUNTER.get("fb:list");
    const list = raw ? JSON.parse(raw) : [];
    list.unshift(entry);
    if (list.length > CAP) list.length = CAP;
    await env.COUNTER.put("fb:list", JSON.stringify(list));
    return json({ ok: true });
  } catch (e) {
    return json({ ok: false, error: "write failed" }, 500);
  }
}
