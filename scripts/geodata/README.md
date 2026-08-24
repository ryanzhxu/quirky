# Atlas outline pipeline

Regenerates `data/countries.js` (the Atlas game's outline dataset) from
world-atlas 110m (Natural Earth, public domain). Build-time only — the site
never depends on these packages at runtime.

```
cd scripts/geodata
npm init -y && npm install world-atlas@2 topojson-client@3
node gen-countries.js      # writes countries-raw.json next to the script
node emit-countries.js     # writes ../../data/countries.js
node ../../test/data.test.js
```

Notes:
- `gen-countries.js` unwraps antimeridian countries (Russia, Fiji) and drops
  overseas rings >5,500 km from the main landmass (keeps Alaska, Canada's
  arctic and Indonesia's spread; drops French Guiana from "France").
- `emit-countries.js` holds the curated trilingual name map — a country
  missing from the map is dropped from the game. Edit names THERE, never in
  the generated data file.
- After regenerating, render-check shapes (France, Canada, Indonesia,
  Malaysia, US, Vietnam) before committing.
