/* /stats — Quirky's own analytics page: site traffic + per-game popularity,
   today and all-time, readable on any device. Reads the KV blobs written by
   /track (agg:all, agg:d:<date>). Optional privacy: set env STATS_KEY and
   visit /stats?key=YOUR_KEY. Auto-refreshes every 30 s.
   (Per-user journeys and funnels live in Mixpanel; this page is aggregates.) */

const APPS = {
  hub:         ["🎨", "Hub"],
  quiz:        ["✨", "Vibe Check"],
  glowup:      ["🪞", "Glow-Up Studio"],
  cosmic:      ["🌙", "Cosmic"],
  pulse:       ["⚡", "Pulse"],
  greatcircle: ["✈️", "Great Circle"],
  tickertape:  ["📈", "Ticker Tape"],
  skyline:     ["🌆", "Skyline"],
  fire:        ["🔥", "FIRE Lab"],
  connections: ["🧩", "Connections"],
  rankle:      ["⚖️", "Rankle"],
  plottwist:   ["🎬", "Plot Twist"],
  babel:       ["🗣️", "Babel"],
  weeks:       ["🗓️", "Life in Weeks"],
  split:       ["🧾", "Fair Split"],
  rewind:      ["🕰️", "Rewind"],
  atlas:       ["🗺️", "Atlas"],
  stargaze:    ["🔭", "Stargaze"],
  reflex:      ["🚦", "Reflex"]
};
function label(id) { const m = APPS[id]; return m ? m[0] + " " + m[1] : "❔ " + id; }

function rows(blob) {
  return Object.entries((blob && blob.a) || {})
    .map(([id, v]) => ({ id, o: v.o || 0, d: v.d || 0 }))
    .sort((x, y) => y.o - x.o || y.d - x.d);
}
function top(blob) {
  const games = rows(blob).filter(r => r.id !== "hub");
  return games.length && (games[0].o || games[0].d) ? games[0] : null;
}
function table(title, blob) {
  const r = rows(blob);
  if (!r.length) return `<section><h2>${title}</h2><p class="dim">No data yet.</p></section>`;
  const body = r.map(x =>
    `<tr><td>${label(x.id)}</td><td>${x.o.toLocaleString()}</td><td>${x.d.toLocaleString()}</td></tr>`).join("");
  return `<section><h2>${title}</h2><table>
    <thead><tr><th>Game</th><th>Opens</th><th>Plays</th></tr></thead>
    <tbody>${body}</tbody></table></section>`;
}


