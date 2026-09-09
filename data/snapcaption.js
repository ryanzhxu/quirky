/* Snap Caption — dataset of witty daily meme captions for a photo-overlay
   toy (GAME_IDEAS.md #15). Every entry is original comedic copy, never a
   real-world claim, so unlike most datasets in this repo it carries zero
   factual-accuracy risk — the same content class as data/takes.js's
   opinion prompts. `top`/`bottom` are the classic two-line meme layout
   (setup / punchline), transcreated per locale rather than translated:
   zh-tw reaches for Taiwan Mandarin internet slang (e.g. "梗圖" for "meme
   image"), zh-hk for genuine Cantonese 口語，zh-cn for mainland casual
   slang (e.g. "表情包", the actual mainland term for the same concept) —
   each region's own real vocabulary, not a shared or machine-converted
   string. One caption is picked per day via Quirky.daily.pickDaily,
   cycling the whole pool before repeating, the same mechanism
   data/wyr.js uses for its single daily dilemma. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  window.Quirky.data = window.Quirky.data || {};

  Quirky.data.snapcaption = [
    {
      id: "main-character",
      top: { en: "Main character", "zh-tw": "主角光環", "zh-hk": "主角光環", "zh-cn": "主角光环" },
      bottom: { en: "energy. No notes.", "zh-tw": "全開，無需多言。", "zh-hk": "開到盡，唔使多講。", "zh-cn": "拉满，不需要多说。" }
    },
    {
      id: "plot-twist",
      top: { en: "Plot twist:", "zh-tw": "劇情神展開：", "zh-hk": "劇情大反轉：", "zh-cn": "剧情反转：" },
      bottom: { en: "I peaked right here.", "zh-tw": "巔峰就是這一秒。", "zh-hk": "呢一秒已經係我嘅巔峰。", "zh-cn": "巅峰就是这一秒。" }
    },
    {
      id: "villain-arc",
      top: { en: "Villain arc", "zh-tw": "反派覺醒", "zh-hk": "反派覺醒", "zh-cn": "反派觉醒" },
      bottom: { en: "loading…", "zh-tw": "讀取中…", "zh-hk": "讀取緊…", "zh-cn": "加载中…" }
    },
    {
      id: "character-development",
      top: { en: "Warning:", "zh-tw": "警告：", "zh-hk": "溫馨提示：", "zh-cn": "提示：" },
      bottom: { en: "character development ahead.", "zh-tw": "角色成長進行中。", "zh-hk": "性格成長緊，唔好意外。", "zh-cn": "人设成长进行中。" }
    },
    {
      id: "glow-up",
      top: { en: "The glow-up", "zh-tw": "逆襲蛻變", "zh-hk": "大爆發", "zh-cn": "逆袭现场" },
      bottom: { en: "nobody saw coming.", "zh-tw": "沒有人看得懂發生什麼事。", "zh-hk": "冇人估到會咁樣。", "zh-cn": "没人猜到会这样。" }
    },
    {
      id: "ten-out-of-ten",
      top: { en: "10 out of 10", "zh-tw": "滿分10分", "zh-hk": "十分滿分", "zh-cn": "十分满分" },
      bottom: { en: "no notes, no regrets.", "zh-tw": "這氣場，直接推薦。", "zh-hk": "呢種氣場，梗係要推薦。", "zh-cn": "这个气场，必须推荐。" }
    },
    {
      id: "pretending",
      top: { en: "Me, pretending", "zh-tw": "本人正在假裝", "zh-hk": "扮緊", "zh-cn": "本人正在假装" },
      bottom: { en: "I have it together.", "zh-tw": "人生很有規劃的樣子。", "zh-hk": "人生好有計劃咁款。", "zh-cn": "人生很有规划的样子。" }
    },
    {
      id: "plot-armor",
      top: { en: "Plot armor", "zh-tw": "劇本保護", "zh-hk": "劇本加持", "zh-cn": "剧本护体" },
      bottom: { en: "fully activated.", "zh-tw": "全力啟動中。", "zh-hk": "全開緊。", "zh-cn": "全力开启中。" }
    },
    {
      id: "new-personality",
      top: { en: "New personality", "zh-tw": "新人設", "zh-hk": "新人設", "zh-cn": "新人设" },
      bottom: { en: "just dropped.", "zh-tw": "已經上線。", "zh-hk": "啱啱上線。", "zh-cn": "已经上线。" }
    },
    {
      id: "side-quest",
      top: { en: "Side quest", "zh-tw": "原本是支線任務", "zh-hk": "本來係支線任務", "zh-cn": "本来是支线任务" },
      bottom: { en: "became the main story.", "zh-tw": "結果變成主線劇情。", "zh-hk": "點知變咗做主線劇情。", "zh-cn": "结果变成了主线剧情。" }
    }
  ];
})();
