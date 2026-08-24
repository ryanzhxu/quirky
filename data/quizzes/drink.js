/* Quirky quiz data — "Which drink are you?"
   Localized content follows the { en, "zh-hk", "zh-cn" } pattern documented
   in data/quizzes/aesthetic.js. Non-text fields stay plain. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};
  Quirky.data.quizzes = Quirky.data.quizzes || [];

  Quirky.data.quizzes.push({
    id: "drink",
    title: { en: "Which drink are you?", "zh-hk": "你係邊杯嘢飲?", "zh-cn": "你是哪杯饮品?" },
    subtitle: { en: "Everyone pours differently. Find your cup.", "zh-hk": "每個人斟出嚟都唔同,搵返屬於你嗰杯。", "zh-cn": "每个人倒出来都不一样,找到属于你的那杯。" },
    emoji: "🥤",
    accent: "#f9a8d4",
    results: [
      {
        id: "espresso", emoji: "☕",
        name: { en: "Espresso", "zh-hk": "特濃咖啡", "zh-cn": "浓缩咖啡" },
        tagline: { en: "Small cup. Maximum impact.", "zh-hk": "杯細細,後勁大大。", "zh-cn": "杯子小小,后劲大大。" },
        description: {
          en: "You don't do filler. Meetings end early when you run them, texts get answered in four words, and your to-do list is genuinely done by noon. People think you're intense until they need something handled — then you're the only call they make. Concentrated is not a flaw; it's the whole recipe.",
          "zh-hk": "你唔興拖泥帶水。你主持嘅會早收,覆訊息四個字搞掂,個to-do list晏晝之前真係清晒。人哋覺得你太狼死,直至佢哋有嘢要搞掂——嗰陣佢哋淨係會搵你。「濃縮」唔係缺點,係成個配方。",
          "zh-cn": "你不搞废话文学。你主持的会提前散,回消息四个字搞定,待办清单中午前是真的清空。别人觉得你太猛,直到他们有事要办——那时候他们只会找你。「浓缩」不是缺点,是整个配方。"
        },
        palette: ["#3e2723", "#d4a373", "#f5f0eb", "#a1662f"],
        vibe: {
          en: ["no filler", "early meetings", "done lists", "sharp focus", "one shot"],
          "zh-hk": ["零廢話", "朝早開會", "清晒個list", "極度專注", "一Q過"],
          "zh-cn": ["零废话", "早会达人", "清空清单", "极度专注", "一步到位"]
        },
        stats: [
          { label: { en: "Efficiency", "zh-hk": "效率", "zh-cn": "效率" }, value: 97 },
          { label: { en: "Intensity", "zh-hk": "濃度", "zh-cn": "浓度" }, value: 95 },
          { label: { en: "Small talk tolerance", "zh-hk": "吹水耐性", "zh-cn": "闲聊耐性" }, value: 10 }
        ]
      },
      {
        id: "boba", emoji: "🧋",
        name: { en: "Bubble Tea", "zh-hk": "珍珠奶茶", "zh-cn": "珍珠奶茶" },
        tagline: { en: "Life should be fun AND chewy.", "zh-hk": "人生要好玩,仲要有嘢咬。", "zh-cn": "人生要好玩,还要有嚼头。" },
        description: {
          en: "You believe joy is customizable — 50% sugar, extra pearls, why not both flavors? You know every new shop in town, your group chat runs on your recommendations, and queueing 40 minutes for something delightful seems completely rational to you. Trend-chaser? No. Trend TASTER. There's a difference.",
          "zh-hk": "你相信快樂係可以自訂嘅——半糖、加珍珠、兩溝都得啦。全城邊間新舖你都知,成個group chat靠你嘅recommendation運作,為咗一杯正嘢排40分鐘你覺得完全合理。追潮流?唔係。係「試」潮流。有分別㗎。",
          "zh-cn": "你相信快乐是可以定制的——半糖、加珍珠、两种口味都要怎么了?全城新店你都门儿清,整个群靠你的推荐运转,为一杯好喝的排40分钟队你觉得完全合理。追风人?不。是「尝」风人。有区别的。"
        },
        palette: ["#d4a373", "#4a2c2a", "#fce8d5", "#f9a8d4"],
        vibe: {
          en: ["new shop radar", "custom orders", "queue warrior", "group chat MVP", "extra pearls"],
          "zh-hk": ["新舖雷達", "特調專家", "排隊戰士", "群組MVP", "加多份珍珠"],
          "zh-cn": ["新店雷达", "定制专家", "排队战士", "群聊MVP", "珍珠加量"]
        },
        stats: [
          { label: { en: "Fun-seeking", "zh-hk": "貪玩指數", "zh-cn": "贪玩指数" }, value: 96 },
          { label: { en: "Trend radar", "zh-hk": "潮流雷達", "zh-cn": "潮流雷达" }, value: 93 },
          { label: { en: "Sugar restraint", "zh-hk": "戒甜自制力", "zh-cn": "戒糖自制力" }, value: 15 }
        ]
      },
      {
        id: "matcha", emoji: "🍵",
        name: { en: "Matcha", "zh-hk": "抹茶", "zh-cn": "抹茶" },
        tagline: { en: "Calm is a flavor. So is depth.", "zh-hk": "平靜係一種味道,有深度都係。", "zh-cn": "平静是一种味道,深度也是。" },
        description: {
          en: "Your life has an aesthetic and it is consistent. Morning routines, good light, one beautiful cup instead of three rushed ones. People call you an old soul with great taste; you call it knowing what actually matters. Slightly bitter at first meeting, endlessly comforting after — everyone who sticks around agrees.",
          "zh-hk": "你嘅生活係有美學嘅,而且好一致。晨早routine、靚光線、一杯靚嘢好過三杯是但。人哋話你係有品味嘅老靈魂,你話呢啲叫知道乜嘢先至重要。初見面微苦,相處耐咗無限回甘——留得低嘅人全部同意。",
          "zh-cn": "你的生活是有美学的,而且很一致。晨间routine、好光线、一杯讲究的好过三杯将就的。别人说你是有品味的老灵魂,你说这叫知道什么才重要。初见微苦,处久了无限回甘——留下来的人都同意。"
        },
        palette: ["#87a96b", "#f6f4ec", "#3d5a3c", "#d9c8a9"],
        vibe: {
          en: ["morning ritual", "soft light", "quality over quantity", "quiet depth", "acquired taste"],
          "zh-hk": ["晨早儀式感", "柔和光線", "重質不重量", "靜水流深", "識貨先愛"],
          "zh-cn": ["晨间仪式感", "柔和光线", "重质不重量", "静水流深", "懂的人才爱"]
        },
        stats: [
          { label: { en: "Aesthetic consistency", "zh-hk": "美學一致度", "zh-cn": "美学一致度" }, value: 94 },
          { label: { en: "Inner calm", "zh-hk": "內心平靜", "zh-cn": "内心平静" }, value: 92 },
          { label: { en: "Impulse buys", "zh-hk": "衝動消費", "zh-cn": "冲动消费" }, value: 18 }
        ]
      },
      {
        id: "lemontea", emoji: "🍋",
        name: { en: "Iced Lemon Tea", "zh-hk": "凍檸茶", "zh-cn": "冰柠檬茶" },
        tagline: { en: "Real ones know. No notes needed.", "zh-hk": "識嘅自然識,唔使多解釋。", "zh-cn": "懂的自然懂,不用多解释。" },
        description: {
          en: "You're the dependable classic that never lets anyone down. Zero pretension, maximum refreshment, always exactly what the moment needs. You fix things quietly, show up on time, and stab the lemon with your straw because SOME things deserve directness. Fancy comes and goes; you're forever on the menu.",
          "zh-hk": "你係嗰款永遠唔會令人失望嘅經典。零僑情,極解渴,永遠啱哂當下需要。你靜靜哋幫人搞掂嘢、準時到、仲會攞支飲管撳檸檬——因為有啲嘢就係應該直接啲。花巧嘅嘢有出有入,你就永遠喺餐牌度。",
          "zh-cn": "你是那种永远不会让人失望的经典款。零装腔,极解渴,永远正中当下需要。你默默帮人把事办好、准时到场、还会拿吸管怼柠檬——因为有些事就该直接点。花哨的来来去去,你永远都在菜单上。"
        },
        palette: ["#fbbf24", "#8b4513", "#fef9c3", "#65a30d"],
        vibe: {
          en: ["zero pretension", "always reliable", "straw-stabs lemon", "quiet fixer", "forever classic"],
          "zh-hk": ["零僑情", "靠得住", "飲管撳檸檬", "低調搞掂", "永恆經典"],
          "zh-cn": ["零装腔", "靠得住", "吸管怼柠檬", "低调搞定", "永恒经典"]
        },
        stats: [
          { label: { en: "Reliability", "zh-hk": "可靠度", "zh-cn": "可靠度" }, value: 96 },
          { label: { en: "Refresh factor", "zh-hk": "透心涼指數", "zh-cn": "透心凉指数" }, value: 94 },
          { label: { en: "Pretension", "zh-hk": "僑情指數", "zh-cn": "装腔指数" }, value: 3 }
        ]
      },
      {
        id: "redwine", emoji: "🍷",
        name: { en: "Red Wine", "zh-hk": "紅酒", "zh-cn": "红酒" },
        tagline: { en: "Better with time. And candlelight.", "zh-hk": "愈耐愈有味,燭光加分。", "zh-cn": "越陈越有味,烛光加分。" },
        description: {
          en: "You collect stories, not stuff. Long dinners where the conversation outlasts the food, opinions with vintage and body, friendships measured in decades. You'd rather one profound evening than five loud ones, and you remember what everyone said last time. Some call it intensity. It's actually devotion — to people, to craft, to the good stuff.",
          "zh-hk": "你收藏嘅係故仔,唔係物件。鍾意食到偈長過餸嘅晚飯、有年份有骨架嘅觀點、以十年計嘅友情。你寧願要一晚有深度,都唔要五晚淨係嘈,而且上次每個人講過乜你都記得。有人話呢啲係太認真,其實係專一——對人、對手藝、對啲真材實料嘅嘢。",
          "zh-cn": "你收藏的是故事,不是物件。喜欢聊天比菜还长的晚饭、有年份有骨架的观点、以十年计的友情。你宁要一晚有深度,不要五晚只是吵,而且上次每个人说过什么你都记得。有人说这是太较真,其实是专一——对人、对手艺、对真材实料的东西。"
        },
        palette: ["#722f37", "#2c1518", "#e8d8c3", "#9a3b4a"],
        vibe: {
          en: ["long dinners", "vintage opinions", "decade friendships", "candlelight", "remembers everything"],
          "zh-hk": ["食飯食三個鐘", "有年份嘅觀點", "十年老友", "燭光", "乜都記得"],
          "zh-cn": ["晚饭吃三小时", "有年份的观点", "十年老友", "烛光", "什么都记得"]
        },
        stats: [
          { label: { en: "Depth", "zh-hk": "深度", "zh-cn": "深度" }, value: 95 },
          { label: { en: "Loyalty", "zh-hk": "忠誠度", "zh-cn": "忠诚度" }, value: 93 },
          { label: { en: "Small-cup patience", "zh-hk": "牛飲容忍度", "zh-cn": "牛饮容忍度" }, value: 12 }
        ]
      }
    ],
    questions: [
      {
        text: { en: "It's 3pm and energy is low. You…", "zh-hk": "下晝三點,冇晒電。你會……", "zh-cn": "下午三点,没电了。你会……" },
        options: [
          { emoji: "⚡", label: { en: "Power through. Tired is a mindset", "zh-hk": "死頂。攰係一種心態啫", "zh-cn": "硬扛。累只是一种心态" }, weights: { espresso: 2 } },
          { emoji: "🛍️", label: { en: "Treat run! Something fun fixes everything", "zh-hk": "去買嘢飲!好玩嘅嘢乜都醫得好", "zh-cn": "买杯好喝的!快乐的东西什么都能治" }, weights: { boba: 2, lemontea: 1 } },
          { emoji: "🧘", label: { en: "Five quiet minutes by the window", "zh-hk": "去窗邊靜五分鐘", "zh-cn": "去窗边安静五分钟" }, weights: { matcha: 2 } },
          { emoji: "📞", label: { en: "Call someone who tells good stories", "zh-hk": "打俾個講嘢好聽嘅朋友", "zh-cn": "打给会讲故事的朋友" }, weights: { redwine: 2 } }
        ]
      },
      {
        text: { en: "Your ordering style?", "zh-hk": "你點嘢嘅風格係?", "zh-cn": "你点单的风格是?" },
        options: [
          { emoji: "🎯", label: { en: "Same thing. It works. Next", "zh-hk": "照舊。得咗。下一位", "zh-cn": "老样子。行得通。下一位" }, weights: { espresso: 2, lemontea: 1 } },
          { emoji: "🎨", label: { en: "Custom everything, surprise me too", "zh-hk": "乜都要自訂,再俾啲驚喜我", "zh-cn": "什么都定制,再给点惊喜" }, weights: { boba: 2 } },
          { emoji: "📖", label: { en: "Ask what's seasonal and thoughtful", "zh-hk": "問吓有咩時令、有咩心思之作", "zh-cn": "问问有什么时令的、有心思的" }, weights: { matcha: 2, redwine: 1 } },
          { emoji: "🤝", label: { en: "Whatever the house does best", "zh-hk": "招牌嘢,間舖最叻嗰樣", "zh-cn": "招牌的,这家店最拿手的" }, weights: { redwine: 2, lemontea: 1 } }
        ]
      },
      {
        text: { en: "Pick a weekend morning.", "zh-hk": "揀一個週末朝早。", "zh-cn": "选一个周末早晨。" },
        options: [
          { emoji: "🏃", label: { en: "Up at 7, gym done, errands cleared by 10", "zh-hk": "七點起身,做完gym,十點前搞掂晒啲雜務", "zh-cn": "七点起床,健完身,十点前杂事清零" }, weights: { espresso: 2 } },
          { emoji: "🥞", label: { en: "Brunch spot the internet is arguing about", "zh-hk": "去嗰間全網嗌緊交嘅brunch舖", "zh-cn": "去全网都在吵的那家brunch店" }, weights: { boba: 2 } },
          { emoji: "🪴", label: { en: "Slow tea, plants, zero notifications", "zh-hk": "慢慢沖茶、淋花、通知全部熄", "zh-cn": "慢慢泡茶、浇花、通知全关" }, weights: { matcha: 2 } },
          { emoji: "🛌", label: { en: "Long lie-in — last night's dinner ran late", "zh-hk": "瞓耐啲——尋晚場飯局收得夜", "zh-cn": "睡个懒觉——昨晚饭局散得晚" }, weights: { redwine: 2, lemontea: 1 } }
        ]
      },
      {
        text: { en: "A friend cancels dinner last minute. Your reply?", "zh-hk": "朋友臨時甩底唔食飯。你會覆乜?", "zh-cn": "朋友临时放饭局鸽子。你回什么?" },
        options: [
          { emoji: "👍", label: { en: "'np' — honestly, more time for tasks", "zh-hk": "「ok」——講真,多咗時間做嘢", "zh-cn": "「行」——说实话,多出时间干活" }, weights: { espresso: 2 } },
          { emoji: "😤", label: { en: "'you owe me boba' + 3 memes", "zh-hk": "「你欠我一杯珍奶」再加三個meme", "zh-cn": "「你欠我一杯奶茶」外加三个表情包" }, weights: { boba: 2, lemontea: 1 } },
          { emoji: "🕯️", label: { en: "Perfect — solo dinner with a book", "zh-hk": "正——自己一個人食飯睇書", "zh-cn": "完美——一个人吃饭看书" }, weights: { matcha: 2 } },
          { emoji: "📅", label: { en: "'rescheduling NOW, this dinner matters'", "zh-hk": "「即刻改期,呢餐飯好重要」", "zh-cn": "「马上改期,这顿饭很重要」" }, weights: { redwine: 2 } }
        ]
      },
      {
        text: { en: "What's your relationship with trends?", "zh-hk": "你同潮流嘅關係係?", "zh-cn": "你和潮流的关系是?" },
        options: [
          { emoji: "⏱️", label: { en: "No time. Classics exist for a reason", "zh-hk": "冇時間理。經典存在係有原因嘅", "zh-cn": "没空理。经典存在是有原因的" }, weights: { espresso: 1, lemontea: 2 } },
          { emoji: "🚀", label: { en: "I knew about it two weeks before you", "zh-hk": "我早你兩個禮拜就知", "zh-cn": "我比你早两周就知道了" }, weights: { boba: 2 } },
          { emoji: "🔍", label: { en: "I adopt the 10% that's actually good", "zh-hk": "我淨係吸收嗰10%真係好嘅", "zh-cn": "我只吸收那10%真正好的" }, weights: { matcha: 2, redwine: 1 } },
          { emoji: "🍂", label: { en: "Trends fade. Taste compounds", "zh-hk": "潮流會過,品味會複利", "zh-cn": "潮流会过,品味会复利" }, weights: { redwine: 2 } }
        ]
      },
      {
        text: { en: "Choose a compliment.", "zh-hk": "揀一句讚美。", "zh-cn": "选一句夸奖。" },
        options: [
          { emoji: "🏆", label: { en: "'How do you get SO much done?'", "zh-hk": "「你點解可以做到咁多嘢?」", "zh-cn": "「你怎么能干这么多事?」" }, weights: { espresso: 2 } },
          { emoji: "🎉", label: { en: "'Everything's more fun with you around'", "zh-hk": "「有你喺度乜都好玩啲」", "zh-cn": "「有你在什么都好玩些」" }, weights: { boba: 2 } },
          { emoji: "🌊", label: { en: "'Being near you is calming'", "zh-hk": "「喺你身邊好有安全感、好平靜」", "zh-cn": "「在你身边很安心、很平静」" }, weights: { matcha: 2, lemontea: 1 } },
          { emoji: "💎", label: { en: "'Talking to you is never shallow'", "zh-hk": "「同你傾偈永遠唔會膚淺」", "zh-cn": "「和你聊天永远不肤浅」" }, weights: { redwine: 2 } }
        ]
      },
      {
        text: { en: "Your camera roll is mostly…", "zh-hk": "你個相簿多數係……", "zh-cn": "你的相册大多是……" },
        options: [
          { emoji: "📋", label: { en: "Screenshots of things to handle", "zh-hk": "一堆要跟進嘅screenshot", "zh-cn": "一堆要跟进的截图" }, weights: { espresso: 2, lemontea: 1 } },
          { emoji: "🤳", label: { en: "Food, friends, that new place, more food", "zh-hk": "食物、朋友、嗰間新舖、仲有食物", "zh-cn": "食物、朋友、那家新店、还是食物" }, weights: { boba: 2 } },
          { emoji: "🌇", label: { en: "Light hitting things beautifully", "zh-hk": "光線靚靚哋照住啲嘢", "zh-cn": "光线好看地打在东西上" }, weights: { matcha: 2 } },
          { emoji: "🥂", label: { en: "Group photos from dinners that ran long", "zh-hk": "食到好夜嗰啲飯局嘅大合照", "zh-cn": "吃到很晚的饭局大合照" }, weights: { redwine: 2 } }
        ]
      }
    ]
  });
})();
