/* Quirky dataset — Bracket themed item sets (GAME_IDEAS.md #30).

   GAME_IDEAS.md's own spec asks for the result to compare against "the
   aggregate crowd vote" — a live tally across all players. AUTOPILOT.md's
   standing rule forbids exactly that (no new backend, functions/track.js's
   KV write budget is already at its documented ceiling, and a fabricated
   number is worse than no number). Unlike the Tier List/Streakline/Runway
   cluster, Bracket does not need a one-time "cite something real instead"
   fix for this: its actual mechanic (vote through your OWN bracket to your
   OWN champion) never required crowd data in the first place — the "big
   shareable moment" is your personal result, not a comparison to anyone
   else's. So this file carries no crowd numbers, no est/source pair, and no
   claim about what other players picked. Every item is a generic, widely
   recognized food category — not a real-world statistic — so there is
   nothing here that can be factually wrong, unlike a sourced ranking or a
   real price.

   Items are deliberately generic food CATEGORIES (Pizza, Ramen, Tacos...),
   never specific branded/titled works — this sidesteps the exact
   translation-fidelity risk data/tierlist.js and data/firstline.js both
   flagged in their own headers (a movie or song's official regional release
   title varies by market and is easy to get subtly wrong; "pizza" does not).
   Every locale entry is a real, natural word for that food in that region,
   transcreated, not machine-translated — including genuine vocabulary splits
   where they exist (zh-hk 雪糕/朱古力/曲奇/冬甩/批 vs zh-tw's 冰淇淋/巧克力/
   餅乾/甜甜圈/派 vs zh-tw's 起司 vs zh-hk/zh-cn's 芝士 for "cheese").

   Bracket size (scope decision, documented since it deviates from the doc's
   literal "~2 weeks" framing): 8 items per theme -> 3 rounds (Quarterfinals,
   Semifinals, Final), gated to one calendar day per round by app.js's
   roundUnlockKey mechanism, so a bracket resolves over a minimum of 3 real
   days. "~2 weeks" in the doc was illustrative of "spans multiple visits,"
   not a hard requirement — forcing an artificial multi-day hold on an
   8-item bracket beyond what its own round count naturally takes would be
   padding, not real pacing. Two themes ship so there is somewhere to go
   after finishing one (matching Wrapped's "occasional, not daily, but
   repeatable" cadence) without inflating a single pass's content budget.

   APPEND-ONLY for themes (same discipline as telepathy.js/compatibility.js):
   never reorder or remove a theme once shipped, since app.js stores a
   theme's id (not its array index) in state, so this only matters for not
   breaking a saved in-progress bracket — safe to append new themes freely. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.bracket = {
    themes: [
      {
        id: "comfort",
        emoji: "🍽️",
        label: { en: "Comfort Food Showdown", "zh-tw": "療癒美食對決", "zh-hk": "邊款治癒美食至勁", "zh-cn": "治愈美食对决" },
        items: [
          { id: "pizza", emoji: "🍕", label: { en: "Pizza", "zh-tw": "披薩", "zh-hk": "薄餅", "zh-cn": "披萨" } },
          { id: "ramen", emoji: "🍜", label: { en: "Ramen", "zh-tw": "拉麵", "zh-hk": "拉麵", "zh-cn": "拉面" } },
          { id: "mac-cheese", emoji: "🧀", label: { en: "Mac & Cheese", "zh-tw": "起司通心粉", "zh-hk": "芝士通粉", "zh-cn": "芝士通心粉" } },
          { id: "fried-chicken", emoji: "🍗", label: { en: "Fried Chicken", "zh-tw": "炸雞", "zh-hk": "炸雞", "zh-cn": "炸鸡" } },
          { id: "tacos", emoji: "🌮", label: { en: "Tacos", "zh-tw": "塔可餅", "zh-hk": "墨西哥卷餅", "zh-cn": "墨西哥卷饼" } },
          { id: "dumplings", emoji: "🥟", label: { en: "Dumplings", "zh-tw": "水餃", "zh-hk": "餃子", "zh-cn": "饺子" } },
          { id: "burger", emoji: "🍔", label: { en: "Burger", "zh-tw": "漢堡", "zh-hk": "漢堡包", "zh-cn": "汉堡" } },
          { id: "curry", emoji: "🍛", label: { en: "Curry", "zh-tw": "咖哩", "zh-hk": "咖喱", "zh-cn": "咖喱" } }
        ]
      },
      {
        id: "dessert",
        emoji: "🍬",
        label: { en: "Dessert Showdown", "zh-tw": "甜點對決", "zh-hk": "邊款甜品至正", "zh-cn": "甜品对决" },
        items: [
          { id: "chocolate-cake", emoji: "🍰", label: { en: "Chocolate Cake", "zh-tw": "巧克力蛋糕", "zh-hk": "朱古力蛋糕", "zh-cn": "巧克力蛋糕" } },
          { id: "ice-cream", emoji: "🍦", label: { en: "Ice Cream", "zh-tw": "冰淇淋", "zh-hk": "雪糕", "zh-cn": "冰淇淋" } },
          { id: "cheesecake", emoji: "🧁", label: { en: "Cheesecake", "zh-tw": "起司蛋糕", "zh-hk": "芝士蛋糕", "zh-cn": "芝士蛋糕" } },
          { id: "cookies", emoji: "🍪", label: { en: "Cookies", "zh-tw": "餅乾", "zh-hk": "曲奇", "zh-cn": "曲奇" } },
          { id: "donuts", emoji: "🍩", label: { en: "Donuts", "zh-tw": "甜甜圈", "zh-hk": "冬甩", "zh-cn": "甜甜圈" } },
          { id: "brownies", emoji: "🍫", label: { en: "Brownies", "zh-tw": "布朗尼", "zh-hk": "布朗尼", "zh-cn": "布朗尼" } },
          { id: "apple-pie", emoji: "🥧", label: { en: "Apple Pie", "zh-tw": "蘋果派", "zh-hk": "蘋果批", "zh-cn": "苹果派" } },
          { id: "tiramisu", emoji: "☕", label: { en: "Tiramisu", "zh-tw": "提拉米蘇", "zh-hk": "提拉米蘇", "zh-cn": "提拉米苏" } }
        ]
      }
    ]
  };
})();
