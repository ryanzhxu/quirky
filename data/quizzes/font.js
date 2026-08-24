/* Quirky quiz data — "Which font are you?"
   Localized content follows the { en, "zh-hk", "zh-cn" } pattern documented
   in data/quizzes/aesthetic.js. Font names are proper nouns and stay English. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};
  Quirky.data.quizzes = Quirky.data.quizzes || [];

  Quirky.data.quizzes.push({
    id: "font",
    title: { en: "Which font are you?", "zh-hk": "你係邊隻字體?", "zh-cn": "你是哪款字体?" },
    subtitle: { en: "Your personality has a typeface. Time to meet it.", "zh-hk": "你嘅性格其實有隻字體,係時候見吓佢。", "zh-cn": "你的性格其实有一款字体,是时候见见它了。" },
    emoji: "🔤",
    accent: "#c084fc",
    results: [
      {
        id: "helvetica", emoji: "⬜",
        name: { en: "Helvetica", "zh-hk": "Helvetica", "zh-cn": "Helvetica" },
        tagline: { en: "Quietly running the entire world.", "zh-hk": "靜靜雞咁營運緊成個世界。", "zh-cn": "安安静静地运营着整个世界。" },
        description: {
          en: "You're the person everyone trusts without knowing why. Clean, calm, allergic to drama — you make hard things look effortless, which means nobody notices how much you actually carry. You don't need to be loud; you're on every sign, every label, every system that works. Iconic, and too classy to mention it.",
          "zh-hk": "你係嗰種人人都信任、但又講唔出點解嘅人。乾淨、冷靜、對 drama 敏感——你將啲難嘢做到好似好易咁,即係話冇人發現你其實揹起幾多嘢。你唔使大聲,因為每塊招牌、每個標籤、每個行得順嘅系統都有你。經典,而且有型到懶得提。",
          "zh-cn": "你是那种人人都信任、却说不出为什么的人。干净、冷静、对狗血剧情过敏——你把难事做得看起来毫不费力,也就是说没人发现你其实扛了多少。你不需要大声,因为每块招牌、每个标签、每个运转顺畅的系统里都有你。经典,而且有品位到懒得提。"
        },
        palette: ["#f4f4f5", "#18181b", "#a1a1aa", "#3b82f6"],
        vibe: {
          en: ["clean lines", "quiet confidence", "systems that work", "no drama", "timeless"],
          "zh-hk": ["乾淨線條", "低調自信", "行得順嘅系統", "零 drama", "唔會過時"],
          "zh-cn": ["干净线条", "低调自信", "运转顺畅的系统", "零狗血", "永不过时"]
        },
        stats: [
          { label: { en: "Reliability", "zh-hk": "可靠度", "zh-cn": "可靠度" }, value: 97 },
          { label: { en: "Understatement", "zh-hk": "低調程度", "zh-cn": "低调程度" }, value: 93 },
          { label: { en: "Drama", "zh-hk": "戲劇性", "zh-cn": "戏剧性" }, value: 5 }
        ]
      },
      {
        id: "comicsans", emoji: "🎈",
        name: { en: "Comic Sans", "zh-hk": "Comic Sans", "zh-cn": "Comic Sans" },
        tagline: { en: "Unbothered. Moisturized. In your lane.", "zh-hk": "唔上心、好滋潤、行自己條路。", "zh-cn": "毫不在意、状态滋润、走自己的路。" },
        description: {
          en: "The whole internet has opinions about you and you simply do not care. You bring snacks to meetings, laugh at your own jokes, and somehow you're the one everyone secretly wants at their party. Designers wince; children and birthday cards adore you. Joy is a serious skill, and you have it maxed out.",
          "zh-hk": "成個互聯網都對你有意見,而你完全唔在乎。你開會會帶埋零食,講完笑話自己笑先,但唔知點解,人人開 party 都暗中想有你喺度。設計師見到你會皺眉,細路同生日卡就愛死你。快樂係一種好認真嘅技能,而你已經練到滿級。",
          "zh-cn": "整个互联网都对你有意见,而你完全不在乎。你开会会带零食,讲完笑话自己先笑,但不知为什么,人人开派对都暗暗希望有你在场。设计师见到你会皱眉,小孩和生日卡爱死你。快乐是一种很严肃的技能,而你已经练到满级。"
        },
        palette: ["#fbbf24", "#fb7185", "#4ade80", "#60a5fa"],
        vibe: {
          en: ["party invites", "self-laughter", "zero shame", "snack supply", "genuine fun"],
          "zh-hk": ["派對邀請", "自己笑先", "零羞恥", "零食補給", "真·快樂"],
          "zh-cn": ["派对邀请", "自己先笑", "零羞耻", "零食补给", "真·快乐"]
        },
        stats: [
          { label: { en: "Joy", "zh-hk": "快樂值", "zh-cn": "快乐值" }, value: 98 },
          { label: { en: "Immunity to opinions", "zh-hk": "對閒言閒語嘅免疫力", "zh-cn": "对闲言碎语的免疫力" }, value: 95 },
          { label: { en: "Design-award chances", "zh-hk": "攞設計獎機會", "zh-cn": "拿设计奖的机会" }, value: 3 }
        ]
      },
      {
        id: "times", emoji: "📜",
        name: { en: "Times New Roman", "zh-hk": "Times New Roman", "zh-cn": "Times New Roman" },
        tagline: { en: "An old soul with receipts.", "zh-hk": "有根有據嘅老靈魂。", "zh-cn": "有理有据的老灵魂。" },
        description: {
          en: "You've read the book AND the footnotes. Structure comforts you, standards matter to you, and you quietly judge anyone who says 'per my last email' without having actually sent one. People come to you when it counts — essays, contracts, life decisions — because your word carries weight. Tradition isn't boring; done right, it's undefeated.",
          "zh-hk": "你唔單止讀咗本書,連註腳都讀埋。規矩令你安心,標準對你好重要,邊個亂咁講嘢冇根據,你會靜靜哋喺心入面記低。到咗關鍵時刻——論文、合約、人生大事——人人都嚟搵你,因為你講嘢有份量。傳統唔係悶,做得啱嘅話,係冇得輸。",
          "zh-cn": "你不但读了那本书,连脚注都读完了。规矩让你安心,标准对你很重要,谁说话没根据,你会默默在心里记一笔。到了关键时刻——论文、合同、人生大事——人人都来找你,因为你说话有分量。传统不是无聊,做对了,就是不败。"
        },
        palette: ["#e7e5e4", "#292524", "#a16207", "#57534e"],
        vibe: {
          en: ["footnotes", "proper margins", "library quiet", "strong opinions", "weight of word"],
          "zh-hk": ["註腳", "整齊頁邊", "圖書館級安靜", "立場鮮明", "講嘢有份量"],
          "zh-cn": ["脚注", "工整页边距", "图书馆级安静", "立场鲜明", "说话有分量"]
        },
        stats: [
          { label: { en: "Credibility", "zh-hk": "可信度", "zh-cn": "可信度" }, value: 96 },
          { label: { en: "Standards", "zh-hk": "標準要求", "zh-cn": "标准要求" }, value: 92 },
          { label: { en: "Chaos tolerance", "zh-hk": "對混亂嘅容忍度", "zh-cn": "对混乱的容忍度" }, value: 20 }
        ]
      },
      {
        id: "courier", emoji: "⌨️",
        name: { en: "Courier", "zh-hk": "Courier", "zh-cn": "Courier" },
        tagline: { en: "Everything lines up. Everything.", "zh-hk": "所有嘢都要對齊。所有。", "zh-cn": "所有东西都要对齐。所有。" },
        description: {
          en: "Your brain runs on logic, your heart runs on niche obsessions. You notice patterns other people walk straight past, you fix things quietly before anyone knows they broke, and your idea of small talk is a fascinating fact. Screenwriters and programmers both swear by you — because when precision matters, you're the only one they trust.",
          "zh-hk": "你個腦行邏輯,你個心行冷門愛好。人哋直行直過嘅規律你一眼睇到,嘢未有人發現壞你已經靜靜哋整好,你心目中嘅寒暄係一個好有趣嘅冷知識。編劇同程式員都認你做御用——因為去到講精準嘅時候,佢哋淨係信你。",
          "zh-cn": "你的大脑跑逻辑,你的心跑小众爱好。别人径直走过的规律你一眼看穿,东西还没人发现坏你已经悄悄修好,你心目中的寒暄是一个超有趣的冷知识。编剧和程序员都认你当御用——因为到了讲精准的时候,他们只信你。"
        },
        palette: ["#22c55e", "#0a0a0a", "#d4d4d4", "#404040"],
        vibe: {
          en: ["monospace order", "keyboard shortcuts", "niche wikis", "quiet fixes", "pattern radar"],
          "zh-hk": ["等寬對齊", "鍵盤快捷鍵", "冷門 wiki", "靜靜哋修好", "規律雷達"],
          "zh-cn": ["等宽对齐", "键盘快捷键", "小众wiki", "悄悄修好", "规律雷达"]
        },
        stats: [
          { label: { en: "Logic", "zh-hk": "邏輯力", "zh-cn": "逻辑力" }, value: 95 },
          { label: { en: "Niche knowledge", "zh-hk": "冷知識儲備", "zh-cn": "冷知识储备" }, value: 94 },
          { label: { en: "Small talk", "zh-hk": "寒暄能力", "zh-cn": "寒暄能力" }, value: 18 }
        ]
      },
      {
        id: "papyrus", emoji: "🌿",
        name: { en: "Papyrus", "zh-hk": "Papyrus", "zh-cn": "Papyrus" },
        tagline: { en: "Mystical. Whimsical. Unexplainable.", "zh-hk": "神秘、古靈精怪、無法解釋。", "zh-cn": "神秘、古灵精怪、无法解释。" },
        description: {
          en: "You believe the universe is trying to tell you something, and honestly, it might be. You collect crystals or plants or dreams — possibly all three — and your friends' group chat lights up whenever you share your latest theory. Yes, a famous movie used you and people laughed. Their loss. Magic doesn't apologize.",
          "zh-hk": "你相信宇宙想同你講嘢,而老實講,可能真係。你收集水晶、植物或者夢——可能三樣都齊——你每次喺群組分享最新理論,成個 group chat 都會爆返生。係,有套好出名嘅戲用過你,俾人笑咗好耐。佢哋唔識貨啫。魔法係唔會道歉嘅。",
          "zh-cn": "你相信宇宙想跟你说点什么,而说实话,可能真是。你收集水晶、植物或者梦——可能三样都有——你每次在群里分享最新理论,整个群都会活过来。是的,有部很有名的电影用过你,被人笑了很久。他们不识货而已。魔法从不道歉。"
        },
        palette: ["#a3e635", "#78716c", "#fef9c3", "#2dd4bf"],
        vibe: {
          en: ["moon phases", "wild theories", "plant babies", "cosmic timing", "no apologies"],
          "zh-hk": ["月相", "大膽理論", "植物 BB", "宇宙時機", "唔使道歉"],
          "zh-cn": ["月相", "大胆理论", "植物宝宝", "宇宙时机", "从不道歉"]
        },
        stats: [
          { label: { en: "Cosmic attunement", "zh-hk": "宇宙感應力", "zh-cn": "宇宙感应力" }, value: 94 },
          { label: { en: "Whimsy", "zh-hk": "古靈精怪指數", "zh-cn": "古灵精怪指数" }, value: 96 },
          { label: { en: "Caring what critics think", "zh-hk": "在乎批評嘅程度", "zh-cn": "在乎批评的程度" }, value: 6 }
        ]
      }
    ],
    questions: [
      {
        text: { en: "Your group project role?", "zh-hk": "小組報告入面,你係邊個角色?", "zh-cn": "小组作业里,你是什么角色?" },
        options: [
          { emoji: "🧭", label: { en: "The one who quietly makes it all work", "zh-hk": "靜靜哋令成件事行得順嗰個", "zh-cn": "默默让整件事顺利运转的那个" }, weights: { helvetica: 2 } },
          { emoji: "📚", label: { en: "The one with sources and a structure", "zh-hk": "有齊資料來源同大綱嗰個", "zh-cn": "备齐资料来源和大纲的那个" }, weights: { times: 2, courier: 1 } },
          { emoji: "🎉", label: { en: "The morale department", "zh-hk": "負責搞氣氛嗰個", "zh-cn": "负责搞气氛的那个" }, weights: { comicsans: 2 } },
          { emoji: "💡", label: { en: "The one with the idea nobody expected", "zh-hk": "諗到冇人諗過嘅點子嗰個", "zh-cn": "想出没人想到的点子的那个" }, weights: { papyrus: 2, courier: 1 } }
        ]
      },
      {
        text: { en: "How do you text?", "zh-hk": "你打字風格係點?", "zh-cn": "你发消息的风格是?" },
        options: [
          { emoji: "✂️", label: { en: "Short. Clear. Done", "zh-hk": "短。清楚。搞掂", "zh-cn": "短。清楚。搞定" }, weights: { helvetica: 2 } },
          { emoji: "😂", label: { en: "Emoji, stickers, voice notes, chaos", "zh-hk": "Emoji、貼圖、語音,亂晒龍", "zh-cn": "表情包、贴纸、语音,乱成一团" }, weights: { comicsans: 2, papyrus: 1 } },
          { emoji: "📝", label: { en: "Full sentences. Correct punctuation", "zh-hk": "完整句子,標點正確", "zh-cn": "完整句子,标点正确" }, weights: { times: 2 } },
          { emoji: "🔗", label: { en: "A link that explains everything", "zh-hk": "直接 send 條 link,一切盡在其中", "zh-cn": "直接发个链接,一切尽在其中" }, weights: { courier: 2 } }
        ]
      },
      {
        text: { en: "Pick a desk.", "zh-hk": "揀一張書枱。", "zh-cn": "选一张书桌。" },
        options: [
          { emoji: "🤍", label: { en: "Empty except a laptop and one plant", "zh-hk": "淨係得部電腦同一盆植物", "zh-cn": "只有一台电脑和一盆植物" }, weights: { helvetica: 2 } },
          { emoji: "🗂️", label: { en: "Labeled folders, matching stationery", "zh-hk": "貼晒標籤嘅文件夾,文具成套", "zh-cn": "贴好标签的文件夹,文具成套" }, weights: { times: 2, courier: 1 } },
          { emoji: "🧸", label: { en: "Toys, snacks, a rubber duck with a name", "zh-hk": "玩具、零食、有名有姓嘅黃色小鴨", "zh-cn": "玩具、零食、有名有姓的小黄鸭" }, weights: { comicsans: 2 } },
          { emoji: "🕯️", label: { en: "Candles, crystals, mysterious notes", "zh-hk": "蠟燭、水晶、神秘字條", "zh-cn": "蜡烛、水晶、神秘字条" }, weights: { papyrus: 2 } }
        ]
      },
      {
        text: { en: "Someone criticizes your work publicly. You…", "zh-hk": "有人公開唱衰你嘅作品,你會……", "zh-cn": "有人公开批评你的作品,你会……" },
        options: [
          { emoji: "🧊", label: { en: "Say nothing. Let the results answer", "zh-hk": "唔出聲,用成績答佢", "zh-cn": "不出声,用成绩回答" }, weights: { helvetica: 2, courier: 1 } },
          { emoji: "📑", label: { en: "Reply with a structured rebuttal", "zh-hk": "有條理咁逐點反駁", "zh-cn": "有条理地逐点反驳" }, weights: { times: 2 } },
          { emoji: "🤷", label: { en: "Laugh — haters are free publicity", "zh-hk": "笑咗——黑粉都係免費宣傳", "zh-cn": "笑了——黑粉也是免费宣传" }, weights: { comicsans: 2, papyrus: 1 } },
          { emoji: "🌙", label: { en: "The universe knows my worth", "zh-hk": "宇宙知道我嘅價值", "zh-cn": "宇宙知道我的价值" }, weights: { papyrus: 2 } }
        ]
      },
      {
        text: { en: "Your ideal Friday night?", "zh-hk": "你理想嘅星期五夜晚?", "zh-cn": "你理想的周五晚上?" },
        options: [
          { emoji: "🍿", label: { en: "Rewatching a classic. It holds up", "zh-hk": "重溫經典,係嘢係經得起時間", "zh-cn": "重温经典,好东西经得起时间" }, weights: { times: 2, helvetica: 1 } },
          { emoji: "🎮", label: { en: "Deep-diving a hobby until 3am", "zh-hk": "深潛個嗜好到凌晨三點", "zh-cn": "深潜一个爱好到凌晨三点" }, weights: { courier: 2 } },
          { emoji: "🎊", label: { en: "Wherever the fun is loudest", "zh-hk": "邊度最好玩就去邊度", "zh-cn": "哪里最好玩就去哪里" }, weights: { comicsans: 2 } },
          { emoji: "🔮", label: { en: "Moon ritual, journal, herbal tea", "zh-hk": "月亮儀式、寫日記、花茶", "zh-cn": "月亮仪式、写日记、花草茶" }, weights: { papyrus: 2 } }
        ]
      },
      {
        text: { en: "What's your superstition level?", "zh-hk": "你迷唔迷信?", "zh-cn": "你迷信吗?" },
        options: [
          { emoji: "📊", label: { en: "I believe in data", "zh-hk": "我信數據", "zh-cn": "我信数据" }, weights: { courier: 2, helvetica: 1 } },
          { emoji: "🙏", label: { en: "Traditions exist for a reason", "zh-hk": "傳統存在係有原因嘅", "zh-cn": "传统存在是有原因的" }, weights: { times: 2 } },
          { emoji: "✨", label: { en: "Fully. Mercury retrograde explains everything", "zh-hk": "全信。水逆解釋到一切", "zh-cn": "全信。水逆解释一切" }, weights: { papyrus: 2 } },
          { emoji: "🍀", label: { en: "I'll knock on wood… for fun", "zh-hk": "我會敲吓木頭……當好玩啫", "zh-cn": "我会敲敲木头……图个好玩" }, weights: { comicsans: 2 } }
        ]
      },
      {
        text: { en: "Choose a compliment you'd love to hear.", "zh-hk": "揀一句你最想聽到嘅讚美。", "zh-cn": "选一句你最想听到的夸奖。" },
        options: [
          { emoji: "🏛️", label: { en: "“Your work speaks for itself.”", "zh-hk": "「你啲嘢自己會講嘢。」", "zh-cn": "「你的作品自己会说话。」" }, weights: { helvetica: 2, times: 1 } },
          { emoji: "🧠", label: { en: "“How do you even KNOW that?”", "zh-hk": "「你點解連呢樣都識?」", "zh-cn": "「你怎么连这个都知道?」" }, weights: { courier: 2 } },
          { emoji: "☀️", label: { en: "“The room is better with you in it.”", "zh-hk": "「有你喺度,成個場都唔同晒。」", "zh-cn": "「有你在,整个场子都不一样。」" }, weights: { comicsans: 2 } },
          { emoji: "🦄", label: { en: "“I've never met anyone like you.”", "zh-hk": "「我從未見過好似你咁嘅人。」", "zh-cn": "「我从没见过像你这样的人。」" }, weights: { papyrus: 2 } }
        ]
      }
    ]
  });
})();
