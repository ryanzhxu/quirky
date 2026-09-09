/* /stats — Quirky's own analytics page: site traffic + per-game popularity,
   today/all-time/history, readable on any device. Reads the KV blobs written
   by /track (agg:all, agg:d:<date>). Optional privacy: set env STATS_KEY and
   visit /stats?key=YOUR_KEY. Auto-refreshes every 30 s.
   (Per-user journeys and funnels live in Mixpanel; this page is aggregates.)

   History chart: reads one KV key per day in the selected range. Closed days
   (yesterday and earlier) never change, so their series is cached at the edge
   for an hour via the Cache API — otherwise a 30 s auto-refresh left open all
   day would approach the Workers KV free-tier read budget on its own. Only
   today's KV read still happens on every load, same as before this feature. */

const APPS = {
  hub:         ["🎨", "Hub"],
  quiz:        ["✨", "Vibe Check"],
  glowup:      ["🪞", "Glow-Up Studio"],
  cosmic:      ["🌙", "Cosmic"],
  pulse:       ["⚡", "Pulse"],
  greatcircle: ["✈️", "Great Circle"],
  tickertape:  ["📈", "Ticker Tape"],
  skyline:     ["🌆", "Skyline"],
  connections: ["🧩", "Connections"],
  rankle:      ["⚖️", "Rankle"],
  plottwist:   ["🎬", "Plot Twist"],
  babel:       ["🗣️", "Babel"],
  rewind:      ["🕰️", "Rewind"],
  atlas:       ["🗺️", "Atlas"],
  stargaze:    ["🔭", "Stargaze"],
  reflex:      ["🚦", "Reflex"],
  push:        ["🎲", "Push"],
  takes:       ["🏆", "Takes"],
  freehand:    ["✏️", "Freehand"],
  telepathy:   ["🔮", "Telepathy"],
  wrapped:     ["🎁", "Wrapped"],
  chroma:      ["🎨", "Chroma"],
  nonogram:    ["🔲", "Nonogram"],
  bluff:       ["🤥", "Bluff"],
  sequence:    ["🔁", "Sequence"],
  wyr:         ["🤔", "Would You Rather"],
  numberline:  ["🔢", "Numberline"]
};
function label(id) { const m = APPS[id]; return m ? m[0] + " " + m[1] : "❔ " + id; }

