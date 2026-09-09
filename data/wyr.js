/* Quirky dataset — Would You Rather (daily either/or dilemma).
   One dilemma a day, picked via Quirky.daily.pickDaily (cycles the WHOLE pool
   before any repeat) — same class as connections/telepathy, so pool size IS
   days-to-repeat. Release floor is 40 entries; this pilot ships fewer.

   Rules for authors:
   - Opinions and tradeoffs only. Nothing that could be true or false about
     the world (that's bluff's job), no real named people, no politics, no
     religion, nothing sexual. Every option must be pickable without
     embarrassment on a public share — this is a share-card app before it is
     anything else.
   - Durable. No current events, no "the current X", nothing that needs
     re-checking next year.
   - Both sides must be genuinely takeable. If one option is strictly worse,
     it isn't a dilemma, it's a quiz.
   - `lean` is an editorial hunch, never a measurement. Quirky counts no
     votes. A number may only appear via `est` + `source` TOGETHER, citing a
     real published poll — enforced by the data test.
   - Transcreated like bluff.js, not translated. Swap referents to the
     locally natural one inside the entry. zh-hk is spoken Cantonese 口語，
     zh-tw is Taiwan Mandarin with zero Cantonese particles and zero HK
     vocabulary (軟體/網路/影片/螢幕，never 軟件/網絡/視頻/屏幕)；zh-cn is
     mainland casual Simplified.
   - Full-width punctuation in all CJK text — ，。？！；never the ASCII forms.
   - NOT append-only (unlike takes.js/telepathy.js/connections.js). No pool
     index is encoded anywhere: the share link carries a day number, the
     history log stores `id`. Entries may be inserted, reordered or removed.
     Only the `id` string is permanent — never reuse it for different content.
   - Every zh string in this file needs a native human read before it is
     prod-trusted, zh-tw most of all (register, not just purity, is the risk
     an automated test cannot judge — see CLAUDE.md). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.wyr = [

    { id: "early-late", lean: "a", est: null, source: null,
      stem: {
        en: "Would you rather always be 20 minutes early, or always be 5 minutes late?",
        "zh-tw": "你寧願永遠早到二十分鐘，還是永遠遲到五分鐘？",
        "zh-hk": "你寧願永遠早到二十分鐘，定係永遠遲到五分鐘？",
        "zh-cn": "你宁愿永远早到二十分钟，还是永远迟到五分钟？" },
      a: { e: "⏰",
        en: { text: "Always 20 minutes early", case: "Nothing ever goes wrong. You just wait, a lot." },
        "zh-tw": { text: "永遠早到 20 分鐘", case: "什麼都不會出錯，代價是你一直在等。" },
        "zh-hk": { text: "永遠早到 20 分鐘", case: "咩事都出唔到錯，不過你成世都喺度等。" },
        "zh-cn": { text: "永远早到 20 分钟", case: "什么都不会出错，代价是你一直在等。" } },
      b: { e: "🐢",
        en: { text: "Always 5 minutes late", case: "You never waste a minute. Everyone else waits for you." },
        "zh-tw": { text: "永遠遲到 5 分鐘", case: "一分鐘都不浪費，但等的人變成別人。" },
        "zh-hk": { text: "永遠遲到 5 分鐘", case: "一秒都唔嘥，不過等你嘅係其他人。" },
        "zh-cn": { text: "永远迟到 5 分钟", case: "一分钟都不浪费，但等的人变成别人。" } } },

    { id: "music-or-screens", lean: "b", est: null, source: null,
      stem: {
        en: "Would you rather give up music forever, or give up films and shows forever?",
        "zh-tw": "你寧願這輩子沒有音樂，還是這輩子沒有電影和影集？",
        "zh-hk": "你寧願一世冇音樂，定係一世冇電影同劇集？",
        "zh-cn": "你宁愿这辈子没有音乐，还是这辈子没有电影和剧集？" },
      a: { e: "🎧",
        en: { text: "Give up music", case: "You keep every film, every series, every story ever told." },
        "zh-tw": { text: "永遠沒有音樂", case: "換來所有電影、影集和故事。" },
        "zh-hk": { text: "永遠冇音樂", case: "換返所有電影、劇集同故事。" },
        "zh-cn": { text: "永远没有音乐", case: "换来所有电影、剧集和故事。" } },
      b: { e: "🎬",
        en: { text: "Give up films and shows", case: "You keep every song — the thing that follows you everywhere." },
        "zh-tw": { text: "永遠沒有電影和影集", case: "換來每一首歌，走到哪裡都跟著你。" },
        "zh-hk": { text: "永遠冇電影同劇集", case: "換返每一首歌，行到邊都跟住你。" },
        "zh-cn": { text: "永远没有电影和剧集", case: "换来每一首歌，走到哪儿都跟着你。" } } },

    { id: "hot-cold", lean: "b", est: null, source: null,
      stem: {
        en: "Would you rather always be slightly too hot, or slightly too cold?",
        "zh-tw": "你寧願永遠有點熱，還是永遠有點冷？",
        "zh-hk": "你寧願成日都熱少少，定係凍少少？",
        "zh-cn": "你宁愿永远有点热，还是永远有点冷？" },
      a: { e: "🥵",
        en: { text: "Slightly too hot", case: "Never stiff, never shivering, never hunting for a jacket." },
        "zh-tw": { text: "永遠有點熱", case: "不會冷到發抖，也不用一直找外套。" },
        "zh-hk": { text: "永遠熱少少", case: "唔會凍到僵，唔使成日搵外套。" },
        "zh-cn": { text: "永远有点热", case: "不会冷到发抖，也不用一直找外套。" } },
      b: { e: "🥶",
        en: { text: "Slightly too cold", case: "You can always add a layer. You cannot take off your skin." },
        "zh-tw": { text: "永遠有點冷", case: "冷可以加一件，熱起來就沒辦法了。" },
        "zh-hk": { text: "永遠凍少少", case: "凍就加件衫，熱就冇符。" },
        "zh-cn": { text: "永远有点冷", case: "冷可以加一件，热起来就没办法了。" } } },

    { id: "flights-or-food", lean: "b", est: null, source: null,
      stem: {
        en: "Would you rather have every flight free for life, or every meal free for life?",
        "zh-tw": "你寧願一輩子搭飛機免費，還是一輩子吃飯免費？",
        "zh-hk": "你寧願一世搭飛機唔使錢，定係一世食嘢唔使錢？",
        "zh-cn": "你宁愿一辈子坐飞机免费，还是一辈子吃饭免费？" },
      a: { e: "✈️",
        en: { text: "Every flight free", case: "The whole world opens up. You still have to cook." },
        "zh-tw": { text: "搭飛機免費", case: "整個世界任你去，但回家還是得自己煮。" },
        "zh-hk": { text: "飛機免費", case: "成個世界任你去，不過返到屋企都要煮飯。" },
        "zh-cn": { text: "坐飞机免费", case: "整个世界任你去，但回家还是得自己做饭。" } },
      b: { e: "🍜",
        en: { text: "Every meal free", case: "You use it three times a day, forever." },
        "zh-tw": { text: "吃飯免費", case: "一天用三次，用一輩子。" },
        "zh-hk": { text: "食嘢免費", case: "一日用三次，用足一世。" },
        "zh-cn": { text: "吃饭免费", case: "一天用三次，用一辈子。" } } },

    { id: "battery-or-signal", lean: "b", est: null, source: null,
      stem: {
        en: "Would you rather your phone always be at 100%, or your signal always be perfect?",
        "zh-tw": "你寧願手機永遠滿電，還是訊號永遠滿格？",
        "zh-hk": "你寧願部電話永遠滿電，定係訊號永遠滿格？",
        "zh-cn": "你宁愿手机永远满电，还是信号永远满格？" },
      a: { e: "🔋",
        en: { text: "Battery always full", case: "No charger, no anxiety, no hunting for a socket." },
        "zh-tw": { text: "永遠滿電", case: "不用帶充電器，也不用到處找插座。" },
        "zh-hk": { text: "永遠滿電", case: "唔使帶充電器，唔使周圍搵插蘇。" },
        "zh-cn": { text: "永远满电", case: "不用带充电宝，也不用到处找插座。" } },
      b: { e: "📶",
        en: { text: "Signal always perfect", case: "A full battery is useless in a lift with no bars." },
        "zh-tw": { text: "訊號永遠滿格", case: "滿電但沒訊號，一樣什麼都做不了。" },
        "zh-hk": { text: "訊號永遠滿格", case: "滿晒電但冇訊號，一樣咩都做唔到。" },
        "zh-cn": { text: "信号永远满格", case: "满电但没信号，一样什么都干不了。" } } },

    { id: "spoiler-or-weekly", lean: "b", est: null, source: null,
      stem: {
        en: "Would you rather know every ending in advance, or wait a week between every episode?",
        "zh-tw": "你寧願事先知道結局，還是每一集都要等一個禮拜？",
        "zh-hk": "你寧願睇之前已經知結局，定係每集都要等一個禮拜？",
        "zh-cn": "你宁愿事先知道结局，还是每一集都要等一个星期？" },
      a: { e: "🙈",
        en: { text: "Know the ending first", case: "You stop worrying and just watch how it happens." },
        "zh-tw": { text: "事先知道結局", case: "不用再擔心，只看它怎麼發生。" },
        "zh-hk": { text: "預先知結局", case: "唔使再擔心，淨係睇佢點發生。" },
        "zh-cn": { text: "事先知道结局", case: "不用再担心，只看它怎么发生。" } },
      b: { e: "📅",
        en: { text: "One episode a week", case: "The waiting is half of it. Ask anyone who was there." },
        "zh-tw": { text: "一週一集", case: "等待才是一半的樂趣，追過劇的人都懂。" },
        "zh-hk": { text: "一星期一集", case: "等嗰陣先係最好玩，問下當年追劇嘅人就知。" },
        "zh-cn": { text: "一周一集", case: "等待才是一半的乐趣，追过剧的人都懂。" } } },

    { id: "fav-meal", lean: "b", est: null, source: null,
      stem: {
        en: "Would you rather eat your favourite meal every day forever, or never eat it again?",
        "zh-tw": "你寧願每天都吃最愛的那道菜，還是一輩子再也不吃？",
        "zh-hk": "你寧願日日食你最鍾意嗰味嘢，定係一世都唔再食？",
        "zh-cn": "你宁愿每天都吃最爱的那道菜，还是一辈子再也不吃？" },
      a: { e: "🍽️",
        en: { text: "Eat it every day", case: "It's your favourite. How bad can day 400 really be?" },
        "zh-tw": { text: "每天都吃", case: "那是你最愛的啊，第 400 天能難吃到哪去。" },
        "zh-hk": { text: "日日食", case: "係你最鍾意㗎喎，第 400 日都唔會難食得去邊。" },
        "zh-cn": { text: "每天都吃", case: "那可是你最爱的，第 400 天能难吃到哪去。" } },
      b: { e: "🚫",
        en: { text: "Never eat it again", case: "Some things should stay special. Eat it daily and it dies." },
        "zh-tw": { text: "再也不吃", case: "有些東西要留著才特別，天天吃就沒了。" },
        "zh-hk": { text: "永遠唔再食", case: "有啲嘢就係要留返，日日食就唔特別。" },
        "zh-cn": { text: "再也不吃", case: "有些东西要留着才特别，天天吃就没了。" } } },

    { id: "speech-or-call", lean: "a", est: null, source: null,
      stem: {
        en: "Would you rather give a speech to a thousand strangers, or phone one stranger?",
        "zh-tw": "你寧願對著一千個陌生人演講，還是打電話給一個陌生人？",
        "zh-hk": "你寧願對住一千個陌生人演講，定係打電話畀一個陌生人？",
        "zh-cn": "你宁愿对着一千个陌生人演讲，还是打电话给一个陌生人？" },
      a: { e: "🎤",
        en: { text: "Speech to a thousand", case: "One bad ten minutes, and not one of them knows your name." },
        "zh-tw": { text: "對一千人演講", case: "再糟也就十分鐘，他們根本不知道你叫什麼。" },
        "zh-hk": { text: "對住一千人演講", case: "衰極都係十分鐘，佢哋根本唔知你叫咩名。" },
        "zh-cn": { text: "对一千人演讲", case: "再糟也就十分钟，他们根本不知道你叫什么。" } },
      b: { e: "📞",
        en: { text: "Phone call with one", case: "It's over in two minutes. Nobody is watching." },
        "zh-tw": { text: "打給一個陌生人", case: "兩分鐘就結束，也沒有人在旁邊看。" },
        "zh-hk": { text: "打畀一個陌生人", case: "兩分鐘搞掂，冇人喺度望住你。" },
        "zh-cn": { text: "打给一个陌生人", case: "两分钟就结束，也没人在旁边看着。" } } },

    { id: "hour-or-day", lean: "b", est: null, source: null,
      stem: {
        en: "Would you rather have one extra hour every day, or one extra day every week?",
        "zh-tw": "你寧願每天多一小時，還是每週多一天？",
        "zh-hk": "你寧願每日多一個鐘，定係每個禮拜多一日？",
        "zh-cn": "你宁愿每天多一小时，还是每周多一天？" },
      a: { e: "⏳",
        en: { text: "An extra hour, daily", case: "Seven hours a week, and every single day feels less tight." },
        "zh-tw": { text: "每天多一小時", case: "一週多七小時，而且每天都比較鬆。" },
        "zh-hk": { text: "每日多一個鐘", case: "一星期多七個鐘，而且日日都鬆動啲。" },
        "zh-cn": { text: "每天多一小时", case: "一周多七小时，而且每天都松一点。" } },
      b: { e: "🗓️",
        en: { text: "An extra day, weekly", case: "Twenty-four hours in one block. You can actually go somewhere." },
        "zh-tw": { text: "每週多一天", case: "一次二十四小時，才真的去得了地方。" },
        "zh-hk": { text: "每星期多一日", case: "一次過二十四個鐘，先真係做到啲嘢。" },
        "zh-cn": { text: "每周多一天", case: "一次二十四小时，才真的能去点地方。" } } },

    { id: "window-or-aisle", lean: "split", est: null, source: null,
      stem: {
        en: "Would you rather always get the window seat, or always get the aisle seat?",
        "zh-tw": "你寧願永遠坐靠窗，還是永遠坐走道？",
        "zh-hk": "你寧願永遠坐窗口位，定係永遠坐走廊位？",
        "zh-cn": "你宁愿永远坐靠窗，还是永远坐过道？" },
      a: { e: "🪟",
        en: { text: "Window, every time", case: "The view, a wall to lean on, and nobody climbs over you." },
        "zh-tw": { text: "永遠靠窗", case: "有風景，有牆可以靠，也沒人爬過你。" },
        "zh-hk": { text: "永遠窗口位", case: "有靚景，有牆靠，仲冇人爬過你。" },
        "zh-cn": { text: "永远靠窗", case: "有风景，有墙可以靠，也没人从你身上爬过去。" } },
      b: { e: "🚶",
        en: { text: "Aisle, every time", case: "Stand up whenever you like. Off the plane first, too." },
        "zh-tw": { text: "永遠走道", case: "想起身就起身，下飛機也快一步。" },
        "zh-hk": { text: "永遠走廊位", case: "想起身就起身，落機都快人一步。" },
        "zh-cn": { text: "永远过道", case: "想起身就起身，下飞机也快一步。" } } },

    { id: "silent-or-loud-phone", lean: "a", est: null, source: null,
      stem: {
        en: "Would you rather your phone always be on silent, or always at full volume?",
        "zh-tw": "你寧願手機永遠靜音，還是永遠開最大聲？",
        "zh-hk": "你寧願部電話永遠靜音，定係永遠開到最大聲？",
        "zh-cn": "你宁愿手机永远静音，还是永远开最大声？" },
      a: { e: "🔇",
        en: { text: "Always on silent", case: "You miss a call now and then. You never jump out of your skin." },
        "zh-tw": { text: "永遠靜音", case: "偶爾漏接電話，但再也不會被鈴聲嚇到。" },
        "zh-hk": { text: "永遠靜音", case: "間唔中漏接電話，但唔會再俾鈴聲嚇親。" },
        "zh-cn": { text: "永远静音", case: "偶尔漏接电话，但再也不会被铃声吓到。" } },
      b: { e: "📢",
        en: { text: "Always full volume", case: "You never miss a call. Everyone around you knows it too." },
        "zh-tw": { text: "永遠最大聲", case: "電話一定接得到，代價是全場都聽得到。" },
        "zh-hk": { text: "永遠最大聲", case: "電話一定聽到，不過全場人都聽埋。" },
        "zh-cn": { text: "永远最大声", case: "电话一定接得到，代价是全场都听得到。" } } },

    { id: "read-mind-or-invisible", lean: "b", est: null, source: null,
      stem: {
        en: "Would you rather be able to read minds for a day, or be invisible for a day?",
        "zh-tw": "你寧願一天能讀心，還是一天能隱形？",
        "zh-hk": "你寧願一日識讀心，定係一日隱形？",
        "zh-cn": "你宁愿一天能读心，还是一天能隐形？" },
      a: { e: "🧠",
        en: { text: "Read minds for a day", case: "Every secret in the room, all at once. You can't unhear it." },
        "zh-tw": { text: "一天能讀心", case: "全場的秘密一次聽光，但也沒辦法假裝不知道。" },
        "zh-hk": { text: "一日識讀心", case: "全場秘密一次聽晒，但你冇得扮唔知。" },
        "zh-cn": { text: "一天能读心", case: "全场的秘密一次听光，但也没法假装不知道。" } },
      b: { e: "🫥",
        en: { text: "Invisible for a day", case: "You go anywhere, see anything, and no secret follows you home." },
        "zh-tw": { text: "一天能隱形", case: "哪裡都去得了，什麼都看得到，卻沒有秘密要背。" },
        "zh-hk": { text: "一日隱形", case: "邊度都去得，咩都睇到，但唔使背住啲秘密返屋企。" },
        "zh-cn": { text: "一天能隐形", case: "哪儿都去得了，什么都看得到，却没有秘密要背。" } } },

    { id: "big-city-or-small-town", lean: "split", est: null, source: null,
      stem: {
        en: "Would you rather live your whole life in one big city, or in one small town?",
        "zh-tw": "你寧願一輩子住在一個大城市，還是一輩子住在一個小鎮？",
        "zh-hk": "你寧願一世住喺一個大城市，定係一世住喺一個小鎮？",
        "zh-cn": "你宁愿一辈子住在一个大城市，还是一辈子住在一个小镇？" },
      a: { e: "🏙️",
        en: { text: "One big city, forever", case: "Everything is five minutes away. So is everyone else." },
        "zh-tw": { text: "一輩子住大城市", case: "什麼都在五分鐘內，代價是誰都在五分鐘內。" },
        "zh-hk": { text: "一世住大城市", case: "咩都喺五分鐘內，不過人人都喺五分鐘內。" },
        "zh-cn": { text: "一辈子住大城市", case: "什么都在五分钟内，代价是谁都在五分钟内。" } },
      b: { e: "🏡",
        en: { text: "One small town, forever", case: "Everyone knows your name. Everyone also knows your business." },
        "zh-tw": { text: "一輩子住小鎮", case: "人人都認得你，也代表人人都認得你在幹嘛。" },
        "zh-hk": { text: "一世住小鎮", case: "人人都識你，即係人人都知你做緊咩。" },
        "zh-cn": { text: "一辈子住小镇", case: "人人都认得你，也代表人人都知道你在干嘛。" } } }
  ];
})();
