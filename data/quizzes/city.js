/* Quirky quiz data — "Which city are you?"
   Localized content follows the { en, "zh-hk", "zh-cn" } pattern documented
   in data/quizzes/aesthetic.js. Non-text fields stay plain. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};
  Quirky.data.quizzes = Quirky.data.quizzes || [];

  Quirky.data.quizzes.push({
    id: "city",
    title: { en: "Which city are you?", "zh-hk": "你係邊個城市?", "zh-cn": "你是哪座城市?" },
    subtitle: { en: "Every soul has a skyline. Find yours.", "zh-hk": "每個靈魂都有自己嘅天際線,搵吓你嗰條。", "zh-cn": "每个灵魂都有自己的天际线,找找你的那条。" },
    emoji: "🌆",
    accent: "#7dd3fc",
    results: [
      {
        id: "tokyo", emoji: "🗼",
        name: { en: "Tokyo", "zh-hk": "東京", "zh-cn": "东京" },
        tagline: { en: "Organized chaos, executed perfectly.", "zh-hk": "亂中有序,而且執行得完美。", "zh-cn": "乱中有序,而且执行得完美。" },
        description: {
          en: "You run on quiet precision with a secret weird streak. Everything in your life has a place — and one drawer of glorious nonsense. People think you're reserved until they see your playlist, your hobbies, or your 2am convenience-store snack ritual. Efficiency is your love language; wonder is your fuel.",
          "zh-hk": "你行事安靜又精準,但暗藏一條怪癖底線。你生活上樣樣嘢都有自己位置——另外仲有一個裝住快樂廢物嘅抽屜。人人以為你好內斂,直至見到你個歌單、你啲嗜好、同你凌晨兩點去便利店買零食嘅儀式。效率係你嘅愛的語言,好奇心先係你嘅燃料。",
          "zh-cn": "你做事安静又精准,但暗藏一条怪癖底线。你生活里样样东西都有自己的位置——另外还有一个装满快乐废物的抽屉。人人以为你很高冷,直到看见你的歌单、你的爱好、和你凌晨两点去便利店买零食的仪式。效率是你的爱之语言,好奇心才是你的燃料。"
        },
        palette: ["#e11d48", "#f4f4f5", "#18181b", "#38bdf8"],
        vibe: {
          en: ["neon nights", "vending machines", "quiet trains", "hidden bars", "perfect bowls"],
          "zh-hk": ["霓虹夜晚", "自動販賣機", "安靜列車", "隱世小酒吧", "完美一碗麵"],
          "zh-cn": ["霓虹夜晚", "自动贩卖机", "安静列车", "隐藏小酒吧", "完美一碗面"]
        },
        stats: [
          { label: { en: "Precision", "zh-hk": "精準度", "zh-cn": "精准度" }, value: 96 },
          { label: { en: "Hidden weirdness", "zh-hk": "隱藏怪癖", "zh-cn": "隐藏怪癖" }, value: 88 },
          { label: { en: "Volume", "zh-hk": "音量", "zh-cn": "音量" }, value: 30 }
        ]
      },
      {
        id: "paris", emoji: "🥐",
        name: { en: "Paris", "zh-hk": "巴黎", "zh-cn": "巴黎" },
        tagline: { en: "Romance is a daily practice, not an event.", "zh-hk": "浪漫係日常練習,唔係大時大節先做。", "zh-cn": "浪漫是每天的练习,不是节日限定。" },
        description: {
          en: "You believe beauty is a basic need. The right light, the right coffee, the right sentence — you notice everything, and you refuse to rush any of it. People call it picky; you call it taste. You'd rather have one perfect thing than ten okay things, and honestly? You're usually right.",
          "zh-hk": "你相信『靚』係基本需求。啱嘅光線、啱嘅咖啡、啱嘅一句話——你乜都留意到,而且拒絕求其。人哋話你揀擇,你話呢啲叫品味。你寧願要一件完美嘅嘢,都唔要十件『都OK啦』嘅嘢——講真,通常你係啱嘅。",
          "zh-cn": "你相信『美』是基本需求。对的光线、对的咖啡、对的一句话——你什么都注意得到,而且拒绝将就。别人说你挑剔,你说这叫品味。你宁愿要一件完美的东西,也不要十件『还行吧』的东西——说真的,通常你是对的。"
        },
        palette: ["#d4a373", "#fefae0", "#456990", "#b5838d"],
        vibe: {
          en: ["golden hour", "café terraces", "long dinners", "old bookshops", "effortless scarves"],
          "zh-hk": ["黃金時刻", "咖啡室露天座", "慢慢食嘅晚餐", "老書店", "隨手一襯嘅頸巾"],
          "zh-cn": ["黄金时刻", "咖啡馆露天座", "慢慢吃的晚餐", "老书店", "随手一搭的围巾"]
        },
        stats: [
          { label: { en: "Taste", "zh-hk": "品味", "zh-cn": "品味" }, value: 95 },
          { label: { en: "Romance", "zh-hk": "浪漫指數", "zh-cn": "浪漫指数" }, value: 92 },
          { label: { en: "Hurry", "zh-hk": "趕時間程度", "zh-cn": "赶时间程度" }, value: 12 }
        ]
      },
      {
        id: "nyc", emoji: "🗽",
        name: { en: "New York", "zh-hk": "紐約", "zh-cn": "纽约" },
        tagline: { en: "Main character energy, city-sized.", "zh-hk": "主角光環,城市咁大。", "zh-cn": "主角光环,一座城那么大。" },
        description: {
          en: "You walk fast, think faster, and treat ambition like breakfast. You want it all and you want it loud — the career, the friendships, the 11pm plans that turn into 3am stories. Rest is a rumor you've heard about. Somehow you make burnout look like a lifestyle brand, but your secret is real: you genuinely love the hustle.",
          "zh-hk": "你行路快,諗嘢更快,野心當早餐食。你乜都想要,而且要大大聲——事業、友情、由夜晚11點變凌晨3點故仔嘅節目。『休息』對你嚟講只係傳聞。你竟然可以將燃燒殆盡包裝成生活風格品牌,但你個秘密係真嘅:你真心享受個衝勁。",
          "zh-cn": "你走路快,思考更快,把野心当早餐吃。你什么都想要,而且要大大声——事业、友情、从晚上11点变成凌晨3点故事的计划。『休息』对你来说只是传闻。你居然能把燃烧殆尽包装成生活方式品牌,但你的秘密是真的:你真心热爱这股冲劲。"
        },
        palette: ["#fbbf24", "#1f2937", "#dc2626", "#e5e7eb"],
        vibe: {
          en: ["fast walks", "dollar slices", "rooftop views", "big plans", "no small talk"],
          "zh-hk": ["急步行", "一蚊 pizza", "天台夜景", "大計劃", "唔講廢話"],
          "zh-cn": ["疾步走", "一元披萨", "天台夜景", "大计划", "不聊废话"]
        },
        stats: [
          { label: { en: "Ambition", "zh-hk": "野心", "zh-cn": "野心" }, value: 97 },
          { label: { en: "Walking speed", "zh-hk": "行路速度", "zh-cn": "走路速度" }, value: 94 },
          { label: { en: "Chill", "zh-hk": "躺平指數", "zh-cn": "躺平指数" }, value: 8 }
        ]
      },
      {
        id: "hongkong", emoji: "🏙️",
        name: { en: "Hong Kong", "zh-hk": "香港", "zh-cn": "香港" },
        tagline: { en: "Fast, delicious, and deeper than it looks.", "zh-hk": "快、靚、正,而且有內涵過你想像。", "zh-cn": "快、好吃、比看起来更有深度。" },
        description: {
          en: "You're the friend who does everything at double speed and still notices when someone's quiet. Practical to the bone, allergic to inefficiency, secretly sentimental. You can handle a chaotic day, a crowded room and a tight deadline — as long as there's a proper meal at the end of it. Skyscrapers outside, old soul inside.",
          "zh-hk": "你係嗰個乜都用雙倍速做、但仍然會留意到邊個唔開心嘅朋友。實際到入骨,對冇效率嘅嘢敏感,但暗地裡好念舊。混亂嘅一日、迫爆嘅房、趕命嘅死線你都頂得順——只要收尾有餐好嘢食。個殼係摩天大廈,個心係老靈魂。",
          "zh-cn": "你是那个什么都用双倍速做、却仍会注意到谁不开心的朋友。实际到骨子里,对低效率过敏,但暗地里很念旧。混乱的一天、拥挤的房间、紧迫的死线你都扛得住——只要收尾有一顿好饭。外壳是摩天大楼,内心是老灵魂。"
        },
        palette: ["#f97316", "#0f172a", "#22d3ee", "#facc15"],
        vibe: {
          en: ["harbour lights", "milk tea", "midnight snacks", "shortcuts", "old neighborhoods"],
          "zh-hk": ["維港燈光", "絲襪奶茶", "宵夜", "捷徑", "老街坊"],
          "zh-cn": ["维港灯光", "丝袜奶茶", "宵夜", "捷径", "老街区"]
        },
        stats: [
          { label: { en: "Efficiency", "zh-hk": "效率", "zh-cn": "效率" }, value: 95 },
          { label: { en: "Food radar", "zh-hk": "搵食雷達", "zh-cn": "觅食雷达" }, value: 98 },
          { label: { en: "Patience for queues", "zh-hk": "排隊耐性", "zh-cn": "排队耐心" }, value: 15 }
        ]
      },
      {
        id: "lisbon", emoji: "🌊",
        name: { en: "Lisbon", "zh-hk": "里斯本", "zh-cn": "里斯本" },
        tagline: { en: "Soft sunshine with a poet's heart.", "zh-hk": "溫柔陽光,詩人心腸。", "zh-cn": "温柔阳光,诗人心肠。" },
        description: {
          en: "You move at your own tempo and the world can catch up. Golden light, ocean air, a pastry that changes your afternoon — you know the small things ARE the big things. People leave your company feeling calmer and don't know why. It's not laziness; it's knowing exactly what a day is for.",
          "zh-hk": "你有自己嘅節奏,世界追得上就追。金黃嘅光、海邊嘅風、一件改變成個下晝嘅蛋撻——你知道小事其實就係大事。人哋同你相處完會覺得平靜咗,但又講唔出點解。呢啲唔係hea,係你清楚知道一日應該點樣過。",
          "zh-cn": "你有自己的节奏,世界追得上就追。金黄的光、海边的风、一块改变整个下午的蛋挞——你知道小事其实就是大事。别人和你相处完会觉得平静了,却说不出为什么。这不是躺平,是你清楚知道一天应该怎么过。"
        },
        palette: ["#fda4af", "#fef3c7", "#67e8f9", "#a8a29e"],
        vibe: {
          en: ["tiled streets", "sea breeze", "slow mornings", "warm custard", "sunset benches"],
          "zh-hk": ["花磚小街", "海風", "慢活早晨", "暖笠笠蛋撻", "日落長櫈"],
          "zh-cn": ["花砖小街", "海风", "慢节奏早晨", "暖乎乎的蛋挞", "日落长椅"]
        },
        stats: [
          { label: { en: "Inner peace", "zh-hk": "內心平靜", "zh-cn": "内心平静" }, value: 93 },
          { label: { en: "Golden-hour sense", "zh-hk": "黃金時刻感應力", "zh-cn": "黄金时刻感应力" }, value: 90 },
          { label: { en: "Rush", "zh-hk": "催命程度", "zh-cn": "催命程度" }, value: 10 }
        ]
      }
    ],
    questions: [
      {
        text: { en: "It's 8am. What's your morning like?", "zh-hk": "朝早八點,你嘅早晨係點嘅?", "zh-cn": "早上八点,你的早晨是什么样的?" },
        options: [
          { emoji: "🚇", label: { en: "Already on the move, earbuds in", "zh-hk": "已經出咗門,戴住耳機", "zh-cn": "已经出门了,戴着耳机" }, weights: { tokyo: 2, hongkong: 1 } },
          { emoji: "☕", label: { en: "Slow coffee by the window, no phone", "zh-hk": "喺窗邊慢慢嘆咖啡,唔掂電話", "zh-cn": "在窗边慢慢喝咖啡,不碰手机" }, weights: { paris: 2, lisbon: 1 } },
          { emoji: "📋", label: { en: "Three things done before breakfast", "zh-hk": "食早餐前已經搞掂三件事", "zh-cn": "吃早餐前已经搞定三件事" }, weights: { nyc: 2, hongkong: 1 } },
          { emoji: "🌅", label: { en: "Whatever the light suggests", "zh-hk": "睇吓個天色點,再決定", "zh-cn": "看看天色怎么样,再决定" }, weights: { lisbon: 2 } }
        ]
      },
      {
        text: { en: "Pick a comfort food.", "zh-hk": "揀一樣安慰食物。", "zh-cn": "选一样安慰食物。" },
        options: [
          { emoji: "🍜", label: { en: "A perfect bowl of noodles, eaten solo", "zh-hk": "一個人食一碗完美嘅麵", "zh-cn": "一个人吃一碗完美的面" }, weights: { tokyo: 2 } },
          { emoji: "🥐", label: { en: "Fresh pastry that flakes everywhere", "zh-hk": "新鮮出爐、碎到周圍都係嘅酥皮包", "zh-cn": "新鲜出炉、掉渣掉一身的酥皮点心" }, weights: { paris: 2, lisbon: 1 } },
          { emoji: "🍕", label: { en: "A giant slice, folded, while walking", "zh-hk": "一大塊 pizza,摺埋一邊行一邊食", "zh-cn": "一大块披萨,折起来边走边吃" }, weights: { nyc: 2 } },
          { emoji: "🧋", label: { en: "Milk tea + something hot at midnight", "zh-hk": "奶茶加熱辣辣嘅宵夜", "zh-cn": "奶茶加热腾腾的宵夜" }, weights: { hongkong: 2 } }
        ]
      },
      {
        text: { en: "Your friend cancels plans last minute. You…", "zh-hk": "朋友臨時甩底,你會……", "zh-cn": "朋友临时放鸽子,你会……" },
        options: [
          { emoji: "🎧", label: { en: "Secretly relieved — solo night unlocked", "zh-hk": "暗爽——一個人嘅夜晚解鎖", "zh-cn": "暗爽——独处之夜解锁" }, weights: { tokyo: 2, lisbon: 1 } },
          { emoji: "📞", label: { en: "Call someone else. The night must go on", "zh-hk": "即刻搵過第二個,個夜晚唔可以浪費", "zh-cn": "马上叫别人,这晚不能浪费" }, weights: { nyc: 2, hongkong: 1 } },
          { emoji: "🛁", label: { en: "Upgrade: long bath, good book, better wine", "zh-hk": "升級版:浸浴、好書、更好嘅酒", "zh-cn": "升级版:泡澡、好书、更好的酒" }, weights: { paris: 2 } },
          { emoji: "🚶", label: { en: "Wander out anyway, see where the evening goes", "zh-hk": "照樣出去蕩吓,睇個夜晚帶你去邊", "zh-cn": "照样出门逛逛,看夜晚把你带到哪" }, weights: { lisbon: 2, paris: 1 } }
        ]
      },
      {
        text: { en: "What's your relationship with deadlines?", "zh-hk": "你同死線嘅關係係?", "zh-cn": "你和死线的关系是?" },
        options: [
          { emoji: "📅", label: { en: "Done two days early, checked twice", "zh-hk": "早兩日搞掂,仲檢查埋兩次", "zh-cn": "提前两天搞定,还检查了两遍" }, weights: { tokyo: 2 } },
          { emoji: "⚡", label: { en: "Adrenaline is a project-management tool", "zh-hk": "腎上腺素都係一種項目管理工具", "zh-cn": "肾上腺素也是一种项目管理工具" }, weights: { nyc: 2, hongkong: 1 } },
          { emoji: "🥂", label: { en: "Quality takes the time it takes", "zh-hk": "靚嘢係需要時間嘅,冇得急", "zh-cn": "好东西需要时间,急不来" }, weights: { paris: 2, lisbon: 1 } },
          { emoji: "🏃", label: { en: "Fastest finisher you know — then straight to dinner", "zh-hk": "你識嘅人入面最快搞掂嗰個——跟住直接去食飯", "zh-cn": "你认识的人里最快搞定的那个——然后直接去吃饭" }, weights: { hongkong: 2 } }
        ]
      },
      {
        text: { en: "Pick a superpower.", "zh-hk": "揀一種超能力。", "zh-cn": "选一种超能力。" },
        options: [
          { emoji: "🚄", label: { en: "Never wait for anything again", "zh-hk": "永遠唔使等", "zh-cn": "永远不用等" }, weights: { hongkong: 2, nyc: 1 } },
          { emoji: "⏸️", label: { en: "Pause time in beautiful moments", "zh-hk": "喺靚嘅時刻暫停時間", "zh-cn": "在美好时刻暂停时间" }, weights: { paris: 2, lisbon: 1 } },
          { emoji: "🔮", label: { en: "Find every hidden gem in any city", "zh-hk": "搵到任何城市嘅隱世好店", "zh-cn": "找到任何城市的隐藏好店" }, weights: { tokyo: 2 } },
          { emoji: "🎤", label: { en: "Win any room the second you enter", "zh-hk": "一入場就贏晒成個場", "zh-cn": "一进场就赢下全场" }, weights: { nyc: 2 } }
        ]
      },
      {
        text: { en: "Your ideal vacation pace?", "zh-hk": "你理想嘅旅行節奏係?", "zh-cn": "你理想的旅行节奏是?" },
        options: [
          { emoji: "🗺️", label: { en: "Spreadsheet itinerary, optimized routes", "zh-hk": "行程用表格排好,路線最優化", "zh-cn": "行程用表格排好,路线最优化" }, weights: { tokyo: 2, hongkong: 1 } },
          { emoji: "🏖️", label: { en: "No plans. Sun decides", "zh-hk": "冇計劃,太陽話事", "zh-cn": "没计划,太阳说了算" }, weights: { lisbon: 2 } },
          { emoji: "🖼️", label: { en: "One museum, one long lunch, one wander", "zh-hk": "一個展、一餐長午飯、一段亂行", "zh-cn": "一个展、一顿长午餐、一段闲逛" }, weights: { paris: 2 } },
          { emoji: "🌃", label: { en: "See everything. Sleep at home later", "zh-hk": "乜都要睇晒,返屋企先瞓", "zh-cn": "什么都要看遍,回家再睡" }, weights: { nyc: 2, hongkong: 1 } }
        ]
      },
      {
        text: { en: "Choose a sound.", "zh-hk": "揀一種聲音。", "zh-cn": "选一种声音。" },
        options: [
          { emoji: "🚉", label: { en: "A train arriving exactly on time", "zh-hk": "班車準時到站嘅聲", "zh-cn": "列车准点进站的声音" }, weights: { tokyo: 2 } },
          { emoji: "🌊", label: { en: "Waves, somewhere just out of view", "zh-hk": "睇唔到但聽到嘅海浪聲", "zh-cn": "看不见但听得到的海浪声" }, weights: { lisbon: 2 } },
          { emoji: "🍽️", label: { en: "A busy restaurant hitting full swing", "zh-hk": "餐廳最旺嗰陣嘅嘈雜聲", "zh-cn": "餐厅最旺时的喧闹声" }, weights: { hongkong: 2, nyc: 1 } },
          { emoji: "🎻", label: { en: "A street musician who's actually good", "zh-hk": "真係有料嘅街頭音樂人", "zh-cn": "真的有实力的街头音乐人" }, weights: { paris: 2 } }
        ]
      }
    ]
  });
})();
