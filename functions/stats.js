/* /stats — a tiny public-ish page showing the traffic number, viewable on any device.
   Protect it by setting env STATS_KEY and visiting /stats?key=YOUR_KEY. Without
   STATS_KEY set, it is open. Reads the KV COUNTER binding. */
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (env.STATS_KEY && url.searchParams.get("key") !== env.STATS_KEY) {
    return new Response("Not found", { status: 404 });
  }
  const day = new Date().toISOString().slice(0, 10);
  let total = "0", today = "0", bound = !!env.COUNTER;
  if (env.COUNTER) {
    total = (await env.COUNTER.get("total")) || "0";
    today = (await env.COUNTER.get("day:" + day)) || "0";
  }
  const note = bound ? "" : "<p class=note>Counter not wired yet — bind a KV namespace named COUNTER.</p>";
  const html = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quirky · traffic</title>
<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml">
<style>
 :root{color-scheme:dark}
 body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;
   background:radial-gradient(circle at 30% 25%,#1b1930,#0b0d14 60%);color:#f4f5fb;font-family:-apple-system,'Segoe UI',sans-serif}
 .k{color:#9aa0b5;font-size:.9rem;letter-spacing:.12em;text-transform:uppercase}
 .big{font-size:22vw;font-weight:800;line-height:1;background:linear-gradient(120deg,#e8b04b,#7fd3c4 40%,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}
 .row{display:flex;gap:48px;margin-top:26px}
 .cell{text-align:center}.cell .n{font-size:2.4rem;font-weight:800}.cell .l{color:#9aa0b5;font-size:.85rem}
 .note{color:#e0714f;margin-top:24px}
</style></head><body>
 <div class="k">Quirky · all-time visits</div>
 <div class="big">${Number(total).toLocaleString()}</div>
 <div class="row"><div class="cell"><div class="n">${Number(today).toLocaleString()}</div><div class="l">today (${day})</div></div></div>
 ${note}
 <script>setTimeout(function(){location.reload()},30000)</script>
</body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-store" } });
}
