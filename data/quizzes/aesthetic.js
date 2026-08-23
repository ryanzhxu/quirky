/* Quirky quiz data — "What's your aesthetic?"
   To add a new quiz: copy this file, change the object, and add one <script>
   tag in apps/quiz/index.html. That is the whole process.

   Localized content: every translatable text field (title, subtitle,
   question text, option labels, result name/tagline/description/vibe/stat
   labels) is stored as { en, "zh-hk", "zh-cn" }. apps/quiz/app.js picks the
   current language at render time and falls back to en. Non-text fields
   (id, emoji, accent, palette, weights, stat values) stay as plain values. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};
  Quirky.data.quizzes = Quirky.data.quizzes || [];

  Quirky.data.quizzes.push({
    id: "aesthetic",
    title: { en: "What's your aesthetic?", "zh-hk": "你係邊種美學?", "zh-cn": "你的审美风格是什么?" },
    subtitle: { en: "Seven questions. One undeniable vibe.", "zh-hk": "七條問題,一個實實在在嘅 vibe。", "zh-cn": "七个问题,一个躲不掉的氛围感。" },
    emoji: "🎀",
    accent: "#e879f9",
    results: [
      {
        id: "cleangirl", emoji: "🤍",
        name: { en: "Clean Girl", "zh-hk": "清爽女神", "zh-cn": "清爽感女孩" },
        tagline: { en: "Effortless is the whole point.", "zh-hk": "唔使出盡力,先至係重點。", "zh-cn": "不费力,才是重点。" },
        description: {
          en: "You make minimal look expensive. Slick bun, gold hoops, glowing skin, water bottle always full. People think you have your life together — and honestly, the aesthetic is doing half the work. Your superpower is making 'less' feel like a flex.",
          "zh-hk": "你識得將『簡單』扮到好有質感㗎。冧巴頭、金色圈耳環、皮膚透哂光,水樽成日都裝滿水。人哋以為你成個人生都打理得妥妥當當——講真,呢個 look 已經幫你做咗一半嘢。你嘅超能力就係將『少』都變成一種型格。",
          "zh-cn": "你能把极简穿出高级感。丸子头、金色圈耳环、皮肤透亮、水杯永远满满。别人以为你把生活都安排得明明白白——说实话,这个造型已经帮你完成一半。你的超能力就是把『少』变成一种凡尔赛。"
        },
        palette: ["#f5f0ea", "#d9c8b4", "#c9a98c", "#8a7d6b"],
        vibe: {
          en: ["minimal", "glowy", "5am pilates", "gold hoops", "matcha"],
          "zh-hk": ["極簡", "透光肌", "五點普拉提", "金色圈耳環", "抹茶"],
          "zh-cn": ["极简", "水光肌", "五点普拉提", "金色圈耳环", "抹茶"]
        },
        stats: [
          { label: { en: "Effortless polish", "zh-hk": "毫不費力嘅精緻感", "zh-cn": "不费力的精致感" }, value: 94 },
          { label: { en: "Routine discipline", "zh-hk": "自律程度", "zh-cn": "自律程度" }, value: 88 },
          { label: { en: "Chaos tolerance", "zh-hk": "hold 住亂嘅能力", "zh-cn": "接受混乱的能力" }, value: 31 }
        ]
      },
      {
        id: "oldmoney", emoji: "🥂",
        name: { en: "Old Money", "zh-hk": "老錢風", "zh-cn": "老钱风" },
        tagline: { en: "Quiet luxury. Loud presence.", "zh-hk": "低調奢華,存在感爆燈。", "zh-cn": "低调奢华,存在感拉满。" },
        description: {
          en: "You dress like you summer somewhere with a coastline. Neutral knits, tennis whites, a watch that means something. You never chase trends — you outlast them. Your energy says 'I don't need to prove anything,' and that is exactly why everyone notices you.",
          "zh-hk": "你著衫嗰種感覺,好似成日喺海邊度過暑假咁。米色針織、網球白、一隻有故事嘅錶。你從來唔追潮流——你係捱得過潮流嘅嗰種人。你成身氣場講緊『我唔使證明乜嘢』,而正正因為咁,大家先至會留意到你。",
          "zh-cn": "你穿衣服的感觉,像常年在海边度假一样。米色针织衫、网球白、一只有故事的手表。你从不追潮流——你是熬得过潮流的那种人。你整个人的气场都在说『我不需要证明什么』,而正因为这样,大家才更留意你。"
        },
        palette: ["#e8e2d4", "#b8a98c", "#25382e", "#7d1f2e"],
        vibe: {
          en: ["quiet luxury", "linen", "tennis club", "heirloom", "understated"],
          "zh-hk": ["低調奢華", "麻布", "網球會所", "傳家寶", "唔使多講"],
          "zh-cn": ["低调奢华", "亚麻", "网球俱乐部", "传家宝", "不动声色"]
        },
        stats: [
          { label: { en: "Timelessness", "zh-hk": "耐睇程度", "zh-cn": "耐看程度" }, value: 96 },
          { label: { en: "Trend resistance", "zh-hk": "抗潮流能力", "zh-cn": "抗潮流能力" }, value: 91 },
          { label: { en: "Drama", "zh-hk": "戲劇感", "zh-cn": "戏剧感" }, value: 22 }
        ]
      },
      {
        id: "y2k", emoji: "💿",
        name: { en: "Y2K", "zh-hk": "Y2K", "zh-cn": "Y2K" },
        tagline: { en: "The future looked better in 2001.", "zh-hk": "2001年諗住嘅未來,原來靚過而家。", "zh-cn": "2001年想象中的未来,比现在还好看。" },
        description: {
          en: "Butterfly clips, low-rise everything, a phone charm collection. You treat nostalgia like a fashion statement and dopamine like a color palette. You are the friend who makes every hangout feel like a music video — chaotic, glittery, iconic.",
          "zh-hk": "蝴蝶髮夾、低腰乜都得、成套電話飾物收藏。你將懷舊當成一種態度,將多巴胺當成調色盤。你係嗰個令每次聚會都好似 MV 咁嘅朋友——亂中有序、閃閃發光、經典到冇得頂。",
          "zh-cn": "蝴蝶发夹、低腰一切、一整套手机挂饰收藏。你把怀旧当成一种态度,把多巴胺当成调色盘。你是那个让每次聚会都像MV现场的朋友——混乱、闪亮、经典。"
        },
        palette: ["#ff6ec7", "#00d0ff", "#c7b3ff", "#f4f92a"],
        vibe: {
          en: ["butterfly clips", "rhinestones", "flip phone", "gloss", "pop-punk"],
          "zh-hk": ["蝴蝶髮夾", "水鑽", "揭蓋電話", "唇彩", "流行龐克"],
          "zh-cn": ["蝴蝶发夹", "水钻", "翻盖手机", "唇彩", "流行朋克"]
        },
        stats: [
          { label: { en: "Dopamine dressing", "zh-hk": "多巴胺穿搭", "zh-cn": "多巴胺穿搭" }, value: 97 },
          { label: { en: "Nostalgia power", "zh-hk": "懷舊力量", "zh-cn": "怀旧力量" }, value: 90 },
          { label: { en: "Subtlety", "zh-hk": "低調程度", "zh-cn": "低调程度" }, value: 12 }
        ]
      },
      {
        id: "cottagecore", emoji: "🍄",
        name: { en: "Cottagecore", "zh-hk": "田園系", "zh-cn": "田园风" },
        tagline: { en: "Soft life, but make it a meadow.", "zh-hk": "Soft life,不過背景要有一片草地。", "zh-cn": "慢生活,但要配一片草坪。" },
        description: {
          en: "You romanticize everything — and it works. Fresh bread, wildflowers, a playlist that sounds like sunlight through a window. You are proof that slowing down is not falling behind. People feel calmer just standing next to you.",
          "zh-hk": "你識得將所有嘢都浪漫化——而且真係得。新鮮出爐嘅麵包、野花、一個聽落好似陽光曬入窗嘅 playlist。你證明咗慢下來唔等於輸咗畀人。企喺你隔離,人都會自動靜落嚟。",
          "zh-cn": "你能把一切都浪漫化——而且真的有效。刚出炉的面包、野花、一份听起来像阳光洒进窗户的歌单。你证明了慢下来不等于落后。站在你旁边,人都会不自觉地安静下来。"
        },
        palette: ["#e9dcc3", "#a9c187", "#c26d4f", "#6b4f3a"],
        vibe: {
          en: ["fresh bread", "wildflowers", "linen dress", "picnic", "journaling"],
          "zh-hk": ["新鮮麵包", "野花", "麻布連身裙", "野餐", "寫手帳"],
          "zh-cn": ["新鲜面包", "野花", "亚麻连衣裙", "野餐", "写手账"]
        },
        stats: [
          { label: { en: "Romanticizing life", "zh-hk": "將生活浪漫化", "zh-cn": "把生活浪漫化" }, value: 95 },
          { label: { en: "Cozy factor", "zh-hk": "治癒係數", "zh-cn": "治愈指数" }, value: 93 },
          { label: { en: "Urgency", "zh-hk": "急躁程度", "zh-cn": "急躁程度" }, value: 18 }
        ]
      },
      {
        id: "darkacademia", emoji: "🕯️",
        name: { en: "Dark Academia", "zh-hk": "暗黑學院風", "zh-cn": "暗黑学院风" },
        tagline: { en: "Mysterious, well-read, slightly haunted.", "zh-hk": "神神秘秘、飽讀詩書、有啲鬼故 feel。", "zh-cn": "神秘、博学,还带点鬼气森森。" },
        description: {
          en: "You own more books than shelves and you like it that way. Turtlenecks, candlelight, strong opinions about poetry. Your vibe is 'main character in a novel people write essays about.' Intense? Yes. Boring? Never once.",
          "zh-hk": "你屋企啲書多過書架可以擺,而你鍾意咁樣。高領冷衫、燭光、對詩歌有強烈意見。你成個 vibe 就係『會俾人寫論文分析嘅小說主角』。濃烈?係。悶?一次都冇。",
          "zh-cn": "你的书比书架还多,而你就喜欢这样。高领毛衣、烛光、对诗歌有强烈的看法。你整个气场就是『会被人写论文分析的小说主角』。浓烈?是的。无聊?从来没有。"
        },
        palette: ["#2b241d", "#5c4a33", "#7d2c1f", "#c8b68f"],
        vibe: {
          en: ["libraries", "espresso", "handwritten notes", "tweed", "midnight ideas"],
          "zh-hk": ["圖書館", "特濃咖啡", "手寫筆記", "斜紋軟呢", "半夜嘅靈感"],
          "zh-cn": ["图书馆", "浓缩咖啡", "手写笔记", "粗花呢", "深夜的灵感"]
        },
        stats: [
          { label: { en: "Intellectual mystique", "zh-hk": "書卷神秘感", "zh-cn": "书卷气神秘感" }, value: 92 },
          { label: { en: "Candle budget", "zh-hk": "買蠟燭使費", "zh-cn": "蜡烛预算" }, value: 89 },
          { label: { en: "Small talk", "zh-hk": "寒暄能力", "zh-cn": "寒暄能力" }, value: 15 }
        ]
      },
      {
        id: "streetwear", emoji: "🧢",
        name: { en: "Streetwear", "zh-hk": "街頭風", "zh-cn": "街头风" },
        tagline: { en: "The fit IS the personality. Respectfully.", "zh-hk": "套 look 就係性格,講真。", "zh-cn": "穿搭就是性格,不接受反驳。" },
        description: {
          en: "You plan outfits like campaigns. Sneaker rotation, layered silhouettes, a camera roll full of fit checks. You know culture moves from the street up, and you were on it before the algorithm was. Confidence? Never left the group chat.",
          "zh-hk": "你著衫像做 campaign 咁部署。波鞋輪流著、一層疊一層嘅剪裁、成 part 相簿都係 fit check。你知道文化係由條街開始燒起,而你喺算法之前已經喺度。自信?從來冇離開過個群組 chat。",
          "zh-cn": "你搭配穿搭像做campaign一样有策略。球鞋轮换、层次剪裁、相册里全是穿搭打卡。你知道潮流是从街头烧起来的,而你早在算法之前就在场。自信?从没离开过群聊。"
        },
        palette: ["#111111", "#f2f2f2", "#ff3b30", "#4a90d9"],
        vibe: {
          en: ["sneaker rotation", "fit check", "limited drop", "oversized", "city nights"],
          "zh-hk": ["波鞋輪換", "fit check", "限量發售", "oversized", "城市夜晚"],
          "zh-cn": ["球鞋轮换", "穿搭打卡", "限量发售", "oversized", "城市夜晚"]
        },
        stats: [
          { label: { en: "Fit game", "zh-hk": "穿搭功力", "zh-cn": "穿搭功力" }, value: 95 },
          { label: { en: "Culture radar", "zh-hk": "潮流觸覺", "zh-cn": "潮流嗅觉" }, value: 90 },
          { label: { en: "Dress code compliance", "zh-hk": "跟足 dress code", "zh-cn": "遵守着装要求" }, value: 20 }
        ]
      }
    ],
    questions: [
      {
        text: { en: "Your ideal Saturday morning starts with…", "zh-hk": "你理想嘅星期六朝早,係點樣開始?", "zh-cn": "你理想的周六早晨,是怎么开始的?" },
        options: [
          { emoji: "🧘", label: { en: "Pilates, matcha, sunlight", "zh-hk": "普拉提、抹茶、陽光", "zh-cn": "普拉提、抹茶、阳光" }, weights: { cleangirl: 2, oldmoney: 1 } },
          { emoji: "🥐", label: { en: "Baking something from scratch", "zh-hk": "自己整啲嘢焗", "zh-cn": "自己从头烘焙点什么" }, weights: { cottagecore: 2, darkacademia: 1 } },
          { emoji: "🛹", label: { en: "Thrifting + a new fit", "zh-hk": "行下二手店,砌套新 look", "zh-cn": "逛二手店,搭一套新造型" }, weights: { streetwear: 2, y2k: 1 } },
          { emoji: "📚", label: { en: "Coffee and a heavy book", "zh-hk": "一杯咖啡加一本厚書", "zh-cn": "一杯咖啡配一本厚书" }, weights: { darkacademia: 2, oldmoney: 1 } }
        ]
      },
      {
        text: { en: "Pick a texture.", "zh-hk": "選一種質感。", "zh-cn": "选一种质感。" },
        options: [
          { emoji: "🧶", label: { en: "Cable-knit cashmere", "zh-hk": "麻花織羊絨", "zh-cn": "麻花针织羊绒" }, weights: { oldmoney: 2, cottagecore: 1 } },
          { emoji: "✨", label: { en: "Rhinestones on everything", "zh-hk": "乜都鑲滿水鑽", "zh-cn": "什么都镶满水钻" }, weights: { y2k: 2, streetwear: 1 } },
          { emoji: "🤍", label: { en: "Crisp white cotton", "zh-hk": "企理白色棉布", "zh-cn": "挺括的白色棉布" }, weights: { cleangirl: 2, oldmoney: 1 } },
          { emoji: "🍂", label: { en: "Worn leather + old paper", "zh-hk": "舊皮革加舊紙張", "zh-cn": "旧皮革加旧纸张" }, weights: { darkacademia: 2, cottagecore: 1 } }
        ]
      },
      {
        text: { en: "Your camera roll is mostly…", "zh-hk": "你部電話相簿入面,多數係…", "zh-cn": "你手机相册里,大多是…" },
        options: [
          { emoji: "🌅", label: { en: "Golden-hour skin + smoothies", "zh-hk": "黃金時段自拍加果昔", "zh-cn": "黄金时段自拍加果昔" }, weights: { cleangirl: 2 } },
          { emoji: "👟", label: { en: "Fit checks in elevator mirrors", "zh-hk": "喺𨋢鏡前面 check 套 look", "zh-cn": "在电梯镜子前的穿搭打卡" }, weights: { streetwear: 2, y2k: 1 } },
          { emoji: "🌼", label: { en: "Flowers, fields, farmers markets", "zh-hk": "花、草地、墟市", "zh-cn": "鲜花、田野、农夫市集" }, weights: { cottagecore: 2 } },
          { emoji: "🏛️", label: { en: "Architecture and marble statues", "zh-hk": "建築同大理石雕像", "zh-cn": "建筑和大理石雕像" }, weights: { darkacademia: 1, oldmoney: 2 } }
        ]
      },
      {
        text: { en: "Dream vacation?", "zh-hk": "夢想中嘅假期?", "zh-cn": "梦想中的假期?" },
        options: [
          { emoji: "⛵", label: { en: "Sailing off the Amalfi coast", "zh-hk": "喺阿馬爾菲海岸出海", "zh-cn": "在阿马尔菲海岸出海" }, weights: { oldmoney: 2, cleangirl: 1 } },
          { emoji: "🗼", label: { en: "Tokyo — for the fashion, obviously", "zh-hk": "東京——梗係為咗時裝", "zh-cn": "东京——当然是为了时尚" }, weights: { streetwear: 2, y2k: 1 } },
          { emoji: "🏡", label: { en: "A cottage with a garden and zero wifi", "zh-hk": "一間有花園、冇 wifi 嘅小屋", "zh-cn": "一间有花园、没有wifi的小屋" }, weights: { cottagecore: 2 } },
          { emoji: "🏰", label: { en: "Edinburgh in the rain", "zh-hk": "落雨嗰陣嘅愛丁堡", "zh-cn": "下雨时的爱丁堡" }, weights: { darkacademia: 2 } }
        ]
      },
      {
        text: { en: "Choose a soundtrack.", "zh-hk": "選一首背景音樂。", "zh-cn": "选一段背景音乐。" },
        options: [
          { emoji: "🎧", label: { en: "Lo-fi + rain sounds", "zh-hk": "Lo-fi 加雨聲", "zh-cn": "Lo-fi加雨声" }, weights: { darkacademia: 2, cottagecore: 1 } },
          { emoji: "💽", label: { en: "2000s pop, no skips", "zh-hk": "2000 年代流行曲,首首都勁", "zh-cn": "2000年代流行曲,首首必听" }, weights: { y2k: 2 } },
          { emoji: "🎷", label: { en: "Jazz you can't name but love", "zh-hk": "講唔出名但就係鍾意嘅爵士樂", "zh-cn": "叫不出名字但就是喜欢的爵士乐" }, weights: { oldmoney: 2, cleangirl: 1 } },
          { emoji: "🔊", label: { en: "Whatever just dropped at midnight", "zh-hk": "半夜啱啱出街嘅新歌", "zh-cn": "半夜刚发布的新歌" }, weights: { streetwear: 2, y2k: 1 } }
        ]
      },
      {
        text: { en: "Your group-chat role is…", "zh-hk": "你喺群組入面嘅角色係…", "zh-cn": "你在群聊里的角色是…" },
        options: [
          { emoji: "📋", label: { en: "The one with the itinerary", "zh-hk": "寫行程嗰個", "zh-cn": "排行程的那个" }, weights: { cleangirl: 2, oldmoney: 1 } },
          { emoji: "🎉", label: { en: "The one hyping everyone up", "zh-hk": "幫大家打氣嗰個", "zh-cn": "给大家打气的那个" }, weights: { y2k: 2, streetwear: 1 } },
          { emoji: "🫖", label: { en: "The one checking everyone ate today", "zh-hk": "問大家食咗未嗰個", "zh-cn": "问大家吃了没的那个" }, weights: { cottagecore: 2 } },
          { emoji: "🌙", label: { en: "The one sending essays at 2am", "zh-hk": "半夜兩點 send 長文嗰個", "zh-cn": "凌晨两点发长文的那个" }, weights: { darkacademia: 2 } }
        ]
      },
      {
        text: { en: "Pick a small luxury.", "zh-hk": "選一樣小奢侈。", "zh-cn": "选一样小奢侈。" },
        options: [
          { emoji: "🕯️", label: { en: "A candle that smells like a library", "zh-hk": "一支聞落好似圖書館嘅蠟燭", "zh-cn": "一支闻起来像图书馆的蜡烛" }, weights: { darkacademia: 2, cottagecore: 1 } },
          { emoji: "💅", label: { en: "A fresh set, chrome finish", "zh-hk": "新做嘅指甲,chrome 質感", "zh-cn": "刚做的美甲,chrome质感" }, weights: { y2k: 2, cleangirl: 1 } },
          { emoji: "👞", label: { en: "Loafers that will outlive us all", "zh-hk": "一對可以著一世嘅樂福鞋", "zh-cn": "一双能穿一辈子的乐福鞋" }, weights: { oldmoney: 2 } },
          { emoji: "📦", label: { en: "Winning the raffle for the drop", "zh-hk": "抽中限量發售嘅資格", "zh-cn": "抽中限量发售的资格" }, weights: { streetwear: 2 } }
        ]
      }
    ]
  });
})();
