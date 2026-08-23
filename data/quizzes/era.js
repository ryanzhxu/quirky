/* Quirky quiz data — "Which era are you?"
   Localized content follows the { en, "zh-hk", "zh-cn" } pattern documented
   in data/quizzes/aesthetic.js. Non-text fields (id, emoji, accent, palette,
   weights, stat values) stay as plain values. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};
  Quirky.data.quizzes = Quirky.data.quizzes || [];

  Quirky.data.quizzes.push({
    id: "era",
    title: { en: "Which era are you?", "zh-hk": "你屬於邊個年代?", "zh-cn": "你属于哪个年代?" },
    subtitle: { en: "Your soul has a timestamp. Let's find it.", "zh-hk": "你個靈魂係有時間戳嘅,一齊揾出嚟。", "zh-cn": "你的灵魂有个时间戳,一起找出来。" },
    emoji: "⏳",
    accent: "#7dd3fc",
    results: [
      {
        id: "neon80s", emoji: "📼",
        name: { en: "'80s Neon", "zh-hk": "80年代霓虹", "zh-cn": "80年代霓虹" },
        tagline: { en: "Maximum volume. Maximum everything.", "zh-hk": "聲浪開到盡,乜都開到盡。", "zh-cn": "音量拉满,一切都拉满。" },
        description: {
          en: "You are synthwave in human form. Big dreams, bigger energy, zero interest in playing it small. You believe life should feel like a montage — and around you, it usually does. The '80s built icons, and you clearly got the memo.",
          "zh-hk": "你就係 synthwave 嘅人形版。大大個夢想,更大嘅能量,完全冇興趣縮埋一角。你相信人生應該好似蒙太奇咁靚,而喺你身邊,通常真係咁。80年代做出咗一班 icon,而你明顯收到咗嗰個 memo。",
          "zh-cn": "你就是synthwave本人。梦想很大,能量更大,完全没兴趣低调。你相信人生应该像蒙太奇一样精彩,而在你身边,通常也确实如此。80年代造就了一批icon,而你显然收到了那份备忘录。"
        },
        palette: ["#ff2975", "#00f0ff", "#2d0b59", "#ffd319"],
        vibe: {
          en: ["synthwave", "arcade", "neon lights", "power moves", "montage energy"],
          "zh-hk": ["合成器音樂", "機鋪", "霓虹燈", "霸氣動作", "蒙太奇能量"],
          "zh-cn": ["合成器音乐", "街机厅", "霓虹灯", "霸气操作", "蒙太奇能量"]
        },
        stats: [
          { label: { en: "Main character energy", "zh-hk": "主角光環", "zh-cn": "主角光环" }, value: 95 },
          { label: { en: "Volume", "zh-hk": "音量", "zh-cn": "音量" }, value: 92 },
          { label: { en: "Chill", "zh-hk": "放鬆指數", "zh-cn": "松弛感" }, value: 25 }
        ]
      },
      {
        id: "kid90s", emoji: "📟",
        name: { en: "'90s Soul", "zh-hk": "90年代靈魂", "zh-cn": "90年代灵魂" },
        tagline: { en: "Golden-hour nostalgia, guaranteed.", "zh-hk": "黃金時段嘅懷舊感,保證有。", "zh-cn": "黄金时段的怀旧感,包你满意。" },
        description: {
          en: "You are the human version of a mixtape someone actually put thought into. Loyal, a little ironic, allergic to trying too hard. You value real ones and real things — flannel, film cameras, staying out until the streetlights come on.",
          "zh-hk": "你就係人版嘅精心製作 mixtape。忠誠、有啲小反諷、對『用力過度』有敏感反應。你重視真實嘅人同真實嘅嘢——絨布衫、菲林相機、玩到街燈著晒先返屋企。",
          "zh-cn": "你就是人版的用心制作的mixtape。忠诚、带点小反讽、对『用力过猛』过敏。你在乎真实的人和真实的东西——法兰绒衬衫、胶片相机、玩到路灯亮了才回家。"
        },
        palette: ["#3b6b4f", "#c46a3c", "#e8d8b0", "#4a4a68"],
        vibe: {
          en: ["mixtapes", "flannel", "blockbuster nights", "irony", "real ones"],
          "zh-hk": ["自製 mixtape", "格仔絨布衫", "租碟之夜", "小反諷", "真心朋友"],
          "zh-cn": ["自制mixtape", "格纹法兰绒", "租碟之夜", "小反讽", "真心朋友"]
        },
        stats: [
          { label: { en: "Authenticity", "zh-hk": "真實感", "zh-cn": "真实感" }, value: 94 },
          { label: { en: "Nostalgia depth", "zh-hk": "懷舊深度", "zh-cn": "怀旧深度" }, value: 90 },
          { label: { en: "Hype-chasing", "zh-hk": "追熱話程度", "zh-cn": "追热点程度" }, value: 18 }
        ]
      },
      {
        id: "y2kera", emoji: "💽",
        name: { en: "Y2K Dreamer", "zh-hk": "Y2K 造夢者", "zh-cn": "Y2K造梦者" },
        tagline: { en: "Living in the shiny future we were promised.", "zh-hk": "活喺當年答應我哋嗰個閃閃發光嘅未來度。", "zh-cn": "活在当年承诺我们的那个闪闪发亮的未来里。" },
        description: {
          en: "You believe technology should sparkle and the future should be FUN. Optimistic, glossy, always three tabs deep into something exciting. You bring 'new millennium energy' to every room — the kind of person who makes tomorrow feel like a party.",
          "zh-hk": "你相信科技應該閃閃發光,未來應該好玩到爆。樂觀、有光澤感、成日開住三個分頁追緊啲刺激嘢。你去到邊個場合都帶住『新千禧能量』——係嗰種可以令『聽日』都變成一場 party 嘅人。",
          "zh-cn": "你相信科技应该闪闪发亮,未来应该超好玩。乐观、有光泽感、总是同时开着三个标签页追着什么刺激的事。你走到哪都带着『新千禧能量』——就是那种能让『明天』都变成一场派对的人。"
        },
        palette: ["#ff6ec7", "#8ab4ff", "#d9d9e8", "#f4f92a"],
        vibe: {
          en: ["chrome", "flip phones", "pop hooks", "optimism", "sparkle"],
          "zh-hk": ["電鍍質感", "揭蓋電話", "洗腦副歌", "樂觀", "閃亮"],
          "zh-cn": ["电镀质感", "翻盖手机", "洗脑副歌", "乐观", "闪亮"]
        },
        stats: [
          { label: { en: "Future optimism", "zh-hk": "對未來嘅樂觀", "zh-cn": "对未来的乐观" }, value: 93 },
          { label: { en: "Gloss", "zh-hk": "光澤感", "zh-cn": "光泽感" }, value: 91 },
          { label: { en: "Minimalism", "zh-hk": "極簡程度", "zh-cn": "极简程度" }, value: 14 }
        ]
      },
      {
        id: "tumblr2010s", emoji: "🎧",
        name: { en: "2010s Tumblr", "zh-hk": "2010年代 Tumblr", "zh-cn": "2010年代Tumblr" },
        tagline: { en: "Soft grunge heart, curated everything.", "zh-hk": "內心係 soft grunge,乜都要精心策展。", "zh-cn": "内心是soft grunge,什么都要精心策展。" },
        description: {
          en: "You felt things deeply before it was an aesthetic. Indie playlists, triangle tattoo concepts, a quote for every mood. You turned introspection into an art form, and honestly the internet has never been as sincere as your reblogs were.",
          "zh-hk": "你感受得深,喺呢種成為潮流之前已經係咁。獨立樂隊歌單、三角紋身概念、每種心情都有一句啱嘅 quote。你將內省變成一種藝術形式,講真,呢個網絡世界從來冇你轉發嘅帖咁真誠過。",
          "zh-cn": "你的感受一直很深,在这变成一种审美之前就已经这样。独立乐队歌单、三角形纹身的构思、每种心情都配得上一句quote。你把内省变成一种艺术形式,说实话,这个互联网再也没有你当年转发的帖子那么真诚过。"
        },
        palette: ["#2e2e3a", "#8c6d8f", "#b0c4de", "#e0aFa0"],
        vibe: {
          en: ["indie playlists", "polaroids", "deep captions", "fairy lights", "feels"],
          "zh-hk": ["獨立歌單", "寶麗來", "深度文案", "串燈", "感覺爆棚"],
          "zh-cn": ["独立歌单", "拍立得", "深度文案", "串灯", "感性爆棚"]
        },
        stats: [
          { label: { en: "Emotional depth", "zh-hk": "情感深度", "zh-cn": "情感深度" }, value: 94 },
          { label: { en: "Curation skill", "zh-hk": "策展能力", "zh-cn": "策展能力" }, value: 90 },
          { label: { en: "Posting without overthinking", "zh-hk": "唔諗咁多就 post", "zh-cn": "不多想就发" }, value: 20 }
        ]
      },
      {
        id: "rightnow", emoji: "📱",
        name: { en: "Right Now", "zh-hk": "就係而家", "zh-cn": "就是现在" },
        tagline: { en: "Terminally online, thriving anyway.", "zh-hk": "網上癮君子,但都照樣活得好。", "zh-cn": "重度网瘾,但依然过得很好。" },
        description: {
          en: "You are fluent in the current moment — the memes, the micro-trends, the group-chat lore. You adapt faster than the algorithm and you know nostalgia is fun but the present is where the plot happens. Honestly? Iconic behavior.",
          "zh-hk": "你對當下呢一刻好熟——meme、微潮流、群組入面嘅『前傳』你全部知。你適應嘅速度快過算法,你亦都知道懷舊好玩,但劇情永遠係發生喺『而家』。講真?呢個就係經典行為。",
          "zh-cn": "你对当下这一刻了如指掌——梗图、微潮流、群聊里的『黑话』你全都懂。你适应的速度比算法还快,你也知道怀旧是好玩,但剧情永远发生在『现在』。说实话?这就是经典行为。"
        },
        palette: ["#0f0f14", "#c8ff00", "#ff5ea8", "#66e0ff"],
        vibe: {
          en: ["micro-trends", "group-chat lore", "hyper-aware", "adaptive", "unbothered"],
          "zh-hk": ["微潮流", "群組梗", "超敏銳", "適應力強", "毫不在乎"],
          "zh-cn": ["微潮流", "群聊黑话", "超敏锐", "适应力强", "毫不在意"]
        },
        stats: [
          { label: { en: "Trend fluency", "zh-hk": "潮流觸覺", "zh-cn": "潮流嗅觉" }, value: 96 },
          { label: { en: "Adaptability", "zh-hk": "適應力", "zh-cn": "适应力" }, value: 92 },
          { label: { en: "Screen-time honesty", "zh-hk": "屏幕使用時間嘅誠實度", "zh-cn": "屏幕使用时间的诚实度" }, value: 35 }
        ]
      }
    ],
    questions: [
      {
        text: { en: "Pick a way to spend a Friday night.", "zh-hk": "選一種過星期五晚嘅方式。", "zh-cn": "选一种度过周五夜晚的方式。" },
        options: [
          { emoji: "🕹️", label: { en: "Arcade, then late-night diner", "zh-hk": "打機鋪,再去食夜宵", "zh-cn": "去街机厅,再去吃夜宵" }, weights: { neon80s: 2, kid90s: 1 } },
          { emoji: "📼", label: { en: "Movie night with physical media", "zh-hk": "睇碟之夜,要實體碟先算", "zh-cn": "看碟之夜,要实体碟才算数" }, weights: { kid90s: 2 } },
          { emoji: "🪩", label: { en: "Getting ready IS the party", "zh-hk": "扮靚嗰個過程本身就係 party", "zh-cn": "打扮的过程本身就是派对" }, weights: { y2kera: 2, rightnow: 1 } },
          { emoji: "🕯️", label: { en: "Playlist, journal, fairy lights", "zh-hk": "播歌單、寫日記、開串燈", "zh-cn": "放歌单、写日记、开串灯" }, weights: { tumblr2010s: 2 } }
        ]
      },
      {
        text: { en: "Your text message style?", "zh-hk": "你打字嘅風格?", "zh-cn": "你的打字风格?" },
        options: [
          { emoji: "🔥", label: { en: "ALL CAPS WITH CONVICTION", "zh-hk": "成句大草加感嘆號,超有信念", "zh-cn": "全部大写加感叹号,超有信念" }, weights: { neon80s: 2 } },
          { emoji: "😌", label: { en: "lowercase, softly devastating", "zh-hk": "全部細階,靜靜哋戳中你", "zh-cn": "全小写,悄悄戳中你" }, weights: { tumblr2010s: 2 } },
          { emoji: "💬", label: { en: "Abbreviations from 2003 (brb, g2g)", "zh-hk": "2003 年式簡寫(brb、g2g)", "zh-cn": "2003年风格的缩写(brb、g2g)" }, weights: { y2kera: 2, kid90s: 1 } },
          { emoji: "💀", label: { en: "Just a meme. It says everything", "zh-hk": "淨係 send 一個 meme,乜都講哂", "zh-cn": "只发一个meme,什么都说清楚了" }, weights: { rightnow: 2 } }
        ]
      },
      {
        text: { en: "Choose an accessory.", "zh-hk": "選一件配飾。", "zh-cn": "选一件配饰。" },
        options: [
          { emoji: "🕶️", label: { en: "Mirrored aviators", "zh-hk": "反光飛行員太陽眼鏡", "zh-cn": "反光飞行员墨镜" }, weights: { neon80s: 2, kid90s: 1 } },
          { emoji: "📿", label: { en: "Friendship bracelet, original owner", "zh-hk": "原裝嘅友誼手繩", "zh-cn": "原装的友谊手链" }, weights: { kid90s: 2, tumblr2010s: 1 } },
          { emoji: "📱", label: { en: "Phone charm + chrome case", "zh-hk": "電話飾物加電鍍殼", "zh-cn": "手机挂饰加电镀壳" }, weights: { y2kera: 2, rightnow: 1 } },
          { emoji: "🎧", label: { en: "Wired headphones (on purpose)", "zh-hk": "有線耳機(刻意咁樣)", "zh-cn": "有线耳机(故意这样)" }, weights: { tumblr2010s: 2, rightnow: 1 } }
        ]
      },
      {
        text: { en: "What's your relationship with trends?", "zh-hk": "你同潮流嘅關係係?", "zh-cn": "你和潮流的关系是?" },
        options: [
          { emoji: "🚀", label: { en: "I don't follow them, I AM one", "zh-hk": "我唔追潮流,我本身就係潮流", "zh-cn": "我不追潮流,我本身就是潮流" }, weights: { neon80s: 2, rightnow: 1 } },
          { emoji: "🙄", label: { en: "Trends are a scam, quality is forever", "zh-hk": "潮流都係呃人,質量先係永恆", "zh-cn": "潮流都是骗人的,质量才是永恒" }, weights: { kid90s: 2 } },
          { emoji: "✨", label: { en: "If it sparkles, I'm in", "zh-hk": "只要閃閃發光,我就入坑", "zh-cn": "只要闪闪发亮,我就入坑" }, weights: { y2kera: 2 } },
          { emoji: "⚡", label: { en: "I know them all. I choose selectively", "zh-hk": "我全部都知,不過我揀緊先跟", "zh-cn": "我全都知道,只是有选择地跟" }, weights: { rightnow: 2, tumblr2010s: 1 } }
        ]
      },
      {
        text: { en: "Pick a feeling.", "zh-hk": "選一種感覺。", "zh-cn": "选一种感觉。" },
        options: [
          { emoji: "🌆", label: { en: "Driving at night, city lights blurring", "zh-hk": "夜晚揸車,城市燈光變成一片模糊", "zh-cn": "夜晚开车,城市灯光变得模糊一片" }, weights: { neon80s: 2, tumblr2010s: 1 } },
          { emoji: "🌤️", label: { en: "Summer afternoon, nowhere to be", "zh-hk": "夏日下晝,乜都唔使做", "zh-cn": "夏日午后,什么都不用做" }, weights: { kid90s: 2 } },
          { emoji: "🎢", label: { en: "The drop before the chorus hits", "zh-hk": "副歌爆發前嗰一下 drop", "zh-cn": "副歌爆发前的那一下drop" }, weights: { y2kera: 2, neon80s: 1 } },
          { emoji: "🌧️", label: { en: "Rain on the window, tea in hand", "zh-hk": "雨點打喺窗,手揸住杯茶", "zh-cn": "雨点打在窗上,手里端着杯茶" }, weights: { tumblr2010s: 2 } }
        ]
      },
      {
        text: { en: "Your camera of choice?", "zh-hk": "你會用邊種相機?", "zh-cn": "你会用哪种相机?" },
        options: [
          { emoji: "📸", label: { en: "Digital camera with the date stamp", "zh-hk": "有日期印嘅數碼相機", "zh-cn": "带日期印的数码相机" }, weights: { y2kera: 2, kid90s: 1 } },
          { emoji: "🎞️", label: { en: "Film. The wait is the point", "zh-hk": "菲林——等待本身先係重點", "zh-cn": "胶片——等待本身才是重点" }, weights: { kid90s: 2, tumblr2010s: 1 } },
          { emoji: "🤳", label: { en: "Phone, 0.5x, no hesitation", "zh-hk": "電話,0.5 倍,毫不猶豫", "zh-cn": "手机,0.5倍,毫不犹豫" }, weights: { rightnow: 2 } },
          { emoji: "📹", label: { en: "Camcorder for the archive", "zh-hk": "攝錄機,專登留返做紀錄", "zh-cn": "摄像机,专门留作记录" }, weights: { neon80s: 2 } }
        ]
      },
      {
        text: { en: "Choose a life motto.", "zh-hk": "選一句人生座右銘。", "zh-cn": "选一句人生座右铭。" },
        options: [
          { emoji: "💪", label: { en: "Go big or go home", "zh-hk": "唔做到盡,不如唔好做", "zh-cn": "要么做到极致,要么别做" }, weights: { neon80s: 2 } },
          { emoji: "🧢", label: { en: "Keep it real", "zh-hk": "做返自己,keep it real", "zh-cn": "做真实的自己" }, weights: { kid90s: 2, rightnow: 1 } },
          { emoji: "🌈", label: { en: "The future is bright and I'm wearing it", "zh-hk": "未來一片光明,而我著緊佢", "zh-cn": "未来一片光明,而我穿着它" }, weights: { y2kera: 2 } },
          { emoji: "🖤", label: { en: "Feel everything, apologize for nothing", "zh-hk": "乜感受都要感受晒,乜都唔使道歉", "zh-cn": "什么都要感受到,什么都不必道歉" }, weights: { tumblr2010s: 2 } }
        ]
      }
    ]
  });
})();
