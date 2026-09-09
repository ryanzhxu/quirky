/* Quirky dataset — Tier List (daily personal-vs-real ranking game).
   One category a day, picked via Quirky.daily.pickDaily (cycles the WHOLE
   pool before any repeat) — same class as wyr/pricecheck/compatibility, so
   pool size IS days-to-repeat.

   What this is NOT: GAME_IDEAS.md #20 originally asked for an "aggregate
   community ranking… built from anonymous submission counts" — a live crowd
   number. AUTOPILOT.md's standing rule for this whole cluster (Tier List /
   Streakline / Runway) forbids both a new backend (functions/track.js's KV
   write budget is already at its ceiling) and any fabricated live number.
   Runway solved this for its own idea by swapping the "crowd split" for a
   real, cited budgeting guideline. This file does the same swap: every
   `items` array below is a REAL, independently verifiable published ranking
   (a film-industry poll, a music-critics poll, an official kennel-club
   registration count, or a physical-measurement leaderboard) — never a
   Quirky-fabricated number, never a live vote. `source` + `asOf` on every
   category is mandatory, the same attribution discipline as wyr.js's
   est+source pair: a ranking with no citation is a fabricated statistic,
   the worst bug this repo can ship (see CLAUDE.md).

   Why this doesn't duplicate Rankle: Rankle asks "which of these two has the
   bigger raw stat" (population, area — one pairwise comparison at a time).
   Tier List asks the player to place ALL 7 items of a category into their
   OWN full order in one sitting, then reveals how many landed in the exact
   real position — a different interaction (whole-set ranking vs. pairwise
   higher/lower) even where a category's ground truth also happens to be an
   objective count (dog breeds, buildings). Two of the four categories here
   (AFI films, Rolling Stone songs) are genuine published POLLS of critics/
   industry voters, not raw physical stats at all — closer to Tier List's
   original "community consensus" spirit than anything Rankle could ever
   host.

   Item names are intentionally left as their real, internationally-known
   proper noun (mostly English) and NOT transcreated per locale — the same
   scope decision apps/firstline.js made for its quotes and apps/almanac.js
   made for its lesser-known names: verifying a regionally-specific Chinese
   release title for old films (these differ hugely by region — e.g. the
   Shawshank Redemption is three unrelated titles in TW/HK/CN — is a real
   translation-fidelity risk, not a translation task) is out of reach for
   this pass to do safely for every item. Only the category label/detail
   copy (genuine chrome, not factual content) is transcreated per locale.
   Every fact below (title, year, artist, breed, height, rank order) was
   verified via web search against the named source immediately before this
   file was written, never quoted from memory alone.

   Transcreated like wyr.js/pricecheck.js, not translated. zh-hk is spoken
   Cantonese 口語，zh-tw is Taiwan Mandarin with zero Cantonese particles and
   zero HK vocabulary (軟件/網絡/視頻/屏幕，never 軟體/網路/影片/螢幕 -> use
   the TW forms); zh-cn is mainland casual Simplified.
   Full-width punctuation in all CJK text — ，。？！；never the ASCII forms.

   NOT append-only. No pool index is encoded anywhere: the daily pick is by
   date, the guess log stores `id`. Categories may be inserted, reordered or
   removed. Only the `id` string is permanent — never reuse it for different
   content. Every zh string in this file needs a native human read before it
   is prod-trusted, zh-tw most of all (register, not just purity — see
   CLAUDE.md). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.tierlist = [

    { id: "afi-top-films",
      source: "American Film Institute — \"AFI's 100 Years...100 Movies\" (10th Anniversary Edition, 2007), a poll of over 1,500 film artists, critics and historians",
      asOf: "2007",
      label: {
        en: "Greatest American films",
        "zh-tw": "最偉大的美國電影",
        "zh-hk": "最偉大嘅美國電影",
        "zh-cn": "最伟大的美国电影" },
      detail: {
        en: "Ranked by AFI's 2007 poll of over 1,500 film artists, critics and historians.",
        "zh-tw": "美國電影學會 2007 年邀請超過 1500 位電影工作者、影評人和歷史學者投票排出的名單。",
        "zh-hk": "美國電影學會喺 2007 年請咗 1500 幾位電影人、影評人同歷史學者投票排出嘅名單。",
        "zh-cn": "美国电影学会 2007 年邀请超过 1500 位电影工作者、影评人和历史学者投票排出的名单。" },
      items: [
        { name: "Citizen Kane", meta: "1941" },
        { name: "The Godfather", meta: "1972" },
        { name: "Casablanca", meta: "1942" },
        { name: "Raging Bull", meta: "1980" },
        { name: "Singin' in the Rain", meta: "1952" },
        { name: "Gone with the Wind", meta: "1939" },
        { name: "Lawrence of Arabia", meta: "1962" }
      ] },

    { id: "rollingstone-top-songs",
      source: "Rolling Stone — \"The 500 Greatest Songs of All Time\" (2021 revised edition), a poll of over 250 artists, musicians, producers and critics",
      asOf: "2021",
      label: {
        en: "Greatest songs of all time",
        "zh-tw": "史上最偉大的歌曲",
        "zh-hk": "史上最偉大嘅歌",
        "zh-cn": "史上最伟大的歌曲" },
      detail: {
        en: "Ranked by Rolling Stone's 2021 poll of over 250 artists, musicians, producers and critics.",
        "zh-tw": "《滾石》雜誌 2021 年邀請超過 250 位音樂人、製作人和樂評人投票排出的名單。",
        "zh-hk": "《滾石》雜誌喺 2021 年請咗 250 幾位音樂人、監製同樂評人投票排出嘅名單。",
        "zh-cn": "《滚石》杂志 2021 年邀请超过 250 位音乐人、制作人和乐评人投票排出的名单。" },
      items: [
        { name: "“Respect”", meta: "Aretha Franklin, 1967" },
        { name: "“Fight the Power”", meta: "Public Enemy, 1989" },
        { name: "“A Change Is Gonna Come”", meta: "Sam Cooke, 1964" },
        { name: "“Like a Rolling Stone”", meta: "Bob Dylan, 1965" },
        { name: "“Smells Like Teen Spirit”", meta: "Nirvana, 1991" },
        { name: "“What's Going On”", meta: "Marvin Gaye, 1971" },
        { name: "“Strawberry Fields Forever”", meta: "The Beatles, 1967" }
      ] },

    { id: "akc-popular-breeds",
      source: "American Kennel Club — official U.S. registration counts, \"Most Popular Dog Breeds of 2023\"",
      asOf: "2023",
      label: {
        en: "America's most-registered dog breeds",
        "zh-tw": "美國登記數最多的犬種",
        "zh-hk": "美國登記數最多嘅狗品種",
        "zh-cn": "美国登记数最多的犬种" },
      detail: {
        en: "Ranked by the American Kennel Club's official 2023 U.S. registration counts.",
        "zh-tw": "根據美國犬業俱樂部（AKC）2023 年官方登記數量排出的名單。",
        "zh-hk": "根據美國養犬會（AKC）2023 年官方登記數量排出嘅名單。",
        "zh-cn": "根据美国养犬俱乐部（AKC）2023 年官方登记数量排出的名单。" },
      items: [
        { name: "French Bulldog", meta: "" },
        { name: "Labrador Retriever", meta: "" },
        { name: "Golden Retriever", meta: "" },
        { name: "German Shepherd Dog", meta: "" },
        { name: "Poodle", meta: "" },
        { name: "Dachshund", meta: "" },
        { name: "Bulldog", meta: "" }
      ] },

    { id: "tallest-buildings",
      source: "Council on Tall Buildings and Urban Habitat (CTBUH) — official completed-building height rankings",
      asOf: "2026",
      label: {
        en: "World's tallest buildings",
        "zh-tw": "世界最高建築",
        "zh-hk": "世界最高建築",
        "zh-cn": "世界最高建筑" },
      detail: {
        en: "Ranked by official height, per the Council on Tall Buildings and Urban Habitat.",
        "zh-tw": "根據高層建築與都市人居學會（CTBUH）公布的官方高度排出的名單。",
        "zh-hk": "根據高層建築與都市人居學會（CTBUH）公布嘅官方高度排出嘅名單。",
        "zh-cn": "根据高层建筑与都市人居学会（CTBUH）公布的官方高度排出的名单。" },
      items: [
        { name: "Burj Khalifa", meta: "828 m, Dubai" },
        { name: "Merdeka 118", meta: "678.9 m, Kuala Lumpur" },
        { name: "Shanghai Tower", meta: "632 m, Shanghai" },
        { name: "Mecca Royal Clock Tower", meta: "601 m, Mecca" },
        { name: "Ping An Finance Centre", meta: "599.1 m, Shenzhen" },
        { name: "Lotte World Tower", meta: "554.5 m, Seoul" },
        { name: "One World Trade Center", meta: "541.3 m, New York" }
      ] }

  ];
})();
