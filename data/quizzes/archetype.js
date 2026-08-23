/* Quirky quiz data — "What's your inner archetype?"
   Localized content follows the { en, "zh-hk", "zh-cn" } pattern documented
   in data/quizzes/aesthetic.js. Non-text fields (id, emoji, accent, palette,
   weights, stat values) stay as plain values. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};
  Quirky.data.quizzes = Quirky.data.quizzes || [];

  Quirky.data.quizzes.push({
    id: "archetype",
    title: { en: "What's your inner archetype?", "zh-hk": "你內心嘅原型係邊種?", "zh-cn": "你内心的原型是哪一种?" },
    subtitle: { en: "The character you've been playing all along.", "zh-hk": "你一直有喺度做緊嘅嗰個角色。", "zh-cn": "你一直在扮演的那个角色。" },
    emoji: "🎭",
    accent: "#a78bfa",
    results: [
      {
        id: "dreamer", emoji: "☁️",
        name: { en: "The Dreamer", "zh-hk": "造夢者", "zh-cn": "造梦者" },
        tagline: { en: "Head in the clouds, and the view is incredible.", "zh-hk": "成日諸事幻想,但個景色靚到爆。", "zh-cn": "总活在幻想里,但风景美得不像话。" },
        description: {
          en: "You see possibilities where others see walls. Your imagination is not an escape — it's a blueprint. The world needs people who ask 'what if?' out loud, and you have never once been afraid to. Protect that. It's rarer than you think.",
          "zh-hk": "人哋見到牆,你見到可能性。你嘅想像力唔係逃避——係一張藍圖。呢個世界需要有人大聲問『不如試下?』,而你從來都唔怕問。好好保護呢樣嘢,佢比你諗像中罕有。",
          "zh-cn": "别人看到墙,你看到可能性。你的想象力不是逃避——是一张蓝图。这个世界需要有人大声问『不如试试?』,而你从没怕过问。好好保护这一点,它比你想的更稀有。"
        },
        palette: ["#c4b5fd", "#93c5fd", "#fbcfe8", "#e0e7ff"],
        vibe: {
          en: ["what if", "big skies", "notebooks of ideas", "wonder", "soft power"],
          "zh-hk": ["不如試下", "闊天空", "滿滿想法嘅筆記本", "好奇心", "軟實力"],
          "zh-cn": ["不如试试", "辽阔天空", "写满想法的笔记本", "好奇心", "软实力"]
        },
        stats: [
          { label: { en: "Imagination", "zh-hk": "想像力", "zh-cn": "想象力" }, value: 97 },
          { label: { en: "Vision", "zh-hk": "視野", "zh-cn": "视野" }, value: 91 },
          { label: { en: "Following instructions", "zh-hk": "跟足指示", "zh-cn": "按指示行事" }, value: 34 }
        ]
      },
      {
        id: "strategist", emoji: "♟️",
        name: { en: "The Strategist", "zh-hk": "策略家", "zh-cn": "策略家" },
        tagline: { en: "Three moves ahead, always.", "zh-hk": "永遠行前三步。", "zh-cn": "永远快人三步。" },
        description: {
          en: "While everyone reacts, you calculate. You see systems, patterns, and the exact moment to act. People call it luck — you call it preparation meeting a spreadsheet. Calm under pressure, deadly in a group project. The plan? You already made it.",
          "zh-hk": "大家忙住反應嗰陣,你已經喺度計緊數。你見到系統、見到規律、見到出手嘅最佳時機。人哋話你好好彩,你就話呢個係『準備』撞正一個 Excel 表。頂得住壓力,做 group project 嗰陣你就係大殺器。個 plan?你已經寫咗喇。",
          "zh-cn": "大家在应对当下的时候,你已经在推演了。你能看到系统、规律,还有出手的最佳时机。别人说你运气好,你说这只是『准备』撞上了一张表格。压力再大都稳,做小组作业的时候你就是大杀器。计划?你早就写好了。"
        },
        palette: ["#1f2937", "#64748b", "#38bdf8", "#e2e8f0"],
        vibe: {
          en: ["chess brain", "pattern spotting", "calm", "checklists", "quiet wins"],
          "zh-hk": ["象棋腦", "識睇規律", "冷靜", "清單控", "低調贏"],
          "zh-cn": ["象棋脑", "识别规律", "冷静", "清单控", "低调赢"]
        },
        stats: [
          { label: { en: "Foresight", "zh-hk": "預見力", "zh-cn": "预见力" }, value: 95 },
          { label: { en: "Composure", "zh-hk": "淡定程度", "zh-cn": "沉稳程度" }, value: 90 },
          { label: { en: "Winging it", "zh-hk": "臨場亂 up", "zh-cn": "临场瞎搞" }, value: 15 }
        ]
      },
      {
        id: "rebel", emoji: "🔥",
        name: { en: "The Rebel", "zh-hk": "反叛者", "zh-cn": "反叛者" },
        tagline: { en: "Rules are just suggestions with confidence issues.", "zh-hk": "規矩?不過係唔夠膽嘅建議啫。", "zh-cn": "规矩?不过是没底气的建议。" },
        description: {
          en: "You question everything — not to be difficult, but because 'that's how it's always been done' has never once impressed you. You move first, apologize rarely, and somehow you're usually right. Every revolution starts with someone like you saying 'why not?'",
          "zh-hk": "你乜都質疑——唔係想扮硬頸,而係『一直以嚟都係咁做』呢句嘢從來都說服唔到你。你行先,少講 sorry,而奇妙嘅係你多數都啱。每一場革命,都係由一個好似你咁嘅人問一句『點解唔得?』開始。",
          "zh-cn": "你什么都质疑——不是想找茬,而是『一直以来都是这样做』从来说服不了你。你先行动,很少道歉,而神奇的是你多数时候都是对的。每一场变革,都是从一个像你这样的人问『为什么不行?』开始的。"
        },
        palette: ["#ef4444", "#111111", "#f97316", "#fde047"],
        vibe: {
          en: ["why not", "first mover", "against the grain", "spark", "unfiltered"],
          "zh-hk": ["點解唔得", "第一個郁", "逆流而上", "火花", "唔加修飾"],
          "zh-cn": ["为什么不行", "第一个行动", "逆流而上", "火花", "不加修饰"]
        },
        stats: [
          { label: { en: "Courage", "zh-hk": "膽量", "zh-cn": "胆量" }, value: 96 },
          { label: { en: "Independence", "zh-hk": "獨立性", "zh-cn": "独立性" }, value: 93 },
          { label: { en: "Asking permission", "zh-hk": "問準先做", "zh-cn": "先问过再做" }, value: 8 }
        ]
      },
      {
        id: "nurturer", emoji: "🌿",
        name: { en: "The Nurturer", "zh-hk": "守護者", "zh-cn": "守护者" },
        tagline: { en: "The glue. The safe place. The group's secret weapon.", "zh-hk": "維繫大家嘅膠水,係安全島,亦係全組嘅隱藏武器。", "zh-cn": "是粘合剂,是安全岛,也是全组的隐藏王牌。" },
        description: {
          en: "You remember birthdays, notice moods, and text back. Around you, people become better versions of themselves — and you make it look effortless. Being the strong, warm one is a superpower, and yours is fully charged. Just remember to refill your own cup, too.",
          "zh-hk": "你記得晒大家生日、留意到情緒變化,仲會覆返 message。喺你附近,人哋會不自覺變成更好嘅自己——而你做起嚟仲好似毫不費力。做嗰個又堅強又溫暖嘅人係一種超能力,而你嘅電量成日都滿格。不過記住,都要留返啲畀自己。",
          "zh-cn": "你记得大家的生日、留意到情绪的变化,还会认真回消息。在你身边,人们会不自觉变成更好的自己——而你做起来还毫不费力。既坚强又温暖是一种超能力,而你的电量一直都是满的。只是别忘了,也要留一点给自己。"
        },
        palette: ["#34d399", "#a7f3d0", "#fbbf24", "#7c5c3e"],
        vibe: {
          en: ["safe space", "remembers everything", "warm", "steady", "secretly the leader"],
          "zh-hk": ["安全島", "咩都記得", "溫暖", "穩陣", "暗地裡嘅話事人"],
          "zh-cn": ["安全空间", "什么都记得", "温暖", "稳", "暗地里的话事人"]
        },
        stats: [
          { label: { en: "Emotional intelligence", "zh-hk": "情商", "zh-cn": "情商" }, value: 96 },
          { label: { en: "Loyalty", "zh-hk": "忠誠度", "zh-cn": "忠诚度" }, value: 94 },
          { label: { en: "Saying no", "zh-hk": "拒絕人嘅能力", "zh-cn": "拒绝别人的能力" }, value: 28 }
        ]
      },
      {
        id: "explorer", emoji: "🧭",
        name: { en: "The Explorer", "zh-hk": "探索者", "zh-cn": "探索者" },
        tagline: { en: "The horizon keeps calling, and you keep answering.", "zh-hk": "地平線不停喺度叫,你就不停應。", "zh-cn": "地平线一直在召唤,你一直在应答。" },
        description: {
          en: "Comfort zones bore you. You collect experiences like others collect stuff — new streets, new foods, new versions of yourself. Your curiosity is contagious and your camera roll is a travel documentary. Somewhere out there, an unplanned detour has your name on it.",
          "zh-hk": "舒適圈只會悶親你。你收集經歷嘅方式好似人哋收集物件咁——新嘅街、新嘅嘢食、新版本嘅自己。你嘅好奇心會傳染,你部電話相簿根本就係一套旅遊紀錄片。喺某處,一個冇計劃嘅彎路,正等緊你去行。",
          "zh-cn": "舒适圈只会让你觉得闷。你收集经历的方式就像别人收集东西——新的街道、新的食物、新版本的自己。你的好奇心会传染,你的手机相册就是一部旅行纪录片。在某个地方,一个没计划的弯路正等着你去走。"
        },
        palette: ["#0ea5e9", "#f59e0b", "#14532d", "#f5deb3"],
        vibe: {
          en: ["detours", "window seat", "try everything", "curiosity", "restless"],
          "zh-hk": ["繞路", "窗口位", "乜都試", "好奇心", "坐唔定"],
          "zh-cn": ["绕路", "靠窗座位", "什么都试", "好奇心", "坐不住"]
        },
        stats: [
          { label: { en: "Curiosity", "zh-hk": "好奇心", "zh-cn": "好奇心" }, value: 97 },
          { label: { en: "Adaptability", "zh-hk": "適應力", "zh-cn": "适应力" }, value: 92 },
          { label: { en: "Staying put", "zh-hk": "留喺原地", "zh-cn": "原地不动" }, value: 12 }
        ]
      }
    ],
    questions: [
      {
        text: { en: "A free weekend appears. First instinct?", "zh-hk": "突然有個自由週末,你第一個反應係?", "zh-cn": "突然多出一个自由周末,你的第一反应是?" },
        options: [
          { emoji: "🚗", label: { en: "Road trip. Destination optional", "zh-hk": "自駕遊,去邊度都得", "zh-cn": "自驾游,目的地随意" }, weights: { explorer: 2, rebel: 1 } },
          { emoji: "🎨", label: { en: "Finally start that creative project", "zh-hk": "終於可以開始嗰個創作 project", "zh-cn": "终于可以开始那个创作项目" }, weights: { dreamer: 2 } },
          { emoji: "🏡", label: { en: "Host — everyone's coming over", "zh-hk": "開 party——大家嚟我度", "zh-cn": "开局——大家来我这聚" }, weights: { nurturer: 2 } },
          { emoji: "📊", label: { en: "Reorganize your life. It's fun. Really", "zh-hk": "重新整理人生,真心覺得幾好玩", "zh-cn": "重新整理人生,真的挺好玩" }, weights: { strategist: 2 } }
        ]
      },
      {
        text: { en: "Your friend has a crisis at 1am. You…", "zh-hk": "朋友半夜一點有急事揾你,你會…", "zh-cn": "朋友凌晨一点有急事找你,你会…" },
        options: [
          { emoji: "📞", label: { en: "Answer on the first ring, obviously", "zh-hk": "響第一聲就即刻接,梗係啦", "zh-cn": "响第一声就秒接,当然了" }, weights: { nurturer: 2 } },
          { emoji: "🧩", label: { en: "Build a step-by-step exit plan", "zh-hk": "一步步幫佢諗個脫身方案", "zh-cn": "一步步帮TA制定脱身方案" }, weights: { strategist: 2, nurturer: 1 } },
          { emoji: "🚕", label: { en: "Show up at their door in 20 minutes", "zh-hk": "廿分鐘內就出現喺佢門口", "zh-cn": "二十分钟内出现在TA门口" }, weights: { rebel: 1, explorer: 2 } },
          { emoji: "🌌", label: { en: "Talk about the big picture until it feels small", "zh-hk": "同佢傾下大局,直到件事變得唔再咁大", "zh-cn": "跟TA聊聊大局,直到这件事显得没那么大" }, weights: { dreamer: 2 } }
        ]
      },
      {
        text: { en: "In a group project, you are…", "zh-hk": "喺 group project 入面,你係…", "zh-cn": "在小组作业里,你是…" },
        options: [
          { emoji: "🗺️", label: { en: "The one with the plan by minute two", "zh-hk": "兩分鐘內就有 plan 嗰個", "zh-cn": "两分钟内就拿出计划的那个" }, weights: { strategist: 2 } },
          { emoji: "💡", label: { en: "The one with the wild idea that works", "zh-hk": "諗到癲但又真係 work 嘅 idea 嗰個", "zh-cn": "想出离谱但真的靠谱的点子的那个" }, weights: { dreamer: 2, rebel: 1 } },
          { emoji: "🤝", label: { en: "The one keeping everyone sane", "zh-hk": "令到大家保持理智嗰個", "zh-cn": "让大家保持理智的那个" }, weights: { nurturer: 2 } },
          { emoji: "😤", label: { en: "The one questioning the assignment", "zh-hk": "質疑份功課本身嘅嗰個", "zh-cn": "质疑这份作业本身的那个" }, weights: { rebel: 2 } }
        ]
      },
      {
        text: { en: "Pick a superpower.", "zh-hk": "選一種超能力。", "zh-cn": "选一种超能力。" },
        options: [
          { emoji: "🔮", label: { en: "Seeing the future", "zh-hk": "預知未來", "zh-cn": "预知未来" }, weights: { strategist: 2, dreamer: 1 } },
          { emoji: "🕊️", label: { en: "Flight — total freedom", "zh-hk": "飛行——完全自由", "zh-cn": "飞行——彻底自由" }, weights: { explorer: 2, dreamer: 1 } },
          { emoji: "💚", label: { en: "Healing people instantly", "zh-hk": "即刻治癒人", "zh-cn": "瞬间治愈别人" }, weights: { nurturer: 2 } },
          { emoji: "⚡", label: { en: "Unstoppable. Immovable. Both", "zh-hk": "誰都攔唔到、誰都郁唔到,兩樣都要", "zh-cn": "谁都挡不住、谁都推不动,两个都要" }, weights: { rebel: 2 } }
        ]
      },
      {
        text: { en: "What annoys you most?", "zh-hk": "最令你唔爽嘅係咩?", "zh-cn": "最让你不爽的是什么?" },
        options: [
          { emoji: "🐌", label: { en: "People with no ambition to grow", "zh-hk": "冇心機進步嘅人", "zh-cn": "没有上进心的人" }, weights: { explorer: 1, rebel: 2 } },
          { emoji: "🙉", label: { en: "People who don't listen", "zh-hk": "唔聽人講嘢嘅人", "zh-cn": "不听人说话的人" }, weights: { nurturer: 2 } },
          { emoji: "🎲", label: { en: "Winging things that deserved a plan", "zh-hk": "本來應該有 plan 嘅嘢,居然亂 up", "zh-cn": "本该有计划的事,居然临时瞎搞" }, weights: { strategist: 2 } },
          { emoji: "🧱", label: { en: "'Be realistic'", "zh-hk": "「現實啲啦」", "zh-cn": "「现实一点吧」" }, weights: { dreamer: 2, rebel: 1 } }
        ]
      },
      {
        text: { en: "Choose a quote.", "zh-hk": "選一句名言。", "zh-cn": "选一句名言。" },
        options: [
          { emoji: "🌠", label: { en: "\"Imagination is everything.\"", "zh-hk": "「想像力就係一切。」", "zh-cn": "「想象力就是一切。」" }, weights: { dreamer: 2 } },
          { emoji: "🏹", label: { en: "\"Fortune favors the prepared.\"", "zh-hk": "「機會只留畀有準備嘅人。」", "zh-cn": "「机会只留给有准备的人。」" }, weights: { strategist: 2 } },
          { emoji: "🌍", label: { en: "\"Not all who wander are lost.\"", "zh-hk": "「唔係所有游蕩嘅人都係迷路。」", "zh-cn": "「不是所有流浪的人都迷失了方向。」" }, weights: { explorer: 2 } },
          { emoji: "✊", label: { en: "\"Well-behaved people rarely make history.\"", "zh-hk": "「乖乖哋嘅人好少會創造歷史。」", "zh-cn": "「乖乖听话的人很少能创造历史。」" }, weights: { rebel: 2, nurturer: 1 } }
        ]
      },
      {
        text: { en: "Your legacy, ideally?", "zh-hk": "你希望留低嘅嘢係?", "zh-cn": "你希望留下的东西是?" },
        options: [
          { emoji: "🏛️", label: { en: "I built something that outlasted me", "zh-hk": "我建立咗一樣比我更長久嘅嘢", "zh-cn": "我建立了一样比我更长久的东西" }, weights: { strategist: 2, dreamer: 1 } },
          { emoji: "❤️", label: { en: "I made people feel truly seen", "zh-hk": "我令人哋真真正正感受到被睇見", "zh-cn": "我让别人真正感受到被看见" }, weights: { nurturer: 2 } },
          { emoji: "🗻", label: { en: "I went everywhere and missed nothing", "zh-hk": "我行遍晒每個角落,冇錯過任何嘢", "zh-cn": "我走遍了每个角落,什么都没错过" }, weights: { explorer: 2 } },
          { emoji: "💥", label: { en: "I changed the rules of the game", "zh-hk": "我改咗成個遊戲規則", "zh-cn": "我改写了整个游戏规则" }, weights: { rebel: 2 } }
        ]
      }
    ]
  });
})();
