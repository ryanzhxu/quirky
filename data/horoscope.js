/* Quirky dataset — zodiac signs + horoscope/compatibility copy pools.
   Daily text is composed deterministically (sign + date seed) from these pools.
   `name`/`blurb`/pool entries are locale-keyed { en, "zh-hk", "zh-cn" }; app.js
   picks the active locale at render time (see curLang() in apps/cosmic/app.js).
   Locale arrays for a given pool MUST stay the same length/order as `en` so the
   same seeded index picks the "same" (translated) line in every language. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  // Tropical zodiac. `start` = [month, day] the sign begins (sun-sign date ranges).
  Quirky.data.signs = [
    { id: "aries", name: { en: "Aries", "zh-hk": "牡羊座", "zh-cn": "白羊座", "zh-tw": "牡羊座" }, emoji: "♈", start: [3, 21], dates: "Mar 21 – Apr 19", element: "fire", modality: "cardinal",
      blurb: { en: "First in line, first to leap. Aries runs on courage and momentum.",
        "zh-hk": "牡羊座永遠企喺最前面，諗都未諗完就已經衝咗出去，靠嘅就係一股勇氣同衝勁。",
        "zh-cn": "永远排头位，永远最先出发。白羊座靠一股冲劲和勇气往前冲。",
        "zh-tw": "永遠排在第一個，也永遠第一個衝出去。牡羊座靠的是膽量和衝勁。" } },
    { id: "taurus", name: { en: "Taurus", "zh-hk": "金牛座", "zh-cn": "金牛座", "zh-tw": "金牛座" }, emoji: "♉", start: [4, 20], dates: "Apr 20 – May 20", element: "earth", modality: "fixed",
      blurb: { en: "Steady, sensual, immovable when it matters. Taurus builds things that last.",
        "zh-hk": "為人穩陣、識享受生活，去到關鍵時刻企得好穩。金牛座起嘅嘢，樣樣都夠耐用。",
        "zh-cn": "沉稳、感官细腻，关键时刻绝不动摇。金牛座造的东西都经得起时间。",
        "zh-tw": "穩、感官敏銳，該不動搖的時候絕不動搖。金牛座做出來的東西都撐得住時間。" } },
    { id: "gemini", name: { en: "Gemini", "zh-hk": "雙子座", "zh-cn": "双子座", "zh-tw": "雙子座" }, emoji: "♊", start: [5, 21], dates: "May 21 – Jun 20", element: "air", modality: "mutable",
      blurb: { en: "Quick-witted and curious — Gemini has three tabs open in every conversation.",
        "zh-hk": "反應快又八卦——雙子座傾偈嗰陣，個腦成日開緊三個 tab 㗎。",
        "zh-cn": "脑子转得快又好奇心爆棚——双子座聊天的时候脑内永远开着三个分页。",
        "zh-tw": "反應快又好奇——雙子座聊天的時候，腦內永遠開著三個分頁。" } },
    { id: "cancer", name: { en: "Cancer", "zh-hk": "巨蟹座", "zh-cn": "巨蟹座", "zh-tw": "巨蟹座" }, emoji: "♋", start: [6, 21], dates: "Jun 21 – Jul 22", element: "water", modality: "cardinal",
      blurb: { en: "Soft shell talk — Cancer feels everything and protects everyone.",
        "zh-hk": "外表雖然軟綿綿，但巨蟹座乜都感受到晒，仲想保護埋身邊嘅人。",
        "zh-cn": "外壳软软的——巨蟹座什么都感受得到，也想护住身边每一个人。",
        "zh-tw": "殼很硬，裡面很軟。巨蟹座感覺得到一切，也想保護所有人。" } },
    { id: "leo", name: { en: "Leo", "zh-hk": "獅子座", "zh-cn": "狮子座", "zh-tw": "獅子座" }, emoji: "♌", start: [7, 23], dates: "Jul 23 – Aug 22", element: "fire", modality: "fixed",
      blurb: { en: "Warm, radiant, born for the spotlight. Leo doesn't enter rooms — Leo arrives.",
        "zh-hk": "為人溫暖又閃閃發光，天生就係要企喺鎂光燈下面。獅子座唔係「行入」房間㗎，係「駕到」。",
        "zh-cn": "温暖又自带光芒，天生就该站在聚光灯下。狮子座从不是「走进」一个房间，而是「登场」。",
        "zh-tw": "溫暖、發光，天生屬於舞台。獅子座不是走進房間，是登場。" } },
    { id: "virgo", name: { en: "Virgo", "zh-hk": "處女座", "zh-cn": "处女座", "zh-tw": "處女座" }, emoji: "♍", start: [8, 23], dates: "Aug 23 – Sep 22", element: "earth", modality: "mutable",
      blurb: { en: "Precise, thoughtful, quietly holding the whole operation together.",
        "zh-hk": "做嘢一絲不苟又細心，默默哋撐起成件事嘅就係處女座。",
        "zh-cn": "做事精准又细心，默默把整件事撑起来的那个人。",
        "zh-tw": "精準、細心，安安靜靜把整件事撐起來。" } },
    { id: "libra", name: { en: "Libra", "zh-hk": "天秤座", "zh-cn": "天秤座", "zh-tw": "天秤座" }, emoji: "♎", start: [9, 23], dates: "Sep 23 – Oct 22", element: "air", modality: "cardinal",
      blurb: { en: "Charm with a sense of justice. Libra makes balance look beautiful.",
        "zh-hk": "有魅力又講公道，天秤座連「平衡」呢件事都做到好靚。",
        "zh-cn": "有魅力又讲公道，天秤座能把「平衡」这件事变得很美。",
        "zh-tw": "有魅力，也有正義感。天秤座讓「平衡」這件事看起來很好看。" } },
    { id: "scorpio", name: { en: "Scorpio", "zh-hk": "天蠍座", "zh-cn": "天蝎座", "zh-tw": "天蠍座" }, emoji: "♏", start: [10, 23], dates: "Oct 23 – Nov 21", element: "water", modality: "fixed",
      blurb: { en: "Intense, magnetic, allergic to small talk. Scorpio sees through everything.",
        "zh-hk": "個性濃烈又有磁場，最怕嘅就係得個講字嘅寒暄。天蠍座乜嘢都睇得通透。",
        "zh-cn": "浓烈又有磁场，最怕的就是尬聊。天蝎座什么都看得透。",
        "zh-tw": "濃烈、有磁性，對客套話過敏。天蠍座什麼都看得穿。" } },
    { id: "sagittarius", name: { en: "Sagittarius", "zh-hk": "射手座", "zh-cn": "射手座", "zh-tw": "射手座" }, emoji: "♐", start: [11, 22], dates: "Nov 22 – Dec 21", element: "fire", modality: "mutable",
      blurb: { en: "Wild optimism with a passport. Sagittarius aims far and laughs loudly.",
        "zh-hk": "帶埋本護照嘅野生樂觀派，射手座目標睇得好遠，笑聲又夠爽朗。",
        "zh-cn": "带着护照的野生乐观派，射手座目标定得远，笑声也放得开。",
        "zh-tw": "帶著護照的樂觀主義。射手座瞄得很遠，笑得很大聲。" } },
    { id: "capricorn", name: { en: "Capricorn", "zh-hk": "摩羯座", "zh-cn": "摩羯座", "zh-tw": "摩羯座" }, emoji: "♑", start: [12, 22], dates: "Dec 22 – Jan 19", element: "earth", modality: "cardinal",
      blurb: { en: "The mountain goat: patient, ambitious, always climbing something.",
        "zh-hk": "山羊本羊：有耐性又有野心，成日都喺度向上爬緊。",
        "zh-cn": "山羊本羊：有耐性、有野心，永远在往上爬。",
        "zh-tw": "山羊：有耐性、有企圖心，永遠在爬某一座山。" } },
    { id: "aquarius", name: { en: "Aquarius", "zh-hk": "水瓶座", "zh-cn": "水瓶座", "zh-tw": "水瓶座" }, emoji: "♒", start: [1, 20], dates: "Jan 20 – Feb 18", element: "air", modality: "fixed",
      blurb: { en: "Ten years ahead of the trend and fine being misunderstood about it.",
        "zh-hk": "成日走喺潮流前面十年，就算俾人唔明都照樣淡定。",
        "zh-cn": "永远走在潮流前十年，被人误解都无所谓。",
        "zh-tw": "走在趨勢前面十年，而且不介意因此被誤會。" } },
    { id: "pisces", name: { en: "Pisces", "zh-hk": "雙魚座", "zh-cn": "双鱼座", "zh-tw": "雙魚座" }, emoji: "♓", start: [2, 19], dates: "Feb 19 – Mar 20", element: "water", modality: "mutable",
      blurb: { en: "Half dream, half ocean. Pisces feels the room before entering it.",
        "zh-hk": "一半係夢，一半係海。雙魚座未行入房間都已經感受晒個氣氛。",
        "zh-cn": "一半是梦，一半是海。双鱼座还没走进房间，就已经先感受到氛围。",
        "zh-tw": "一半是夢，一半是海。雙魚座還沒進門，就先感覺到整個場的氣氛。" } }
  ];

  // ---- Daily horoscope pools ------------------------------------------------
  // Each pool is { en, "zh-hk", "zh-cn" } with matching length/order per locale
  // (index i in every locale is the "same" line, translated).
  Quirky.data.horoscope = {
    opener: {
      en: [
        "The sky is quietly working in your favor today.",
        "Today has main-character lighting written all over it.",
        "A subtle shift in energy puts the wind at your back.",
        "The stars aren't shouting today — they're conspiring.",
        "Something you set in motion earlier finally starts to move.",
        "Today rewards presence over performance.",
        "There's a green light in your chart. Use it.",
        "Cosmic weather: clear, with a chance of small wins.",
        "The universe owes you one, and today it pays interest.",
        "Today favors the bold — and you woke up qualified.",
        "An ordinary-looking day with an unusually open door in it.",
        "Your intuition is running hot today. Trust the first read."
      ],
      "zh-tw": [
        "今天整片天空都在默默幫你。",
        "今天的打光完全是主角待遇。",
        "能量悄悄轉了個向，風開始從背後吹。",
        "今天的星星不吵不鬧，只是在暗中幫你安排。",
        "你之前推動的某件事，今天終於開始動了。",
        "今天獎勵的是「在場」，不是「表現」。",
        "你的星盤上亮了綠燈，別浪費。",
        "宇宙天氣：晴，偶爾飄一點小確幸。",
        "宇宙欠你一次，今天連利息一起還。",
        "今天站在大膽的人這邊，而你一起床就有資格。",
        "看起來很普通的一天，裡面藏著一扇開得特別大的門。",
        "今天你的直覺特別準，相信第一個念頭。"
      ],
"zh-hk": [
        "今日個天默默哋幫緊你㗎。",
        "今日成日都自帶主角光環咁款。",
        "股能量靜靜哋轉咗個方向，風開始吹返順你嘅方向。",
        "今日啲星星唔係喺度嘈，係喺度密謀緊幫你。",
        "之前你埋落嘅嘢，今日終於開始郁起嚟。",
        "今日獎嘅係「用心投入」，唔係「做戲畀人睇」。",
        "你個命盤有盞綠燈，記得用喇。",
        "今日宇宙天氣：天晴，間中有機會執到小確幸。",
        "宇宙欠你嘅，今日開始連本帶利還畀你。",
        "今日偏心啲夠膽嘅人——而你一早就夠格喇。",
        "睇落好平凡嘅一日，其實暗藏一道特別開得闊嘅門。",
        "今日直覺特別準，信第一下感覺就得㗎喇。"
      ],
      "zh-cn": [
        "今天天空都在悄悄帮你。",
        "今天简直自带主角光环。",
        "能量悄悄转了个方向，风开始往你这边吹。",
        "今天星星不是在喧哗，是在悄悄给你铺路。",
        "之前埋下的一颗种子，今天终于开始发芽。",
        "今天奖励的是「在场」，不是「表演」。",
        "命盘里有个绿灯，记得用它。",
        "今日宇宙天气：晴，偶有小确幸。",
        "宇宙欠你的，今天开始还本带利。",
        "今天偏爱勇敢的人，而你一早就够格了。",
        "看起来普通的一天，藏着一扇不寻常的门。",
        "今天直觉特别灵，相信第一反应。"
      ]
    },
    love: {
      en: [
        "In love, say the honest thing early — it lands softer than you fear.",
        "Someone is paying closer attention to you than you realize.",
        "Connection deepens where you stop performing and start relaxing.",
        "A small gesture — a message, a meme, a coffee — carries real weight today.",
        "Old spark, new context. Don't dismiss it out of habit.",
        "Your charm is at full strength. Aim it kindly.",
        "Listen twice as much as you talk tonight and watch what unlocks.",
        "The right people feel like rest, not effort. Notice who does."
      ],
      "zh-tw": [
        "感情上，真心話早點說出口——沒有你想像中那麼難接住。",
        "有個人注意你的程度，比你以為的還要多。",
        "當你不再表演、開始放鬆，關係才真的靠近。",
        "一個小動作——一則訊息、一張迷因、一杯咖啡——今天的份量都不小。",
        "舊的火花，新的情境。別因為習慣就直接跳過。",
        "你的魅力今天滿格，記得用得溫柔一點。",
        "今晚聽的時間是說的兩倍，看看會鬆開什麼。",
        "對的人讓你覺得是休息，不是費力。注意一下是誰。"
      ],
"zh-hk": [
        "感情呢方面，早啲講出真心話啦——其實冇你諗得咁難接受㗎。",
        "有人偷偷哋留意緊你，比你以為嘅仲要多。",
        "唔使再扮嘢喇，你放鬆返嗰刻，段關係先至真正拉埋近啲。",
        "一個小動作——一個訊息、一個 meme、一杯咖啡——今日份量都好重㗎。",
        "舊嘅火花，新嘅劇情。唔好因為慣咗就隨手 skip 咗佢。",
        "你今日魅力全開，記得靚靚哋善用佢。",
        "今晚多聽少講，你會解鎖到啲意想不到嘅嘢。",
        "啱嘅人相處起嚟好似休息，唔係消耗——留意下邊個係咁㗎。"
      ],
      "zh-cn": [
        "感情上，早点说真心话——其实比你想象中更容易被接住。",
        "有人在偷偷关注你，比你以为的更多。",
        "别再演了，放松下来的那一刻，关系才真正开始变深。",
        "一个小动作——一条消息、一个表情包、一杯咖啡——今天分量都很重。",
        "旧火花，新剧情。别因为习惯就轻易划掉它。",
        "你的魅力值今天全开，记得温柔地用。",
        "今晚多听少说，会解锁一些意想不到的东西。",
        "对的人相处起来像休息，不是消耗——留意一下是谁。"
      ]
    },
    career: {
      en: [
        "At work, finish the small thing first — momentum does the rest.",
        "Your idea is better than the confidence you're giving it. Speak up once.",
        "A tedious task hides a shortcut today. Look for it before grinding.",
        "Someone senior notices your consistency. Keep the streak alive.",
        "Say no to one thing today. It makes every yes stronger.",
        "Collaboration beats solo heroics before lunch. After lunch, focus.",
        "Double-check the details today — future you sends thanks.",
        "The bold ask has better odds than usual. Make it politely."
      ],
      "zh-tw": [
        "工作上先把小事做完——後面的動能會自己接手。",
        "你的想法比你給它的信心好，開口講一次吧。",
        "今天有件麻煩事裡面藏著捷徑，先找一下再埋頭做。",
        "有位資深的人注意到你的穩定，別讓這個紀錄斷掉。",
        "今天拒絕一件事，會讓你答應的每一件都更有份量。",
        "中午前合作勝過單打獨鬥，中午後專心做自己的。",
        "今天把細節再看一遍，未來的你會謝謝現在的你。",
        "今天開口要的成功率比平常高，記得禮貌一點。"
      ],
"zh-hk": [
        "返工先搞掂啲小事——之後啲勢頭自然帶埋你手尾嘢一齊搞掂。",
        "你嘅諗法其實好過你自己畀嘅信心，膽粗粗講一次出嚟啦。",
        "有件煩瑣嘢入面暗藏捷徑，今日先搵下，唔好死做爛做。",
        "有前輩留意緊你嘅穩定表現，呢個氣勢千祈咪斷㗎。",
        "今日對一件事講唔字，會令你之後嘅應承更加有分量。",
        "食晏前多啲合作，唔好單打獨鬥；食晏後就專心做返自己嘢。",
        "今日啲細節多check一次——第日嘅你會多謝而家嘅你。",
        "夠膽開口提要求，今日成功率比平時高，態度客氣啲就得。"
      ],
      "zh-cn": [
        "工作上先搞定小事——势头会带着你把大事也搞定。",
        "你的想法其实比你自己给的信心更靠谱，大胆说出来一次。",
        "一件麻烦事里藏着捷径，今天先找找看，别急着硬刚。",
        "有前辈留意到你的稳定输出，这股势头别断。",
        "今天对一件事说不，会让你其他的答应更有分量。",
        "午饭前多合作少单打独斗，午饭后专心搞自己的。",
        "今天多检查一遍细节——以后的你会谢谢现在的你。",
        "大胆开口提要求，今天成功率比平时高，语气客气一点就好。"
      ]
    },
    wellness: {
      en: [
        "Your energy peaks early — schedule the hard thing before noon.",
        "Hydrate like it's your job. Your focus this afternoon depends on it.",
        "A ten-minute walk resets more than an hour of scrolling.",
        "Guard one quiet hour today. It's not laziness, it's maintenance.",
        "Stretch. Yes, right now. The stars said so.",
        "Sleep is the real glow-up tonight — protect it.",
        "Sunlight before screens, if you can manage it.",
        "Your body already knows the answer. Ask it before deciding."
      ],
      "zh-tw": [
        "你的精力高峰在早上——難搞的事排在中午前。",
        "把喝水當成工作看待，下午的專注力全靠它。",
        "走十分鐘，比滑一小時手機更能把人重開機。",
        "今天守住一小時的安靜。那不是懶，那是保養。",
        "伸展一下。對，就是現在。星星說的。",
        "今晚真正的變美關鍵是睡眠，把它顧好。",
        "可以的話，先曬到太陽，再看螢幕。",
        "你的身體其實已經知道答案了，決定之前先問問它。"
      ],
"zh-hk": [
        "今日精力集中喺朝早——難搞嘅嘢就排晏晝之前做晒佢。",
        "飲水當正經事嚟做，下晝能唔能夠專心全靠佢。",
        "行十分鐘街，好過刷一個鐘手機咁重啟返個人。",
        "今日留返一個鐘畀自己靜一靜，呢個唔係懶，係保養。",
        "起身拉一拉筋。係呀，就係而家，啲星星話㗎。",
        "今晚真正嘅變靚秘訣係瞓夠——好好保護佢。",
        "得閒嘅話，先曬吓太陽先睇手機。",
        "你身體其實老早就知道答案㗎喇，做決定之前問吓佢先。"
      ],
      "zh-cn": [
        "精力今天集中在早上——难啃的事情安排在中午之前做。",
        "喝水当成正经事来做，下午能不能专注全靠它。",
        "散步十分钟，比刷手机一小时更能重启状态。",
        "今天留一个小时给自己安静一下，这不是偷懒，是保养。",
        "起来伸个懒腰。对，就是现在，星星说的。",
        "今晚真正的变美秘诀是睡够——好好保护它。",
        "有条件的话，先晒晒太阳再看手机。",
        "身体其实早就知道答案，做决定前先问问它。"
      ]
    },
    closer: {
      en: [
        "Tiny wins count double today.",
        "Whatever you water today will grow all week.",
        "Be slightly braver than comfortable. That's the dose.",
        "Keep receipts on your good ideas.",
        "Today's detour is next week's story.",
        "You're closer than the timeline suggests.",
        "Let it be easy. Some days simply are.",
        "End the day proud of one specific thing."
      ],
      "zh-tw": [
        "今天的小勝利，都算兩倍。",
        "今天澆的水，會長一整個禮拜。",
        "比舒服的程度再勇敢一點點，那個劑量剛剛好。",
        "好點子記得留下證據。",
        "今天繞的路，是下週的故事。",
        "你比時間軸看起來的還要接近了。",
        "讓它簡單就好。有些日子本來就這樣。",
        "今天結束前，為一件具體的事感到驕傲。"
      ],
"zh-hk": [
        "今日啲小成就，全部當雙倍計。",
        "今日你灌溉嘅嘢，會生長足足一個星期。",
        "比舒適區再勇敢少少就啱㗎喇。",
        "自己嘅好橋記得留個底。",
        "今日行嘅冤枉路，會變成下星期嘅故事。",
        "其實你已經比個時間表話俾你聽嘅仲要近好多。",
        "就由得佢輕鬆啦，有啲日子本身就係咁易過。",
        "今日臨瞓前，為一件實實在在嘅事驕傲一下。"
      ],
      "zh-cn": [
        "今天的小成就，都要算双倍。",
        "今天你浇灌的东西，会长足一整个星期。",
        "比舒适圈再勇敢一点点，刚刚好就够。",
        "记住自己的好点子，留个证据。",
        "今天的绕路，会变成下星期的故事。",
        "你其实比进度表显示的更接近了。",
        "就让它简单一点吧，有些日子本来就该轻松。",
        "今天结束前，为一件具体的事骄傲一下。"
      ]
    },
    luckyColors: {
      en: ["crimson", "gold", "emerald", "violet", "sky blue", "rose", "silver", "amber", "teal", "indigo", "coral", "moss green"],
      "zh-tw": [
        "緋紅",
        "金",
        "翠綠",
        "紫羅蘭",
        "天藍",
        "玫瑰紅",
        "銀",
        "琥珀",
        "藍綠",
        "靛藍",
        "珊瑚紅",
        "苔綠"
      ],
"zh-hk": ["緋紅", "金色", "祖母綠", "紫羅蘭", "天藍色", "玫瑰粉", "銀色", "琥珀色", "湖水藍", "靛藍", "珊瑚橙", "苔蘚綠"],
      "zh-cn": ["绯红", "金色", "祖母绿", "紫罗兰", "天蓝色", "玫瑰粉", "银色", "琥珀色", "湖蓝色", "靛蓝", "珊瑚橙", "苔藓绿"]
    },
    luckyEmoji: ["🌟", "🍀", "🌊", "🔥", "🌙", "☀️", "💫", "🦋", "🐚", "🗝️", "🎈", "🌸"]
  };

  // ---- Compatibility copy ------------------------------------------------------
  Quirky.data.compat = {
    high: {
      en: [
        "This pairing runs on the same current — effortless understanding, occasional chaos, zero boredom.",
        "You two speak fluent each-other. The connection is instant and the inside jokes are inevitable.",
        "A natural alliance: same fuel, same fire. Just remember someone has to hold the map."
      ],
      "zh-tw": [
        "這組是同一個頻率——理解幾乎不用花力氣，偶爾有點亂，但絕不無聊。",
        "你們講的是彼此的母語。一接上就通，內哏也一定會有。",
        "天生的同盟：同一種燃料，同一把火。只是記得要有一個人負責看地圖。"
      ],
"zh-hk": [
        "呢對組合天生同一個頻道——唔使解釋都明白，偶爾有啲亂但絕對唔悶。",
        "你哋兩個講嘅根本係對方嘅「母語」，一拍即合，遲早會有埋自己嘅 inside joke。",
        "天生一對：同一種燃料，同一團火。不過記住，總要有一個人負責睇地圖。"
      ],
      "zh-cn": [
        "这对组合天生同频——理解毫不费力，偶尔小混乱，但绝不无聊。",
        "你们俩根本是彼此的「母语」，火花一点就着，内部梗迟早会自动生成。",
        "天生的联盟：同样的燃料，同样的火。只是记得，总要有一个人拿着地图。"
      ]
    },
    good: {
      en: [
        "Different styles, same destination. You round off each other's sharp edges beautifully.",
        "This works like a good duet — different voices, better harmony. Give it room to breathe.",
        "Opposite instincts, complementary strengths. The friction is a feature: it polishes."
      ],
      "zh-tw": [
        "風格不同，方向一樣。你們把對方的稜角磨得剛剛好。",
        "像一首好聽的對唱——聲音不同，和聲更好。給它一點呼吸的空間。",
        "直覺相反，優點互補。這種摩擦不是問題，是拋光。"
      ],
"zh-hk": [
        "風格唔同，終點就一樣。你哋會慢慢磨走返對方啲棱角，磨得幾靚㗎。",
        "呢段關係好似一場靚嘅二重唱——聲音唔同，夾埋一齊仲好聽。畀啲空間佢慢慢發酵。",
        "本能相反，優勢互補。有啲磨擦唔係壞事，係打磨緊嗻。"
      ],
      "zh-cn": [
        "风格不同，目的地一样。你们能温柔地磨掉彼此的棱角。",
        "这段关系像一场好的二重唱——声音不同，合起来更好听。给它一点呼吸的空间。",
        "本能相反，优势互补。摩擦不是问题，是打磨。"
      ]
    },
    growth: {
      en: [
        "A challenge pairing — and challenge is where the best stories start. Patience unlocks it.",
        "You orbit at different speeds. If you sync the calendars (and the expectations), sparks fly.",
        "Not the easy road, but easy was never the interesting one. Curiosity keeps this alive."
      ],
      "zh-tw": [
        "這組是挑戰題——而最好的故事都是從挑戰開始的。有耐心就解得開。",
        "你們運行的速度不一樣。行事曆（還有期待值）對上了，火花就出來了。",
        "不是好走的路，但好走的路從來都不有趣。好奇心會讓這段一直活著。"
      ],
"zh-hk": [
        "呢對係有挑戰性嘅組合——不過最正嘅故仔，通常都係由挑戰開始㗎。有耐性就解鎖到。",
        "你哋兩個運行嘅速度唔同。如果對得埋時間表（同埋期望），火花就會出現㗎喇。",
        "唔係一條易行嘅路，不過易行嘅路從來都唔係最好玩嗰條。好奇心會令呢段關係一直生生猛猛。"
      ],
      "zh-cn": [
        "这是一段有挑战的组合——但最好的故事，都是从挑战开始的。耐心是解锁的钥匙。",
        "你们运行的速度不一样。如果能对上日程（和期望），火花就会出现。",
        "不是最容易的一条路，但容易的路从来都不是最有意思的那条。好奇心能让这段关系一直活着。"
      ]
    }
  };
})();