function esc(x) {
  return String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
function statusBadge(status) {
  const color = { posted: "#7fd3c4", pending: "#9aa0b5", held: "#e8b04b",
                  processing: "#e8b04b", failed: "#e0714f", removed: "#e0714f" }[status] || "#9aa0b5";
  return `<span style="color:${color};font-weight:700">${esc(status)}</span>`;
}
async function scheduleRows(key) {
  try {
    const r = await fetch(`https://threads-autoposter.rxlab.workers.dev/api/schedule-feed?key=${encodeURIComponent(key)}`);
    const data = await r.json();
    return data.ok ? data.items : null;
  } catch (e) { return null; }
}
function scheduleTable(items) {
  if (!items) return `<section><h2>Threads posting plan</h2><p class="dim">Feed unavailable.</p></section>`;
  if (!items.length) return `<section><h2>Threads posting plan</h2><p class="dim">Nothing scheduled.</p></section>`;
  const rows = items.map(i => `<tr>
    <td>${esc(i.atPacific)}</td>
    <td>${i.publishedUrl ? `<a href="${esc(i.publishedUrl)}" style="color:inherit"><b>${esc(i.title)}</b></a>` : `<b>${esc(i.title)}</b>`}<br><span class="dim" style="font-size:.85em">${esc(i.excerpt)}</span></td>
    <td>${statusBadge(i.status)}</td>
  </tr>`).join("");
  return `<section><h2>Threads posting plan</h2><table>
    <thead><tr><th>When (Pacific)</th><th>Post</th><th>Status</th></tr></thead>
    <tbody>${rows}</tbody></table></section>`;
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (env.STATS_KEY && url.searchParams.get("key") !== env.STATS_KEY) {
    return new Response("Not found", { status: 404 });
  }
  const day = new Date().toISOString().slice(0, 10);
  let all = null, today = null, legacyTotal = "0", bound = !!env.COUNTER;
  if (env.COUNTER) {
    const [a, d, l] = await Promise.all([
      env.COUNTER.get("agg:all"), env.COUNTER.get("agg:d:" + day), env.COUNTER.get("total")
    ]);
    try { all = a ? JSON.parse(a) : null; } catch (e) {}
    try { today = d ? JSON.parse(d) : null; } catch (e) {}
    legacyTotal = l || "0";
  }
  const total = all ? all.t : parseInt(legacyTotal, 10) || 0;
  const todayTotal = today ? today.t : 0;
  const topToday = top(today), topAll = top(all);
  const scheduleItems = env.STATS_KEY ? await scheduleRows(env.STATS_KEY) : null;
  const note = bound ? "" : `<p class="note">Counter not wired — bind a KV namespace named COUNTER.</p>`;

  const html = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quirky · analytics</title>
<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml">
<style>
 :root{color-scheme:dark}
 body{margin:0;padding:32px 18px 60px;display:flex;flex-direction:column;align-items:center;gap:6px;
   background:radial-gradient(circle at 30% 15%,#1b1930,#0b0d14 60%);color:#f4f5fb;
   font-family:-apple-system,'Segoe UI',sans-serif}
 .k{color:#9aa0b5;font-size:.85rem;letter-spacing:.14em;text-transform:uppercase}
 .big{font-size:clamp(64px,18vw,150px);font-weight:800;line-height:1;
   background:linear-gradient(120deg,#e8b04b,#7fd3c4 40%,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}
 .sub{display:flex;gap:36px;margin:10px 0 6px}
 .cell{text-align:center}.cell .n{font-size:1.9rem;font-weight:800}.cell .l{color:#9aa0b5;font-size:.8rem}
 .tops{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:8px 0 4px}
 .chip{padding:8px 16px;border-radius:999px;background:rgba(167,139,250,.14);border:1px solid rgba(167,139,250,.4);font-weight:700;font-size:.95rem}
 .chip small{display:block;font-weight:600;color:#9aa0b5;font-size:.7rem;letter-spacing:.1em;text-transform:uppercase}
 section{width:100%;max-width:560px;margin-top:22px}
 h2{font-size:.95rem;color:#c7cbda;letter-spacing:.06em;text-transform:uppercase;margin:0 0 8px}
 table{width:100%;border-collapse:collapse;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:14px;overflow:hidden}
 th,td{padding:9px 14px;text-align:left;font-size:.95rem}
 th{color:#9aa0b5;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.08)}
 td:nth-child(2),td:nth-child(3),th:nth-child(2),th:nth-child(3){text-align:right;font-variant-numeric:tabular-nums}
 tr:nth-child(even) td{background:rgba(255,255,255,.02)}
 .dim{color:#9aa0b5}.note{color:#e0714f;margin-top:20px}
 footer{margin-top:26px;color:#6b7186;font-size:.78rem}
</style></head><body>
 <div class="k">Quirky · all-time visits</div>
 <div class="big">${total.toLocaleString()}</div>
 <div class="sub"><div class="cell"><div class="n">${todayTotal.toLocaleString()}</div><div class="l">today (${day})</div></div></div>
 <div class="tops">
   ${topToday ? `<span class="chip"><small>Top today</small>${label(topToday.id)} · ${topToday.o.toLocaleString()}</span>` : ""}
   ${topAll ? `<span class="chip"><small>Top all-time</small>${label(topAll.id)} · ${topAll.o.toLocaleString()}</span>` : ""}
 </div>
 ${table("Today by game", today)}
 ${table("All-time by game", all)}
 ${scheduleTable(scheduleItems)}
 ${note}
 <footer>Opens = page views · Plays = puzzles finished / tools used · deep analytics in Mixpanel</footer>
 <script>setTimeout(function(){location.reload()},30000)</script>
</body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-store" } });
}