function rows(blob) {
  return Object.entries((blob && blob.a) || {})
    .map(([id, v]) => ({ id, o: v.o || 0, d: v.d || 0 }))
    .sort((x, y) => y.o - x.o || y.d - x.d);
}
// A visit that completes a game (a "play") had to actually run the client JS
// and finish something — the same signal used manually to floor today's real
// traffic. Not every real visitor plays, so this is a floor, not the true count.
function playedTotal(blob) {
  return rows(blob).reduce((sum, r) => sum + r.d, 0);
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

/* ---- Leaderboard records ---------------------------------------------------
   Who holds the all-time record in each game that actually has one — no
   hardcoded game list here. functions/leaderboard.js writes an lb:<id>:all
   key the first time any game accepts a submission, so this table discovers
   which games have real scores by listing that key prefix, rather than
   naming a fixed set of apps up front. A game with no submissions yet simply
   has no lb:<id>:all key and never appears in this table (no "No scores yet"
   row to maintain either). Costs one KV list + one read per game with data,
   per /stats load. */
async function lbAllTimeRecords(env) {
  const records = {};
  const list = await env.COUNTER.list({ prefix: "lb:" });
  const ids = list.keys
    .map((k) => k.name)
    .filter((name) => name.endsWith(":all"))
    .map((name) => name.slice(3, -4)); // strip "lb:" prefix and ":all" suffix
  const blobs = await Promise.all(ids.map((id) => env.COUNTER.get(`lb:${id}:all`)));
  ids.forEach((id, i) => {
    try {
      const arr = blobs[i] ? JSON.parse(blobs[i]) : [];
      if (arr.length) records[id] = arr[0];
    } catch (e) {}
  });
  return records;
}
function lbScoreLabel(id, score) {
  if (id === "pulse") return score + "%";
  if (id === "reflex") return score + " ms";
  if (id === "rankle") return score + "/10";
  return String(score); // no known unit for this game: raw number
}
function leaderboardTable(records) {
  const ids = Object.keys(records).sort();
  if (!ids.length) return `<section><h2>Leaderboard records</h2><p class="dim">No scores yet.</p></section>`;
  const body = ids.map((id) => {
    const best = records[id];
    const when = new Date(best.ts).toISOString().slice(0, 10);
    return `<tr><td>${label(id)}</td><td>${esc(best.nick)}</td><td>${esc(lbScoreLabel(id, best.score))}</td><td>${esc(when)}</td><td>${esc(best.region || "")}</td></tr>`;
  }).join("");
  return `<section><h2>Leaderboard records</h2><table>
    <thead><tr><th>Game</th><th>Record holder</th><th>Score</th><th>When</th><th>Region</th></tr></thead>
    <tbody>${body}</tbody></table></section>`;
}

/* ---- Region views ---------------------------------------------------------
   Both tables read the `g` map that track.js folds into the same blob as the
   per-app counters, so region reporting costs no extra KV reads or writes.

   The region is an estimate Cloudflare derives at the edge; we never see or
   store an IP. Rows are aggregate counts only — there is no per-visitor
   location anywhere in this system. */
function geoRows(blob) {
  return Object.entries((blob && blob.g) || {})
    .map(([key, v]) => {
      const games = Object.entries(v.a || {})
        .filter(([id]) => id !== "hub")
        .map(([id, x]) => ({ id, o: x.o || 0, d: x.d || 0 }))
        .sort((m, n) => n.o - m.o || n.d - m.d);
      const plays = Object.values(v.a || {}).reduce((sum, x) => sum + (x.d || 0), 0);
      return { key, t: v.t || 0, plays, games };
    })
    .sort((x, y) => y.t - x.t || y.plays - x.plays);
}

function geoTable(title, blob) {
  const r = geoRows(blob);
  if (!r.length) {
    return `<section><h2>${title}</h2><p class="dim">No data yet. Regions start recording from the next visit.</p></section>`;
  }
  const body = r.map((x) => {
    const t = x.games[0];
    const topGame = t && (t.o || t.d) ? `${label(t.id)} <span class="dim">(${t.o})</span>` : '<span class="dim">—</span>';
    return `<tr><td>${esc(x.key)}</td><td>${x.t.toLocaleString()}</td><td>${x.plays.toLocaleString()}</td><td>${topGame}</td></tr>`;
  }).join("");
  return `<section><h2>${title}</h2><table>
    <thead><tr><th>Region</th><th>Opens</th><th>Plays</th><th>Most played there</th></tr></thead>
    <tbody>${body}</tbody></table></section>`;
}

// The inverse view: for each game, where it is played most. Answers "who is
// actually playing this one" rather than "what is this region into".
function gameByRegionTable(title, blob) {
  const r = geoRows(blob);
  if (!r.length) return "";
  const best = {};
  for (const row of r) {
    for (const g of row.games) {
      const score = g.d || g.o;
      if (!score) continue;
      if (!best[g.id] || score > best[g.id].score) best[g.id] = { region: row.key, score, o: g.o, d: g.d };
    }
  }
  const entries = Object.entries(best).sort((a, b) => b[1].score - a[1].score);
  if (!entries.length) return "";
  const body = entries.map(([id, v]) =>
    `<tr><td>${label(id)}</td><td>${esc(v.region)}</td><td>${v.o.toLocaleString()}</td><td>${v.d.toLocaleString()}</td></tr>`).join("");
  return `<section><h2>${title}</h2><table>
    <thead><tr><th>Game</th><th>Biggest region</th><th>Opens there</th><th>Plays there</th></tr></thead>
    <tbody>${body}</tbody></table></section>`;
}

function esc(x) {
  return String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

/* ---- Feedback ---------------------------------------------------------
   Submissions land in fb:list via functions/feedback.js — see that file's
   header for the storage shape. Shown newest-first, capped to the most
   recent 30 so the page stays light; the KV blob itself holds more. Never
   exposed outside this STATS_KEY-gated page, since entries carry freeform
   text and an optional email address. */
function feedbackTable(list) {
  if (!list || !list.length) return `<section><h2>Feedback</h2><p class="dim">No feedback yet.</p></section>`;
  const rows = list.slice(0, 30).map((f) => {
    const when = new Date(f.ts).toISOString().slice(0, 16).replace("T", " ");
    return `<tr><td>${esc(when)}</td><td>${label(f.app)}</td><td>${esc(f.message)}</td><td>${f.email ? esc(f.email) : '<span class="dim">—</span>'}</td><td>${esc(f.region || "")}</td></tr>`;
  }).join("");
  return `<section><h2>Feedback (${list.length})</h2><table>
    <thead><tr><th>When (UTC)</th><th>App</th><th>Message</th><th>Email</th><th>Region</th></tr></thead>
    <tbody>${rows}</tbody></table></section>`;
}

// ---- Daily-traffic history chart -------------------------------------------

function historyDates(n) {
  // Oldest -> newest, UTC calendar days, same date format track.js writes with.
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date(now);
    dt.setUTCDate(dt.getUTCDate() - i);
    out.push(dt.toISOString().slice(0, 10));
  }
  return out;
}

async function closedDaySeries(env, context, dates) {
  // dates excludes today (today is fetched live by the caller, same as before).
  if (!dates.length) return [];
  const cache = caches.default;
  const cacheKey = new Request(`https://quirky-stats-cache.internal/history?n=${dates.length}&thru=${dates[dates.length - 1]}`);
  const cached = await cache.match(cacheKey);
  if (cached) { try { return await cached.json(); } catch (e) {} }

  const blobs = await Promise.all(dates.map((dt) => env.COUNTER.get("agg:d:" + dt)));
  const series = dates.map((dt, i) => {
    let t = 0;
    try { const b = blobs[i] ? JSON.parse(blobs[i]) : null; t = b ? (b.t || 0) : 0; } catch (e) {}
    return { date: dt, t };
  });
  const resp = new Response(JSON.stringify(series), {
    headers: { "Content-Type": "application/json", "Cache-Control": "max-age=3600" }
  });
  if (context && context.waitUntil) context.waitUntil(cache.put(cacheKey, resp));
  else await cache.put(cacheKey, resp);
  return series;
}

function rangeLinks(currentDays, key) {
  const qs = (n) => `?days=${n}${key ? `&key=${encodeURIComponent(key)}` : ""}`;
  return `<div style="display:flex;gap:8px;justify-content:center;margin-bottom:10px">${[7, 30, 90].map((n) => {
    const active = n === currentDays;
    const style = active
      ? "background:rgba(167,139,250,.2);color:#f4f5fb;border:1px solid rgba(167,139,250,.4)"
      : "color:#9aa0b5;border:1px solid rgba(255,255,255,.08)";
    return `<a href="${qs(n)}" style="font-size:.78rem;font-weight:700;padding:5px 12px;border-radius:999px;text-decoration:none;${style}">${n}d</a>`;
  }).join("")}</div>`;
}

function historyChart(series, days) {
  if (!series.length) return "";
  const max = Math.max(1, ...series.map((s) => s.t));
  const W = 600, H = 170, padT = 14, padB = 26, padX = 4;
  const innerW = W - padX * 2, innerH = H - padT - padB;
  const n = series.length;
  const x = (i) => padX + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const y = (v) => padT + innerH - (v / max) * innerH;
  const pts = series.map((s, i) => [x(i), y(s.t)]);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const base = padT + innerH;
  const area = `${line} L${x(n - 1).toFixed(1)},${base.toFixed(1)} L${x(0).toFixed(1)},${base.toFixed(1)} Z`;
  // Native <title> per dot: a no-JS / accessible fallback. The pointer-driven
  // crosshair + tooltip below is the "hover like a stock chart" experience;
  // this is what still works if JS fails to run.
  const dots = pts.map(([px, py], i) => {
    const s = series[i];
    return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3" fill="#f4f5fb" opacity=".9"><title>${esc(s.date)}: ${s.t.toLocaleString()} visit${s.t === 1 ? "" : "s"}</title></circle>`;
  }).join("");
  const labelCount = Math.min(6, n);
  const labelIdx = new Set();
  for (let k = 0; k < labelCount; k++) labelIdx.add(Math.round((k / (labelCount - 1 || 1)) * (n - 1)));
  const labels = [...labelIdx].sort((a, b) => a - b).map((i) =>
    `<text x="${x(i).toFixed(1)}" y="${H - 8}" font-size="11" fill="#9aa0b5" text-anchor="middle">${series[i].date.slice(5)}</text>`
  ).join("");
  const peak = series.reduce((m, s) => (s.t > m.t ? s : m), series[0]);
  // Trusted data only (our own ISO dates + integers), but escape "</" defensively
  // before embedding as a JSON data-island script.
  const seriesJson = JSON.stringify(series).replace(/</g, "\\u003c");

  return `<section>
    <h2>Daily traffic (last ${days} days)</h2>
    <div style="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:14px 10px 6px">
      <svg id="hist-svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Daily visits over the last ${days} days, peak ${peak.t.toLocaleString()} on ${peak.date}. Hover or tap a point to see its exact count.">
        <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#a78bfa" stop-opacity=".35"/>
          <stop offset="1" stop-color="#a78bfa" stop-opacity="0"/>
        </linearGradient></defs>
        <path d="${area}" fill="url(#hg)"/>
        <path d="${line}" fill="none" stroke="#7fd3c4" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
        ${dots}
        ${labels}
        <line id="hist-cross" x1="0" y1="${padT}" x2="0" y2="${base.toFixed(1)}" stroke="#c7cbda" stroke-width="1" stroke-dasharray="3,3" opacity="0" pointer-events="none"/>
        <circle id="hist-hot" r="5" fill="#f4f5fb" stroke="#a78bfa" stroke-width="2.5" opacity="0" pointer-events="none"/>
        <g id="hist-tip" opacity="0" pointer-events="none">
          <rect id="hist-tip-bg" width="104" height="40" rx="7" fill="#12151fee" stroke="rgba(255,255,255,.18)"/>
          <text id="hist-tip-date" x="8" y="16" font-size="10.5" fill="#9aa0b5"></text>
          <text id="hist-tip-val" x="8" y="31" font-size="14" font-weight="800" fill="#f4f5fb"></text>
        </g>
        <rect id="hist-capture" x="0" y="0" width="${W}" height="${H}" fill="transparent" pointer-events="all" style="cursor:crosshair"/>
      </svg>
    </div>
    <p class="dim" style="font-size:.78rem;margin:8px 2px 0">Peak: ${peak.t.toLocaleString()} on ${esc(peak.date)}</p>
    <script type="application/json" id="hist-data">${seriesJson}</script>
    <script>(function(){
      var svg=document.getElementById("hist-svg"); if(!svg) return;
      var series=JSON.parse(document.getElementById("hist-data").textContent);
      var W=${W}, H=${H}, padT=${padT}, padX=${padX}, innerW=${innerW}, innerH=${innerH}, max=${max};
      var n=series.length;
      var cross=document.getElementById("hist-cross"), hot=document.getElementById("hist-hot"),
          tip=document.getElementById("hist-tip"), tipBg=document.getElementById("hist-tip-bg"),
          tipDate=document.getElementById("hist-tip-date"), tipVal=document.getElementById("hist-tip-val"),
          capture=document.getElementById("hist-capture");
      var pt=svg.createSVGPoint();
      function xFor(i){ return n===1 ? padX+innerW/2 : padX+(i/(n-1))*innerW; }
      function yFor(v){ return padT+innerH-(v/max)*innerH; }
      function toSvgX(clientX,clientY){
        var ctm=svg.getScreenCTM(); if(!ctm) return null;
        pt.x=clientX; pt.y=clientY;
        return pt.matrixTransform(ctm.inverse()).x;
      }
      function nearest(svgX){
        var idx=Math.round(((svgX-padX)/innerW)*(n-1));
        return Math.max(0,Math.min(n-1,idx));
      }
      function show(i){
        var s=series[i], px=xFor(i), py=yFor(s.t);
        cross.setAttribute("x1",px); cross.setAttribute("x2",px); cross.setAttribute("opacity",1);
        hot.setAttribute("cx",px); hot.setAttribute("cy",py); hot.setAttribute("opacity",1);
        tipDate.textContent=s.date;
        tipVal.textContent=s.t.toLocaleString()+(s.t===1?" visit":" visits");
        var tw=104, th=40;
        var tx=px+10; if (tx+tw>W-2) tx=px-tw-10; if (tx<2) tx=2;
        var ty=py-th-8; if (ty<2) ty=py+12; if (ty+th>H-2) ty=H-2-th;
        tipBg.setAttribute("width",tw); tipBg.setAttribute("height",th);
        tip.setAttribute("transform","translate("+tx+","+ty+")");
        tip.setAttribute("opacity",1);
      }
      function hide(){ cross.setAttribute("opacity",0); hot.setAttribute("opacity",0); tip.setAttribute("opacity",0); }
      function onMove(e){
        var cx = e.touches ? e.touches[0].clientX : e.clientX;
        var cy = e.touches ? e.touches[0].clientY : e.clientY;
        var x=toSvgX(cx,cy); if(x==null) return;
        show(nearest(x));
      }
      capture.addEventListener("pointermove", onMove);
      capture.addEventListener("pointerdown", onMove);
      capture.addEventListener("pointerleave", hide);
      capture.addEventListener("touchmove", onMove, {passive:true});
    })();</script>
  </section>`;
}

// ---- Threads posting-plan feed (from threads-autoposter) ------------------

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

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const keyParam = url.searchParams.get("key");
  if (env.STATS_KEY && keyParam !== env.STATS_KEY) {
    return new Response("Not found", { status: 404 });
  }
  const days = Math.min(90, Math.max(7, parseInt(url.searchParams.get("days"), 10) || 30));
  const day = new Date().toISOString().slice(0, 10);
  let all = null, today = null, legacyTotal = "0", bound = !!env.COUNTER, lbRecords = {}, feedback = [];
  if (env.COUNTER) {
    const [a, d, l, records, fb] = await Promise.all([
      env.COUNTER.get("agg:all"), env.COUNTER.get("agg:d:" + day), env.COUNTER.get("total"),
      lbAllTimeRecords(env), env.COUNTER.get("fb:list")
    ]);
    try { all = a ? JSON.parse(a) : null; } catch (e) {}
    try { today = d ? JSON.parse(d) : null; } catch (e) {}
    legacyTotal = l || "0";
    lbRecords = records;
    try { feedback = fb ? JSON.parse(fb) : []; } catch (e) {}
  }
  const total = all ? all.t : parseInt(legacyTotal, 10) || 0;
  const todayTotal = today ? today.t : 0;
  const todayPlayed = playedTotal(today);
  const topToday = top(today), topAll = top(all);
  const scheduleItems = env.STATS_KEY ? await scheduleRows(env.STATS_KEY) : null;
  const note = bound ? "" : `<p class="note">Counter not wired — bind a KV namespace named COUNTER.</p>`;

  let historySection = "";
  if (bound) {
    const dates = historyDates(days);
    const closedDates = dates.slice(0, -1); // exclude today; use the live value already fetched above
    const closed = await closedDaySeries(env, context, closedDates);
    const series = [...closed, { date: day, t: todayTotal }];
    historySection = rangeLinks(days, keyParam) + historyChart(series, days);
  }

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
 <div class="sub">
   <div class="cell"><div class="n">${todayTotal.toLocaleString()}</div><div class="l">today (${day})</div></div>
   <div class="cell"><div class="n">${todayPlayed.toLocaleString()}</div><div class="l">confirmed real (played)</div></div>
 </div>
 <div class="tops">
   ${topToday ? `<span class="chip"><small>Top today</small>${label(topToday.id)} · ${topToday.o.toLocaleString()}</span>` : ""}
   ${topAll ? `<span class="chip"><small>Top all-time</small>${label(topAll.id)} · ${topAll.o.toLocaleString()}</span>` : ""}
 </div>
 ${historySection}
 ${table("Today by game", today)}
 ${table("All-time by game", all)}
 ${feedbackTable(feedback)}
 ${leaderboardTable(lbRecords)}
 ${geoTable("Where the traffic comes from (all-time)", all)}
 ${geoTable("Regions today", today)}
 ${gameByRegionTable("Each game's biggest region (all-time)", all)}
 ${scheduleTable(scheduleItems)}
 ${note}
 <footer>Opens = page views · Plays = puzzles finished / tools used · deep analytics in Mixpanel</footer>
 <script>setTimeout(function(){location.reload()},30000)</script>
</body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-store" } });
}
