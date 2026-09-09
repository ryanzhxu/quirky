/* Quirky dataset — Price Check (daily real-price guessing game).
   One item a day, picked via Quirky.daily.pickDaily (cycles the WHOLE pool
   before any repeat) — same class as wyr/telepathy/connections, so pool size
   IS days-to-repeat.

   Rules for authors:
   - `price` is a REAL reference number in US dollars, never invented. Every
     entry MUST carry `source` (who published it) and `asOf` (when — a date or
     a year/period like "2025 avg"). This is the same attribution discipline
     as wyr.js's est+source pair: a number with no source is a fabricated
     statistic, the worst bug this repo can ship (see CLAUDE.md).
   - Prices are U.S. reference prices, priced in USD, for every locale —
     deliberately NOT converted to local currency (an exchange rate is one
     more fact that goes stale). The copy should read as "guess the US
     price", the same international-reference framing rankle.js already uses
     for things like country area in km².
   - This is a snapshot, not a live quote. Real prices vary by place and
     time — say so in the game's own copy (pc.disclaimer) rather than
     implying today's exact price. A durable, well-documented reference point
     (a stamp, a subway fare, a federal minimum wage) ages far better than a
     volatile one — prefer those when picking new items.
   - Transcreated like wyr.js, not translated. zh-hk is spoken Cantonese
     口語，zh-tw is Taiwan Mandarin with zero Cantonese particles and zero HK
     vocabulary (軟件/網絡/視頻/屏幕，never 軟體/網路/影片/螢幕 -> use the TW
     forms); zh-cn is mainland casual Simplified. A brand name may
     legitimately localize (McDonald's Big Mac is 大麥克 in Taiwan, 巨無霸 in
     Hong Kong/mainland China) — that is real regional naming, not drift.
   - Full-width punctuation in all CJK text — ，。？！；never the ASCII forms.
   - NOT append-only. No pool index is encoded anywhere: the daily pick is by
     date, the guess log stores `id`. Entries may be inserted, reordered or
     removed. Only the `id` string is permanent — never reuse it for
     different content. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.pricecheck = [

    { id: "min-wage", emoji: "💵", price: 7.25, asOf: "2009", source: "U.S. Department of Labor",
      name: {
        en: "U.S. federal minimum wage (per hour)",
        "zh-tw": "美國聯邦最低時薪",
        "zh-hk": "美國聯邦最低時薪",
        "zh-cn": "美国联邦最低时薪" },
      detail: {
        en: "The lowest hourly wage a U.S. employer can legally pay — unchanged since 2009.",
        "zh-tw": "美國雇主依法能付的最低時薪，自 2009 年起從未調整過。",
        "zh-hk": "美國僱主依法可以畀嘅最低時薪，由 2009 年到而家都冇改過。",
        "zh-cn": "美国雇主依法能付的最低时薪，自 2009 年以来一直没变过。" } },

    { id: "costco-hotdog", emoji: "🌭", price: 1.50, asOf: "1985–present", source: "Costco",
      name: {
        en: "Costco food-court hot dog + soda combo",
        "zh-tw": "好市多美食街熱狗汽水套餐",
        "zh-hk": "Costco 美食廣場熱狗汽水套餐",
        "zh-cn": "开市客美食广场热狗可乐套餐" },
      detail: {
        en: "Same price since 1985 — famously never raised, even through inflation.",
        "zh-tw": "從 1985 年開賣到現在都是這個價，就算通膨也沒漲過。",
        "zh-hk": "由 1985 年賣到而家都係呢個價，就算通脹都冇加過。",
        "zh-cn": "从 1985 年卖到现在都是这个价，通胀也没让它涨过。" } },

    { id: "stamp", emoji: "✉️", price: 0.78, asOf: "Jul 2025", source: "USPS",
      name: {
        en: "USPS Forever stamp",
        "zh-tw": "美國郵政 Forever 郵票",
        "zh-hk": "美國郵政 Forever 郵票",
        "zh-cn": "美国邮政 Forever 邮票" },
      detail: {
        en: "Mails one standard letter anywhere in the U.S., no matter how prices rise later.",
        "zh-tw": "貼一張就能在美國境內寄一封標準信，就算之後漲價也照樣有效。",
        "zh-hk": "貼一張就可以喺美國寄一封標準信，就算之後加價都照用得。",
        "zh-cn": "贴一张就能在美国寄一封标准信，就算以后涨价了也照样能用。" } },

    { id: "subway", emoji: "🚇", price: 3.00, asOf: "Jan 2026", source: "MTA",
      name: {
        en: "NYC subway single ride",
        "zh-tw": "紐約地鐵單程票",
        "zh-hk": "紐約地鐵單程票",
        "zh-cn": "纽约地铁单程票" },
      detail: {
        en: "One tap of a card or phone gets you on the subway or a local bus.",
        "zh-tw": "刷一下卡或手機，就能搭一趟地鐵或市區公車。",
        "zh-hk": "拍一下卡或者手機，就可以搭一程地鐵或者市區巴士。",
        "zh-cn": "刷一下卡或手机，就能坐一趟地铁或市内公交。" } },

    { id: "netflix", emoji: "📺", price: 19.99, asOf: "Mar 2026", source: "Netflix",
      name: {
        en: "Netflix Standard plan (US, monthly)",
        "zh-tw": "Netflix 標準方案（美國，月付）",
        "zh-hk": "Netflix 標準方案（美國，月費）",
        "zh-cn": "Netflix 标准套餐（美国，月付）" },
      detail: {
        en: "No ads, two screens at once — Netflix's middle tier in the U.S.",
        "zh-tw": "沒有廣告、可兩台裝置同時看，是 Netflix 在美國的中間方案。",
        "zh-hk": "冇廣告、可以兩部裝置一齊睇，係 Netflix 喺美國嘅中間方案。",
        "zh-cn": "没有广告、可以两台设备同时看，是 Netflix 在美国的中间档位。" } },

    { id: "bigmac", emoji: "🍔", price: 5.69, asOf: "Jul 2024", source: "The Economist Big Mac Index",
      name: {
        en: "A Big Mac (U.S. average)",
        "zh-tw": "大麥克（美國平均價）",
        "zh-hk": "巨無霸（美國平均價）",
        "zh-cn": "巨无霸（美国平均价）" },
      detail: {
        en: "The burger behind The Economist's famous Big Mac Index.",
        "zh-tw": "就是《經濟學人》大麥克指數所用的那個漢堡。",
        "zh-hk": "就係《經濟學人》巨無霸指數用嗰個漢堡包。",
        "zh-cn": "就是《经济学人》巨无霸指数用的那个汉堡。" } },

    { id: "iphone", emoji: "📱", price: 799, asOf: "Sep 2024", source: "Apple",
      name: {
        en: "iPhone 16 base model (128GB)",
        "zh-tw": "iPhone 16 入門款（128GB）",
        "zh-hk": "iPhone 16 入門版（128GB）",
        "zh-cn": "iPhone 16 入门款（128GB）" },
      detail: {
        en: "Apple's cheapest new iPhone 16, before tax.",
        "zh-tw": "蘋果 iPhone 16 系列裡最便宜的一款，未含稅。",
        "zh-hk": "蘋果 iPhone 16 系列入面最平嗰部，未連稅。",
        "zh-cn": "苹果 iPhone 16 系列里最便宜的一款，未含税。" } },

    { id: "gas", emoji: "⛽", price: 3.15, asOf: "2025 avg", source: "AAA",
      name: {
        en: "A gallon of regular gasoline (U.S. average)",
        "zh-tw": "一加侖普通汽油（美國平均價）",
        "zh-hk": "一加侖普通汽油（美國平均價）",
        "zh-cn": "一加仑普通汽油（美国平均价）" },
      detail: {
        en: "AAA's national average pump price for regular unleaded.",
        "zh-tw": "AAA 統計的美國普通無鉛汽油全國平均油價。",
        "zh-hk": "AAA 統計嘅美國普通無鉛汽油全國平均油價。",
        "zh-cn": "AAA 统计的美国普通无铅汽油全国平均油价。" } },

    { id: "eggs", emoji: "🥚", price: 4.71, asOf: "2025 avg", source: "U.S. Bureau of Labor Statistics",
      name: {
        en: "A dozen large eggs (U.S. average)",
        "zh-tw": "一打大顆雞蛋（美國平均價）",
        "zh-hk": "一打大隻雞蛋（美國平均價）",
        "zh-cn": "一打大号鸡蛋（美国平均价）" },
      detail: {
        en: "Grade A large eggs, U.S. city average — a price that swung hard in recent years.",
        "zh-tw": "A 級大顆雞蛋，美國城市平均價，這幾年價格波動很大。",
        "zh-hk": "A 級大隻雞蛋，美國城市平均價，呢幾年價錢波動好大。",
        "zh-cn": "A 级大号鸡蛋，美国城市平均价，这几年价格波动很大。" } },

    { id: "milk", emoji: "🥛", price: 4.42, asOf: "2025 avg", source: "USDA",
      name: {
        en: "A gallon of whole milk (U.S. average)",
        "zh-tw": "一加侖全脂牛奶（美國平均價）",
        "zh-hk": "一加侖全脂牛奶（美國平均價）",
        "zh-cn": "一加仑全脂牛奶（美国平均价）" },
      detail: {
        en: "Retail price across major U.S. metro markets — a record high.",
        "zh-tw": "美國各大都會零售價，創下歷史新高。",
        "zh-hk": "美國各大都會嘅零售價，破咗歷史新高。",
        "zh-cn": "美国各大都会区的零售价，创下历史新高。" } },

    { id: "ps5", emoji: "🎮", price: 549.99, asOf: "Aug 2025", source: "Sony",
      name: {
        en: "PlayStation 5 (disc console)",
        "zh-tw": "PlayStation 5（光碟版主機）",
        "zh-hk": "PlayStation 5（光碟版主機）",
        "zh-cn": "PlayStation 5（光驱版主机）" },
      detail: {
        en: "Sony's disc-drive PS5, after its 2025 U.S. price increase.",
        "zh-tw": "Sony 有光碟機版的 PS5，2025 年在美國調漲後的價格。",
        "zh-hk": "Sony 有光碟機版嘅 PS5，2025 年喺美國加咗價之後嘅價錢。",
        "zh-cn": "索尼带光驱的 PS5，2025 年在美国涨价之后的价格。" } },

    { id: "latte", emoji: "☕", price: 4.25, asOf: "2025", source: "Starbucks",
      name: {
        en: "A Starbucks Tall latte (U.S. average)",
        "zh-tw": "星巴克 Tall 拿鐵（美國平均價）",
        "zh-hk": "星巴克 Tall 拿鐵（美國平均價）",
        "zh-cn": "星巴克 Tall 拿铁（美国平均价）" },
      detail: {
        en: "The smallest hot latte size on a U.S. Starbucks menu.",
        "zh-tw": "美國星巴克菜單上最小杯的熱拿鐵。",
        "zh-hk": "美國星巴克餐牌上最細杯嘅熱拿鐵。",
        "zh-cn": "美国星巴克菜单上最小杯的热拿铁。" } },

    { id: "nationalpark", emoji: "🏞️", price: 30, asOf: "2025 avg", source: "National Park Service",
      name: {
        en: "A U.S. national park entrance fee (per vehicle)",
        "zh-tw": "美國國家公園車輛入園費",
        "zh-hk": "美國國家公園車輛入場費",
        "zh-cn": "美国国家公园车辆门票" },
      detail: {
        en: "A 7-day vehicle pass at a fee-charging park, averaged across the system.",
        "zh-tw": "收費國家公園的七天車輛通行證，全系統平均價格。",
        "zh-hk": "收費國家公園嘅七日車輛通行證，全系統平均價錢。",
        "zh-cn": "收费国家公园的七天车辆通行证，全系统平均价格。" } }

  ];
})();
