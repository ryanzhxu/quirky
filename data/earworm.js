/* Quirky dataset — Earworm (daily melody-guessing game).
   One melody a day, picked via Quirky.daily.pickDaily (cycles the WHOLE pool
   before any repeat) — same class as wyr/pricecheck/trivia's category pick.

   GAME_IDEAS.md #1 flags audio as "the one app type that can't be pure-
   generated data" and prescribes the workaround this file follows: every
   melody is a short, simplified transcription of a famous PUBLIC-DOMAIN tune
   (a classical excerpt or a traditional folk/nursery melody), played back as
   plain synthesized oscillator tones (see apps/earworm/app.js's tone()) —
   never a licensed recording or clip. Zero licensing risk, zero asset
   pipeline, same as apps/sequence's synthesized-tone pattern.

   `notes`: an array of { n: "<NoteName><Octave>", d: <relative duration> }.
   Note names are universal (A–G, optional "#"), so this one array plays
   identically in every locale — only `title`/`composer` need translating.
   These are deliberately SHORT, well-known opening fragments (5–17 notes),
   not full transcriptions — accuracy risk stays low by only encoding the
   single most famous, most-taught phrase of each piece (the exact bars
   quoted in virtually every "name that tune" reference for it), not an
   attempt at a complete arrangement.

   Rules for authors (same "never invent a fact" discipline as CLAUDE.md,
   applied to musical content instead of trivia): only add a piece whose
   opening phrase is uncontroversial and extremely well documented (a
   conservatory-101 melody or a nursery rhyme taught the same way
   worldwide) — never a personal ear-transcription of something obscure.

   `title` is TRANSCREATED, not translated — see the frere-jacques entry:
   the tune is known in Chinese-speaking regions through a completely
   different song ("兩隻老虎" / Two Tigers, same melody, unrelated lyrics
   about two tigers), so the honest Chinese title is that song's name, not a
   literal translation of "Frère Jacques" (which would be unrecognizable).
   `composer` reads "Traditional (…)" for folk tunes with no single author.
   Full-width CJK punctuation throughout, never the ASCII forms. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  var TRAD_TW = "傳統民謠", TRAD_CN = "传统民谣";

  Quirky.data.earworm = [

    { id: "ode-to-joy", genre: "classical",
      title: { en: "Ode to Joy", "zh-tw": "歡樂頌", "zh-hk": "歡樂頌", "zh-cn": "欢乐颂" },
      composer: { en: "Ludwig van Beethoven", "zh-tw": "貝多芬", "zh-hk": "貝多芬", "zh-cn": "贝多芬" },
      notes: [
        { n: "E4", d: 1 }, { n: "E4", d: 1 }, { n: "F4", d: 1 }, { n: "G4", d: 1 },
        { n: "G4", d: 1 }, { n: "F4", d: 1 }, { n: "E4", d: 1 }, { n: "D4", d: 1 },
        { n: "C4", d: 1 }, { n: "C4", d: 1 }, { n: "D4", d: 1 }, { n: "E4", d: 1 },
        { n: "E4", d: 1.5 }, { n: "D4", d: 0.5 }, { n: "D4", d: 2 }
      ] },

    { id: "fur-elise", genre: "classical",
      title: { en: "Für Elise", "zh-tw": "給愛麗絲", "zh-hk": "給愛麗絲", "zh-cn": "给爱丽丝" },
      composer: { en: "Ludwig van Beethoven", "zh-tw": "貝多芬", "zh-hk": "貝多芬", "zh-cn": "贝多芬" },
      notes: [
        { n: "E5", d: 0.5 }, { n: "D#5", d: 0.5 }, { n: "E5", d: 0.5 }, { n: "D#5", d: 0.5 },
        { n: "E5", d: 0.5 }, { n: "B4", d: 0.5 }, { n: "D5", d: 0.5 }, { n: "C5", d: 0.5 },
        { n: "A4", d: 1.5 }
      ] },

    { id: "canon-in-d", genre: "classical",
      title: { en: "Canon in D", "zh-tw": "帕海貝爾的卡農", "zh-hk": "帕海貝爾的卡農", "zh-cn": "帕赫贝尔的卡农" },
      composer: { en: "Johann Pachelbel", "zh-tw": "帕海貝爾", "zh-hk": "帕海貝爾", "zh-cn": "帕赫贝尔" },
      notes: [
        { n: "D3", d: 1 }, { n: "A3", d: 1 }, { n: "B3", d: 1 }, { n: "F#3", d: 1 },
        { n: "G3", d: 1 }, { n: "D3", d: 1 }, { n: "G3", d: 1 }, { n: "A3", d: 1 }
      ] },

    { id: "twinkle", genre: "folk",
      title: { en: "Twinkle Twinkle Little Star", "zh-tw": "一閃一閃亮晶晶", "zh-hk": "一閃一閃亮晶晶", "zh-cn": "一闪一闪亮晶晶" },
      composer: {
        en: "Traditional (French folk melody)",
        "zh-tw": TRAD_TW + "（法國童謠旋律）", "zh-hk": TRAD_TW + "（法國童謠旋律）", "zh-cn": TRAD_CN + "（法国童谣旋律）" },
      notes: [
        { n: "C4", d: 1 }, { n: "C4", d: 1 }, { n: "G4", d: 1 }, { n: "G4", d: 1 },
        { n: "A4", d: 1 }, { n: "A4", d: 1 }, { n: "G4", d: 2 },
        { n: "F4", d: 1 }, { n: "F4", d: 1 }, { n: "E4", d: 1 }, { n: "E4", d: 1 },
        { n: "D4", d: 1 }, { n: "D4", d: 1 }, { n: "C4", d: 2 }
      ] },

    { id: "frere-jacques", genre: "folk",
      title: { en: "Frère Jacques", "zh-tw": "兩隻老虎", "zh-hk": "兩隻老虎", "zh-cn": "两只老虎" },
      composer: {
        en: "Traditional (French folk round)",
        "zh-tw": TRAD_TW + "（法國輪唱曲）", "zh-hk": TRAD_TW + "（法國輪唱曲）", "zh-cn": TRAD_CN + "（法国轮唱曲）" },
      notes: [
        { n: "C4", d: 1 }, { n: "D4", d: 1 }, { n: "E4", d: 1 }, { n: "C4", d: 1 },
        { n: "C4", d: 1 }, { n: "D4", d: 1 }, { n: "E4", d: 1 }, { n: "C4", d: 1 }
      ] },

    { id: "jingle-bells", genre: "holiday",
      title: { en: "Jingle Bells", "zh-tw": "鈴兒響叮噹", "zh-hk": "鈴兒響叮噹", "zh-cn": "铃儿响叮当" },
      composer: { en: "James Lord Pierpont", "zh-tw": "詹姆斯・皮爾龐特", "zh-hk": "詹姆斯・皮爾龐特", "zh-cn": "詹姆斯・皮尔庞特" },
      notes: [
        { n: "E4", d: 1 }, { n: "E4", d: 1 }, { n: "E4", d: 2 },
        { n: "E4", d: 1 }, { n: "E4", d: 1 }, { n: "E4", d: 2 },
        { n: "E4", d: 1 }, { n: "G4", d: 1 }, { n: "C4", d: 1 }, { n: "D4", d: 1 }, { n: "E4", d: 2 }
      ] },

    { id: "mary-lamb", genre: "folk",
      title: { en: "Mary Had a Little Lamb", "zh-tw": "瑪莉有隻小綿羊", "zh-hk": "瑪莉有隻小綿羊", "zh-cn": "玛丽有只小羊羔" },
      composer: {
        en: "Traditional (American nursery rhyme)",
        "zh-tw": TRAD_TW + "（美國童謠）", "zh-hk": TRAD_TW + "（美國童謠）", "zh-cn": TRAD_CN + "（美国童谣）" },
      notes: [
        { n: "E4", d: 1 }, { n: "D4", d: 1 }, { n: "C4", d: 1 }, { n: "D4", d: 1 },
        { n: "E4", d: 1 }, { n: "E4", d: 1 }, { n: "E4", d: 2 },
        { n: "D4", d: 1 }, { n: "D4", d: 1 }, { n: "D4", d: 2 },
        { n: "E4", d: 1 }, { n: "G4", d: 1 }, { n: "G4", d: 2 }
      ] },

    { id: "hot-cross-buns", genre: "folk",
      title: { en: "Hot Cross Buns", "zh-tw": "熱十字包", "zh-hk": "熱十字包", "zh-cn": "热十字包" },
      composer: {
        en: "Traditional (English nursery rhyme)",
        "zh-tw": TRAD_TW + "（英國童謠）", "zh-hk": TRAD_TW + "（英國童謠）", "zh-cn": TRAD_CN + "（英国童谣）" },
      notes: [
        { n: "E4", d: 1 }, { n: "D4", d: 1 }, { n: "C4", d: 2 },
        { n: "E4", d: 1 }, { n: "D4", d: 1 }, { n: "C4", d: 2 },
        { n: "C4", d: 0.5 }, { n: "C4", d: 0.5 }, { n: "C4", d: 0.5 }, { n: "C4", d: 0.5 },
        { n: "D4", d: 0.5 }, { n: "D4", d: 0.5 }, { n: "D4", d: 0.5 }, { n: "D4", d: 0.5 },
        { n: "E4", d: 1 }, { n: "D4", d: 1 }, { n: "C4", d: 2 }
      ] },

    { id: "london-bridge", genre: "folk",
      title: { en: "London Bridge Is Falling Down", "zh-tw": "倫敦鐵橋垮下來", "zh-hk": "倫敦鐵橋垮下來", "zh-cn": "伦敦铁桥垮下来" },
      composer: {
        en: "Traditional (English nursery rhyme)",
        "zh-tw": TRAD_TW + "（英國童謠）", "zh-hk": TRAD_TW + "（英國童謠）", "zh-cn": TRAD_CN + "（英国童谣）" },
      notes: [
        { n: "G4", d: 1 }, { n: "A4", d: 1 }, { n: "G4", d: 1 }, { n: "F4", d: 1 },
        { n: "E4", d: 1 }, { n: "F4", d: 1 }, { n: "G4", d: 2 }
      ] },

    { id: "row-boat", genre: "folk",
      title: { en: "Row, Row, Row Your Boat", "zh-tw": "划船歌", "zh-hk": "划船歌", "zh-cn": "划船歌" },
      composer: {
        en: "Traditional (American folk round)",
        "zh-tw": TRAD_TW + "（美國輪唱曲）", "zh-hk": TRAD_TW + "（美國輪唱曲）", "zh-cn": TRAD_CN + "（美国轮唱曲）" },
      notes: [
        { n: "C4", d: 1 }, { n: "C4", d: 1 }, { n: "C4", d: 1.5 }, { n: "D4", d: 0.5 }, { n: "E4", d: 2 }
      ] }
  ];
})();
