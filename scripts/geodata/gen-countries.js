/* Generate simplified country outlines from world-atlas 110m.
   Output: countries-raw.json = [{ name, id, centroid:[lat,lon], rings:[[ [x,y],... ]] }]
   - Equirectangular projection with cos(lat) x-scaling at the centroid,
     normalized into a 100×100 box (aspect preserved, centered).
   - Antimeridian-crossing countries get lons unwrapped (+360) first.
   - Points rounded to 1 decimal; tiny rings dropped; per-country point cap. */
"use strict";
const fs = require("fs");
const topojson = require("topojson-client");
const world = require("world-atlas/countries-110m.json");

const fc = topojson.feature(world, world.objects.countries);

function ringsOf(geom) {
  if (geom.type === "Polygon") return geom.coordinates.map((r) => r);
  if (geom.type === "MultiPolygon") return geom.coordinates.flatMap((p) => p.map((r) => r));
  return [];
}

function area(ring) { // shoelace on lon/lat, just for relative sizing
  let s = 0;
  for (let i = 0; i < ring.length - 1; i++) s += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return Math.abs(s / 2);
}

const out = [];
for (const f of fc.features) {
  const name = f.properties.name;
  if (!name) continue;
  let rings = ringsOf(f.geometry);
  if (!rings.length) continue;

  // Antimeridian unwrap: if lon spread > 180, shift negative lons by +360.
  let lons = rings.flat().map((p) => p[0]);
  if (Math.max(...lons) - Math.min(...lons) > 180) {
    rings = rings.map((r) => r.map(([x, y]) => [x < 0 ? x + 360 : x, y]));
  }

  // Keep the biggest rings only (main landmass + big islands), cap total points.
  rings.sort((a, b) => area(b) - area(a));
  const maxA = area(rings[0]);
  rings = rings.filter((r, i) => i === 0 || area(r) > maxA * 0.03).slice(0, 8);

  // Drop overseas territories far from the main landmass (e.g. French Guiana
  // inside "France") — they wreck the bounding box. 5,500 km keeps Alaska,
  // Canada's arctic islands and Indonesia's spread; drops transatlantic bits.
  function ringCentroid(r) {
    let la = 0, lo = 0;
    for (const [x, y] of r) { lo += x; la += y; }
    return [la / r.length, lo / r.length];
  }
  function havKm(a, b) {
    const R = 6371, d = Math.PI / 180;
    const dLat = (b[0] - a[0]) * d, dLon = (b[1] - a[1]) * d;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * d) * Math.cos(b[0] * d) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  const mainC = ringCentroid(rings[0]);
  rings = rings.filter((r, i) => i === 0 || havKm(mainC, ringCentroid(r)) <= 5500);

  // Centroid (vertex mean of the main ring — good enough for hints).
  const main = rings[0];
  let clat = 0, clon = 0;
  for (const [x, y] of main) { clon += x; clat += y; }
  clat /= main.length; clon /= main.length;
  if (clon > 180) clon -= 360;

  // Project: x = lon * cos(centroidLat), y = -lat; normalize into 100×100.
  const k = Math.cos((clat * Math.PI) / 180);
  const proj = rings.map((r) => r.map(([x, y]) => [x * k, -y]));
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of proj) for (const [x, y] of r) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const w = maxX - minX, h = maxY - minY;
  const s = 100 / Math.max(w, h);
  const ox = (100 - w * s) / 2, oy = (100 - h * s) / 2;

  // Thin points: drop consecutive points closer than ~0.8 units after scaling.
  const norm = proj.map((r) => {
    const o = [];
    let last = null;
    for (const [x, y] of r) {
      const px = +( (x - minX) * s + ox ).toFixed(1);
      const py = +( (y - minY) * s + oy ).toFixed(1);
      if (last && Math.abs(px - last[0]) < 0.8 && Math.abs(py - last[1]) < 0.8) continue;
      o.push([px, py]); last = [px, py];
    }
    return o;
  }).filter((r) => r.length >= 4);

  out.push({
    name,
    centroid: [+clat.toFixed(2), +clon.toFixed(2)],
    rings: norm,
    pts: norm.reduce((n, r) => n + r.length, 0)
  });
}

out.sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(__dirname + "/countries-raw.json", JSON.stringify(out));
console.log(out.length + " countries · total points " + out.reduce((n, c) => n + c.pts, 0));
console.log(out.slice(0, 5).map((c) => `${c.name}(${c.pts})`).join(", "));
