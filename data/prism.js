/* Quirky dataset — Prism (four-letter personality type quiz).
   Self-authored forced-choice item bank, inspired by the classic four-dichotomy
   personality framework popularized by a well-known indicator this project
   does NOT name, license, or claim affiliation with. Every item below is
   original wording written for this site — not copied from any real test.

   Shape: 32 questions, 8 per axis (EI / SN / TF / JP). Each question has two
   options, `a` and `b`, each pulling one letter of its axis. app.js tallies
   +1 per pick to the chosen letter; whichever letter leads on each axis wins
   that slot in the final four-letter code (ties favor `a`'s letter — see the
   comment in app.js). This is a fun toy, not a validated instrument: see the
   Terms of Service and the intro copy in apps/prism/index.html.

   All four locales are TRANSCREATED, not translated. zh-hk is spoken
   Cantonese (口語). zh-tw is Taiwan Mandarin. zh-cn is mainland casual. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.prism = {
    questions: [
      // ---- E / I ------------------------------------------------------------
      { axis: "EI",
        a: { letter: "E", text: { en: "A packed group hangout sounds fun.", "zh-tw": "一群人熱鬧聚會聽起來很棒。", "zh-hk": "一大班人熱鬧咁聚會，聽落幾正。", "zh-cn": "一大群人热闹聚会，听起来很棒。" } },
        b: { letter: "I", text: { en: "A quiet night with one friend sounds better.", "zh-tw": "跟一個朋友安靜相處更自在。", "zh-hk": "同一個朋友靜靜哋相處，舒服好多。", "zh-cn": "跟一个朋友安静待着，更自在。" } } },
      { axis: "EI",
        a: { letter: "E", text: { en: "I think out loud.", "zh-tw": "我會邊想邊講出來。", "zh-hk": "我通常會邊諗邊講出嚟。", "zh-cn": "我会边想边说出来。" } },
        b: { letter: "I", text: { en: "I think it through before I speak.", "zh-tw": "我會先想清楚再開口。", "zh-hk": "我會諗清楚先至開口。", "zh-cn": "我会先想清楚再开口。" } } },
      { axis: "EI",
        a: { letter: "E", text: { en: "New people = new energy for me.", "zh-tw": "認識新朋友讓我充滿活力。", "zh-hk": "識到新朋友會令我充滿電力。", "zh-cn": "认识新朋友会让我充满活力。" } },
        b: { letter: "I", text: { en: "New people = a countdown to leaving.", "zh-tw": "認識新朋友讓我開始倒數離開的時間。", "zh-hk": "識到新朋友，我已經開始倒數幾時可以走。", "zh-cn": "认识新朋友让我开始倒数离开的时间。" } } },
      { axis: "EI",
        a: { letter: "E", text: { en: "Big party? Count me in.", "zh-tw": "大型派對？我一定到。", "zh-hk": "大型派對？我實到。", "zh-cn": "大型派对？算我一个。" } },
        b: { letter: "I", text: { en: "Big party? I'll find the quiet corner.", "zh-tw": "大型派對？我會找個安靜的角落。", "zh-hk": "大型派對？我會匿喺個靜角落。", "zh-cn": "大型派对？我会找个安静的角落。" } } },
      { axis: "EI",
        a: { letter: "E", text: { en: "Being around people recharges me.", "zh-tw": "跟人在一起讓我充電。", "zh-hk": "有人陪先至可以幫我充電。", "zh-cn": "和人在一起能给我充电。" } },
        b: { letter: "I", text: { en: "Being alone recharges me.", "zh-tw": "獨處才能讓我充電。", "zh-hk": "獨處先至可以幫我充電。", "zh-cn": "独处才能给我充电。" } } },
      { axis: "EI",
        a: { letter: "E", text: { en: "I'll chat with a stranger in line.", "zh-tw": "排隊時我會跟陌生人聊天。", "zh-hk": "排隊嗰陣我會同陌生人吹吓水。", "zh-cn": "排队时我会跟陌生人聊几句。" } },
        b: { letter: "I", text: { en: "I will not be chatting with that stranger.", "zh-tw": "排隊時我才不會跟陌生人聊天。", "zh-hk": "排隊嗰陣我一定唔會同陌生人吹水。", "zh-cn": "排队时我才不会跟陌生人聊天。" } } },
      { axis: "EI",
        a: { letter: "E", text: { en: "Group chats are my happy place.", "zh-tw": "群組聊天是我的快樂天地。", "zh-hk": "群組傾偈係我最鍾意嘅地方。", "zh-cn": "群聊是我最开心的地方。" } },
        b: { letter: "I", text: { en: "One-on-one texts are my happy place.", "zh-tw": "一對一傳訊息才是我的快樂天地。", "zh-hk": "一對一傳message先至係我最鍾意嘅嘢。", "zh-cn": "单聊才是我最开心的地方。" } } },
      { axis: "EI",
        a: { letter: "E", text: { en: "Silence in a room feels awkward.", "zh-tw": "房間安靜下來會讓我不自在。", "zh-hk": "間房突然靜晒會令我覺得怪怪哋。", "zh-cn": "房间突然安静下来让我不自在。" } },
        b: { letter: "I", text: { en: "Silence in a room feels comfortable.", "zh-tw": "房間安靜下來讓我覺得很舒服。", "zh-hk": "間房靜晒反而令我覺得好自在。", "zh-cn": "房间安静下来让我觉得很舒服。" } } },

      // ---- S / N --------------------------------------------------------------
      { axis: "SN",
        a: { letter: "S", text: { en: "Give me the facts, step by step.", "zh-tw": "先給我事實，一步一步來。", "zh-hk": "俾返啲事實我，一步一步嚟。", "zh-cn": "先给我事实，一步一步来。" } },
        b: { letter: "N", text: { en: "Give me the big picture, skip the steps.", "zh-tw": "先給我全局，跳過細節。", "zh-hk": "俾返個大局我，跳哂啲步驟。", "zh-cn": "先给我大方向，跳过细节。" } } },
      { axis: "SN",
        a: { letter: "S", text: { en: "I trust what I can see and test.", "zh-tw": "我相信自己能看到、能驗證的東西。", "zh-hk": "我相信自己睇得到、驗證得到嘅嘢。", "zh-cn": "我相信自己能看到、验证到的东西。" } },
        b: { letter: "N", text: { en: "I trust my gut and my hunches.", "zh-tw": "我相信自己的直覺。", "zh-hk": "我相信自己嘅直覺。", "zh-cn": "我相信自己的直觉。" } } },
      { axis: "SN",
        a: { letter: "S", text: { en: "Details are satisfying to me.", "zh-tw": "把細節搞定讓我很有成就感。", "zh-hk": "搞掂晒啲細節會令我好有滿足感。", "zh-cn": "把细节搞定让我特别有成就感。" } },
        b: { letter: "N", text: { en: "Details are someone else's job.", "zh-tw": "細節是別人的工作。", "zh-hk": "啲細節係人哋嘅工作。", "zh-cn": "细节是别人的事。" } } },
      { axis: "SN",
        a: { letter: "S", text: { en: "I like proven methods.", "zh-tw": "我喜歡經過驗證的方法。", "zh-hk": "我鍾意經過驗證嘅方法。", "zh-cn": "我喜欢被验证过的方法。" } },
        b: { letter: "N", text: { en: "I like new theories, even unproven ones.", "zh-tw": "我喜歡還沒被驗證的新理論。", "zh-hk": "我鍾意仲未驗證過嘅新理論。", "zh-cn": "我喜欢还没被验证的新理论。" } } },
      { axis: "SN",
        a: { letter: "S", text: { en: "Practical beats clever.", "zh-tw": "實用比聰明更重要。", "zh-hk": "實用大過聰明。", "zh-cn": "实用比聪明重要。" } },
        b: { letter: "N", text: { en: "Clever beats practical.", "zh-tw": "聰明比實用更重要。", "zh-hk": "聰明大過實用。", "zh-cn": "聪明比实用重要。" } } },
      { axis: "SN",
        a: { letter: "S", text: { en: "I live in the present.", "zh-tw": "我活在當下。", "zh-hk": "我活喺當下。", "zh-cn": "我活在当下。" } },
        b: { letter: "N", text: { en: "I live in 'what if'.", "zh-tw": "我活在『如果』的世界裡。", "zh-hk": "我成日活喺『如果』嘅世界。", "zh-cn": "我活在『如果』的世界里。" } } },
      { axis: "SN",
        a: { letter: "S", text: { en: "A good plan follows the instructions.", "zh-tw": "好計畫就是照步驟走。", "zh-hk": "好計劃就係跟哂啲步驟。", "zh-cn": "好计划就是照着步骤走。" } },
        b: { letter: "N", text: { en: "A good plan improvises past them.", "zh-tw": "好計畫就是跳出步驟隨機應變。", "zh-hk": "好計劃就係跳出步驟隨機應變。", "zh-cn": "好计划就是跳出步骤随机应变。" } } },
      { axis: "SN",
        a: { letter: "S", text: { en: "I notice what's actually there.", "zh-tw": "我會注意到眼前真正存在的東西。", "zh-hk": "我會留意到眼前真正存在嘅嘢。", "zh-cn": "我会注意到眼前真实存在的东西。" } },
        b: { letter: "N", text: { en: "I notice what it could become.", "zh-tw": "我會注意到它未來可能變成什麼。", "zh-hk": "我會留意到佢將來可能變成點。", "zh-cn": "我会注意到它未来可能变成什么。" } } },

      // ---- T / F --------------------------------------------------------------
      { axis: "TF",
        a: { letter: "T", text: { en: "Logic first, feelings second.", "zh-tw": "邏輯優先，感受其次。", "zh-hk": "邏輯行先，感受行後。", "zh-cn": "逻辑优先，感受其次。" } },
        b: { letter: "F", text: { en: "Feelings first, logic second.", "zh-tw": "感受優先，邏輯其次。", "zh-hk": "感受行先，邏輯行後。", "zh-cn": "感受优先，逻辑其次。" } } },
      { axis: "TF",
        a: { letter: "T", text: { en: "Tell me the truth, even if it stings.", "zh-tw": "就算刺耳，也要跟我說實話。", "zh-hk": "就算難聽啲都要同我講真話。", "zh-cn": "哪怕难听，也要跟我说实话。" } },
        b: { letter: "F", text: { en: "Tell me kindly, even if it takes longer.", "zh-tw": "就算要花更久，也請溫柔地告訴我。", "zh-hk": "就算要耐啲都要溫柔咁同我講。", "zh-cn": "哪怕慢一点，也请温柔地告诉我。" } } },
      { axis: "TF",
        a: { letter: "T", text: { en: "A good decision is a fair one.", "zh-tw": "好的決定要公平。", "zh-hk": "好嘅決定要夠公平。", "zh-cn": "好的决定要公平。" } },
        b: { letter: "F", text: { en: "A good decision is a kind one.", "zh-tw": "好的決定要善良。", "zh-hk": "好嘅決定要夠善良。", "zh-cn": "好的决定要善良。" } } },
      { axis: "TF",
        a: { letter: "T", text: { en: "I'll debate this until we find the right answer.", "zh-tw": "我會辯論到找出正確答案為止。", "zh-hk": "我會一路辯論到搵到正確答案為止。", "zh-cn": "我会一直辩论到找出正确答案为止。" } },
        b: { letter: "F", text: { en: "I'd rather keep the peace than win the debate.", "zh-tw": "比起辯贏，我更想維持和氣。", "zh-hk": "比起辯贏，我寧願保持和氣。", "zh-cn": "比起辩赢，我更想保持和气。" } } },
      { axis: "TF",
        a: { letter: "T", text: { en: "Criticism should be direct.", "zh-tw": "批評應該要直接。", "zh-hk": "批評應該要夠直接。", "zh-cn": "批评应该直接一点。" } },
        b: { letter: "F", text: { en: "Criticism should be gentle.", "zh-tw": "批評應該要委婉。", "zh-hk": "批評應該要夠婉轉。", "zh-cn": "批评应该委婉一点。" } } },
      { axis: "TF",
        a: { letter: "T", text: { en: "I make calls with my head.", "zh-tw": "我用腦袋做決定。", "zh-hk": "我用個腦做決定。", "zh-cn": "我用脑子做决定。" } },
        b: { letter: "F", text: { en: "I make calls with my heart.", "zh-tw": "我用心做決定。", "zh-hk": "我用個心做決定。", "zh-cn": "我用心做决定。" } } },
      { axis: "TF",
        a: { letter: "T", text: { en: "Being right matters more to me.", "zh-tw": "對我來說，正確比較重要。", "zh-hk": "對我嚟講，啱先至重要。", "zh-cn": "对我来说，正确更重要。" } },
        b: { letter: "F", text: { en: "Being kind matters more to me.", "zh-tw": "對我來說，善良比較重要。", "zh-hk": "對我嚟講，善良先至重要。", "zh-cn": "对我来说，善良更重要。" } } },
      { axis: "TF",
        a: { letter: "T", text: { en: "I keep emotion out of decisions.", "zh-tw": "做決定時我會排除情緒。", "zh-hk": "做決定嗰陣我會撇除情緒。", "zh-cn": "做决定时我会排除情绪。" } },
        b: { letter: "F", text: { en: "I factor emotion into decisions.", "zh-tw": "做決定時我會考量情緒。", "zh-hk": "做決定嗰陣我會考慮埋情緒。", "zh-cn": "做决定时我会考虑情绪。" } } },

      // ---- J / P --------------------------------------------------------------
      { axis: "JP",
        a: { letter: "J", text: { en: "I make a plan and stick to it.", "zh-tw": "我訂了計畫就會堅持到底。", "zh-hk": "我訂咗計劃就會跟到底。", "zh-cn": "定了计划就会坚持到底。" } },
        b: { letter: "P", text: { en: "I make a plan and immediately deviate.", "zh-tw": "我訂了計畫但馬上就會偏離。", "zh-hk": "我訂咗計劃但即刻就會偏離。", "zh-cn": "定了计划但马上就会偏离。" } } },
      { axis: "JP",
        a: { letter: "J", text: { en: "Deadlines: early.", "zh-tw": "截止日期：提早交。", "zh-hk": "死線：早早交。", "zh-cn": "截止日期：提前交。" } },
        b: { letter: "P", text: { en: "Deadlines: eventually.", "zh-tw": "截止日期：到時候再說。", "zh-hk": "死線：到時先算。", "zh-cn": "截止日期：到时候再说。" } } },
      { axis: "JP",
        a: { letter: "J", text: { en: "A packed itinerary sounds great.", "zh-tw": "滿滿的行程表聽起來很棒。", "zh-hk": "滿滿嘅行程表聽落幾正。", "zh-cn": "排得满满的行程听起来很棒。" } },
        b: { letter: "P", text: { en: "A loose itinerary sounds great.", "zh-tw": "鬆散的行程表聽起來很棒。", "zh-hk": "鬆散嘅行程表聽落幾正。", "zh-cn": "松散自由的行程听起来很棒。" } } },
      { axis: "JP",
        a: { letter: "J", text: { en: "I like closure.", "zh-tw": "我喜歡把事情做個了結。", "zh-hk": "我鍾意將件事搞掂晒。", "zh-cn": "我喜欢把事情彻底了结。" } },
        b: { letter: "P", text: { en: "I like keeping options open.", "zh-tw": "我喜歡保留各種可能性。", "zh-hk": "我鍾意保留晒啲可能性。", "zh-cn": "我喜欢保留各种可能性。" } } },
      { axis: "JP",
        a: { letter: "J", text: { en: "My space is organized.", "zh-tw": "我的空間井然有序。", "zh-hk": "我間房井井有條。", "zh-cn": "我的空间井井有条。" } },
        b: { letter: "P", text: { en: "My space has a system only I understand.", "zh-tw": "我的空間只有我看得懂的規則。", "zh-hk": "我間房嘅規則得我先睇得明。", "zh-cn": "我的空间只有我自己看得懂。" } } },
      { axis: "JP",
        a: { letter: "J", text: { en: "Decide now, adjust later.", "zh-tw": "先決定，之後再調整。", "zh-hk": "而家決定，之後先調整。", "zh-cn": "先决定，之后再调整。" } },
        b: { letter: "P", text: { en: "Wait and see, decide later.", "zh-tw": "先觀望，之後再決定。", "zh-hk": "先睇吓情況，遲啲先決定。", "zh-cn": "先观望，之后再决定。" } } },
      { axis: "JP",
        a: { letter: "J", text: { en: "Lists get made and followed.", "zh-tw": "清單列了就會照著做。", "zh-hk": "清單列咗就會跟住做。", "zh-cn": "清单列了就会照做。" } },
        b: { letter: "P", text: { en: "Lists get made and lost.", "zh-tw": "清單列了但常常搞丟。", "zh-hk": "清單列咗但成日搵唔到。", "zh-cn": "清单列了但经常弄丢。" } } },
      { axis: "JP",
        a: { letter: "J", text: { en: "Spontaneous trips stress me out.", "zh-tw": "臨時起意的旅行讓我很焦慮。", "zh-hk": "臨時起意嘅旅行會令我好緊張。", "zh-cn": "临时起意的旅行让我很焦虑。" } },
        b: { letter: "P", text: { en: "Spontaneous trips are the best trips.", "zh-tw": "臨時起意的旅行才是最棒的。", "zh-hk": "臨時起意嘅旅行先至係最正嘅旅行。", "zh-cn": "临时起意的旅行才是最棒的。" } } }
    ],

    // Sixteen result blurbs, keyed by the four-letter code. Playful nicknames
    // written for this site — not the official terminology of any licensed
    // personality instrument.
    types: {
      INTJ: { emoji: "🧩",
        name: { en: "Plotter", "zh-tw": "謀略家", "zh-hk": "謀略家", "zh-cn": "策略家" },
        tagline: { en: "Five moves ahead, always.", "zh-tw": "永遠早想好五步。", "zh-hk": "永遠快人五步。", "zh-cn": "永远快想五步。" },
        description: {
          en: "You had a plan before the sentence was even finished. Chaos meets you and quietly gives up within ten minutes.",
          "zh-tw": "別人話都還沒說完，你早就擬好對策了。混亂遇到你，撐不到十分鐘就默默投降。",
          "zh-hk": "人哋句嘢仲未講完，你已經諗好對策。混亂遇到你，捱唔到十分鐘就默默投降。",
          "zh-cn": "别人话还没说完，你已经想好对策了。混乱遇到你，撑不到十分钟就默默投降。"
        } },
      INTP: { emoji: "🔧",
        name: { en: "Tinkerer", "zh-tw": "研究魂", "zh-hk": "研究魂", "zh-cn": "钻研控" },
        tagline: { en: "Give me a problem and infinite time.", "zh-tw": "給我一個問題和無限的時間。", "zh-hk": "俾個問題我，加無限時間。", "zh-cn": "给我一个问题和无限的时间。" },
        description: {
          en: "You'd rather understand how it works than actually use it. Half your best ideas never leave your head — the other half explain everything to everyone else.",
          "zh-tw": "比起使用它，你更想搞懂它是怎麼運作的。你一半的好點子從沒說出口，另一半則向所有人解釋了一切。",
          "zh-hk": "比起用嗰樣嘢，你更想搞清楚佢點運作。你一半嘅好橋從來冇講出嚟，另一半就同晒所有人解釋一切。",
          "zh-cn": "比起用它，你更想搞懂它是怎么运作的。你一半的好点子从没说出口，另一半却向所有人解释了一切。"
        } },
      ENTJ: { emoji: "📈",
        name: { en: "Boss Mode", "zh-tw": "老闆魂", "zh-hk": "老闆魂", "zh-cn": "老板范儿" },
        tagline: { en: "Someone has to run this thing.", "zh-tw": "總要有人來扛這件事。", "zh-hk": "總要有人嚟話事。", "zh-cn": "总得有人来管这事。" },
        description: {
          en: "You spotted the flaw and fixed it before the meeting started. People follow you, or they get out of the way.",
          "zh-tw": "會議還沒開始，你就發現問題並解決了。大家不是跟著你走，就是讓開一條路。",
          "zh-hk": "個會仲未開始，你已經搵到問題仲解決埋。大家唔係跟你行，就係讓開條路畀你。",
          "zh-cn": "会议还没开始，你就发现问题并解决了。大家不是跟着你走，就是让开一条路。"
        } },
      ENTP: { emoji: "🎭",
        name: { en: "Wildcard", "zh-tw": "鬼牌", "zh-hk": "鬼牌", "zh-cn": "鬼牌" },
        tagline: { en: "I'll argue the other side just to see what happens.", "zh-tw": "我會唱反調，純粹想看看會發生什麼事。", "zh-hk": "我會扮唱反調，純粹想睇吓會發生咩事。", "zh-cn": "我会唱反调，纯粹想看看会发生什么事。" },
        description: {
          en: "You collect ideas the way other people collect playlists. No boring room survives you for long.",
          "zh-tw": "你收集點子的方式，就像別人收集歌單一樣。無聊的場面撐不了多久就會被你攪動起來。",
          "zh-hk": "你砌橋嘅方式，就好似人哋儲歌單咁。悶場喺你面前捱唔到幾耐就會俾你搞到郁哂。",
          "zh-cn": "你收集点子的方式，就像别人收集歌单一样。无聊的场面撑不了多久就会被你搅动起来。"
        } },
      INFJ: { emoji: "🕯️",
        name: { en: "Old Soul", "zh-tw": "老靈魂", "zh-hk": "老靈魂", "zh-cn": "老灵魂" },
        tagline: { en: "I noticed. I always notice.", "zh-tw": "我注意到了。我一直都會注意到。", "zh-hk": "我留意到㗎喇。我一直都會留意到。", "zh-cn": "我注意到了。我一直都会注意到。" },
        description: {
          en: "You read the room before anyone speaks and remember what people forgot they said. Quiet outside, running a whole universe inside.",
          "zh-tw": "還沒人開口，你就先讀懂了整個氣氛，還記得別人自己都忘記說過的話。外表安靜，內心卻裝著一整個宇宙。",
          "zh-hk": "仲未有人開口，你已經睇哂晒個氣氛，仲記得人哋自己都唔記得講過嘅嘢。外表靜哂，內心卻裝住成個宇宙。",
          "zh-cn": "还没人开口，你就先读懂了整个气氛，还记得别人自己都忘了说过的话。外表安静，内心却装着一整个宇宙。"
        } },
      INFP: { emoji: "🌙",
        name: { en: "Dreamer", "zh-tw": "夢想家", "zh-hk": "夢想家", "zh-cn": "梦想家" },
        tagline: { en: "It has to mean something, or why bother.", "zh-tw": "凡事都要有意義，不然又何必呢。", "zh-hk": "凡事都要有意義，唔係又何必呢。", "zh-cn": "凡事都要有意义，不然何必呢。" },
        description: {
          en: "You feel things at full volume and think in metaphors nobody asked for. Cynics call it naive — you call it the only way worth living.",
          "zh-tw": "你的感受總是全力放送，滿腦子都是沒人要求的比喻。憤世嫉俗的人說你天真，你卻覺得這才是唯一值得的活法。",
          "zh-hk": "你嘅感受成日都係全力放送，成腦都係冇人要求嘅比喻。憤世嫉俗嘅人話你天真，你就覺得呢個先至係唯一值得嘅活法。",
          "zh-cn": "你的感受总是全力放送，满脑子都是没人要求的比喻。愤世嫉俗的人说你天真，你却觉得这才是唯一值得的活法。"
        } },
      ENFJ: { emoji: "📣",
        name: { en: "Hype Machine", "zh-tw": "打氣機", "zh-hk": "打氣機", "zh-cn": "打气机" },
        tagline: { en: "I believe in you more than you do.", "zh-tw": "我對你的信心比你自己還多。", "zh-hk": "我對你嘅信心比你自己仲要多。", "zh-cn": "我对你的信心比你自己还多。" },
        description: {
          en: "You remember everyone's coffee order and their dream from three years ago. People leave talking to you feeling like the main character.",
          "zh-tw": "你記得每個人的咖啡怎麼點，還有他們三年前說過的夢想。跟你聊完天，大家都會覺得自己是主角。",
          "zh-hk": "你記得每個人杯咖啡點整，仲有佢哋三年前講過嘅夢想。同你傾完偈，個個都會覺得自己係主角。",
          "zh-cn": "你记得每个人的咖啡怎么点，还有他们三年前说过的梦想。跟你聊完天，大家都会觉得自己是主角。"
        } },
      ENFP: { emoji: "✨",
        name: { en: "Spark", "zh-tw": "火花", "zh-hk": "火花", "zh-cn": "火花" },
        tagline: { en: "Wait, what if we just—", "zh-tw": "等等，如果我們直接……", "zh-hk": "等等，不如我哋——", "zh-cn": "等等，如果我们直接……" },
        description: {
          en: "You turned a boring Tuesday into an adventure and made three new friends by accident. Your brain runs on possibility.",
          "zh-tw": "你把無聊的星期二變成一場冒險，還不小心交到三個新朋友。你的腦袋靠各種可能性運轉。",
          "zh-hk": "你將悶到爆嘅星期二變成一場冒險，仲唔小心識咗三個新朋友。你個腦係靠各種可能性運作嘅。",
          "zh-cn": "你把无聊的周二变成一场冒险，还不小心交到三个新朋友。你的脑子靠各种可能性运转。"
        } },
      ISTJ: { emoji: "⚓",
        name: { en: "Anchor", "zh-tw": "定海神針", "zh-hk": "定海神針", "zh-cn": "定海神针" },
        tagline: { en: "It's written down. It will happen.", "zh-tw": "白紙黑字寫下了，就一定會發生。", "zh-hk": "白紙黑字寫低咗，就一定會發生。", "zh-cn": "白纸黑字写下了，就一定会发生。" },
        description: {
          en: "You show up on time and keep your word, every time. Nobody notices the anchor until it's gone.",
          "zh-tw": "你每次都準時出現，說到做到。沒有人會注意到錨的存在，直到它不見了。",
          "zh-hk": "你每次都準時到，講得出做得到。冇人會留意到條錨嘅存在，直到佢唔喺度為止。",
          "zh-cn": "你每次都准时出现，说到做到。没人会注意到锚的存在，直到它不见了。"
        } },
      ISFJ: { emoji: "🫖",
        name: { en: "Caretaker", "zh-tw": "暖心管家", "zh-hk": "暖心管家", "zh-cn": "暖心管家" },
        tagline: { en: "I already packed you a snack.", "zh-tw": "我已經幫你準備好點心了。", "zh-hk": "我已經幫你準備定啲小食喇。", "zh-cn": "我已经帮你准备好小零食了。" },
        description: {
          en: "You remember how everyone takes their coffee and notice a bad day before it's said out loud. Quietly indispensable, loyal to a fault.",
          "zh-tw": "你記得每個人的咖啡怎麼喝，還沒等對方開口就先發現他心情不好。默默地不可或缺，忠誠到不行。",
          "zh-hk": "你記得每個人杯咖啡點飲，人哋仲未開口你已經發現佢唔開心。默默哋不可或缺，忠誠到極。",
          "zh-cn": "你记得每个人的咖啡怎么喝，对方还没开口你就先发现他心情不好。默默地不可或缺，忠诚到不行。"
        } },
      ESTJ: { emoji: "🧭",
        name: { en: "Captain", "zh-tw": "船長", "zh-hk": "船長", "zh-cn": "船长" },
        tagline: { en: "Here's the plan. Follow it.", "zh-tw": "計畫在這，照著走就對了。", "zh-hk": "計劃喺度，跟住做就得㗎喇。", "zh-cn": "计划在这，照着走就行。" },
        description: {
          en: "You organized the group project, the group trip, and this conversation. Efficiency is a love language, and you speak it fluently.",
          "zh-tw": "小組報告、朋友旅行，還有這場對話，都是你安排的。效率就是你的愛的語言，而你講得非常流利。",
          "zh-hk": "個小組報告、班friend旅行，仲有依家呢個對話，全部都係你安排嘅。效率就係你嘅愛之語，你講得非常流利。",
          "zh-cn": "小组作业、朋友旅行，还有这场对话，都是你安排的。效率就是你的爱的语言，你讲得非常流利。"
        } },
      ESFJ: { emoji: "🎉",
        name: { en: "Host", "zh-tw": "招待王", "zh-hk": "招待王", "zh-cn": "招待王" },
        tagline: { en: "Has everyone eaten yet?", "zh-tw": "大家都吃過了嗎？", "zh-hk": "大家食咗嘢未啊？", "zh-cn": "大家都吃过了吗？" },
        description: {
          en: "You're the reason the party has snacks, name tags and a group photo. Harmony isn't an accident around you — it's a full-time job you love.",
          "zh-tw": "派對有點心、名牌、還有大合照，都是因為有你在。和諧在你身邊不是意外——那是你熱愛的全職工作。",
          "zh-hk": "個派對有小食、名牌、仲有張大合照，全部都係因為有你喺度。和諧喺你身邊唔係意外——嗰係你鍾意做嘅全職工作。",
          "zh-cn": "派对有零食、名牌，还有大合照，都是因为有你在。和谐在你身边不是意外——那是你热爱的全职工作。"
        } },
      ISTP: { emoji: "🔩",
        name: { en: "Fixer", "zh-tw": "萬能維修工", "zh-hk": "萬能維修工", "zh-cn": "全能修理工" },
        tagline: { en: "Give me the tool. I'll figure it out.", "zh-tw": "把工具給我，我自己會搞定。", "zh-hk": "俾件工具我，我自己搞得掂。", "zh-cn": "把工具给我，我自己能搞定。" },
        description: {
          en: "You'd rather take it apart than read the manual. Calm under pressure, quietly capable of anything.",
          "zh-tw": "比起看說明書，你更想直接拆開來看。壓力再大也很冷靜，默默地什麼都能搞定。",
          "zh-hk": "比起睇說明書，你更想直接拆開嚟睇。壓力幾大都好淡定，默默哋乜都搞得掂。",
          "zh-cn": "比起看说明书，你更想直接拆开来看。压力再大也很冷静，默默地什么都能搞定。"
        } },
      ISFP: { emoji: "🎨",
        name: { en: "Artist", "zh-tw": "藝術魂", "zh-hk": "藝術魂", "zh-cn": "艺术魂" },
        tagline: { en: "I just like how it feels.", "zh-tw": "我單純喜歡那種感覺。", "zh-hk": "我單純鍾意嗰種感覺。", "zh-cn": "我单纯喜欢那种感觉。" },
        description: {
          en: "You'd rather make something than explain it. Gentle, private, and quietly stubborn about doing it your own way.",
          "zh-tw": "比起解釋，你更想直接把它做出來。溫柔、低調，卻在堅持自己的方式這件事上默默固執。",
          "zh-hk": "比起解釋，你更想直接整返出嚟。溫柔、低調，但堅持自己嘅方式呢件事上就默默地好固執。",
          "zh-cn": "比起解释，你更想直接把它做出来。温柔、低调，却在坚持自己的方式这件事上默默固执。"
        } },
      ESTP: { emoji: "🏍️",
        name: { en: "Daredevil", "zh-tw": "衝鋒者", "zh-hk": "衝鋒者", "zh-cn": "冲锋者" },
        tagline: { en: "We'll figure it out on the way down.", "zh-tw": "邊往下衝邊想辦法，就對了。", "zh-hk": "邊衝落去邊諗辦法，就得㗎喇。", "zh-cn": "边往下冲边想办法，就行。" },
        description: {
          en: "You read the room, not the manual, and you're already moving. Boring plans do not survive contact with you.",
          "zh-tw": "你讀的是現場氣氛，不是說明書，而且早就已經動起來了。無聊的計畫一碰到你就撐不下去。",
          "zh-hk": "你睇嘅係現場氣氛，唔係說明書，仲已經郁緊喇。悶到爆嘅計劃一撞到你就頂唔順。",
          "zh-cn": "你读的是现场气氛，不是说明书，而且早就已经动起来了。无聊的计划一碰到你就撑不下去。"
        } },
      ESFP: { emoji: "🌟",
        name: { en: "Main Character", "zh-tw": "主角光環", "zh-hk": "主角光環", "zh-cn": "主角光环" },
        tagline: { en: "The whole room just got louder.", "zh-tw": "整個空間瞬間熱鬧了起來。", "zh-hk": "成個空間即刻鬧哄哄起嚟。", "zh-cn": "整个空间瞬间热闹了起来。" },
        description: {
          en: "You walked in and the energy changed. Life is happening right now, and you plan to enjoy every second of it — loudly, with witnesses.",
          "zh-tw": "你一走進來，氣氛就變了。人生正在此刻發生，而你打算大聲地、有目擊者地享受每一秒。",
          "zh-hk": "你一行入嚟，氣氛即刻變晒。人生就喺呢一刻發生緊，而你打算大大聲、有人見證咁樣享受每一秒。",
          "zh-cn": "你一走进来，气氛就变了。人生正在此刻发生，而你打算大声地、有目击者地享受每一秒。"
        } }
    }
  };
})();
