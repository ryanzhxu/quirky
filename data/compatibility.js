/* Quirky dataset — Compatibility daily 10-question sets.
   Every day, one player answers 10 quick either/or (this-or-that) questions
   about themselves; a friend opening the challenge link answers the SAME 10
   questions about THEMSELVES too (not a prediction of the author — that is
   telepathy's game). The score is how many of the 10 answers happen to
   match, shown as a percentage: "you're 70% the same person."

   APPEND-ONLY, LIKE TELEPATHY.JS/TAKES.JS/CONNECTIONS.JS: a set's position in
   this array (its "day slot", picked by Quirky.daily.pickDaily) determines
   which set a given day number resolves to. NEVER reorder, insert, or delete
   a set that has already shipped — that would silently change what a past
   challenge link resolves to. Only ever APPEND new sets to the end.

   Each set is fully TRANSCREATED per locale — en / zh-tw / zh-hk / zh-cn are
   FOUR INDEPENDENT question banks sharing a loose theme, not translations of
   each other (same approach as telepathy.js). Unlike telepathy, this app
   ships zh-tw content from day one — no i18nGaps entry needed.

   Self-report only: every question asks about the player's own habits,
   feelings or preferences — nothing that could be true or false about the
   world. Every option is pickable without embarrassment on a public share.
   Options are built to genuinely split people roughly evenly, so a
   comparison score actually varies.

   Each locale entry needs exactly 10 { q, opts } questions, each opts an
   array of exactly 2 strings. zh-hk uses real Hong Kong spoken Cantonese 口語
   (屋企/嘢/緊/佢/慳錢 life). zh-tw is Taiwan Mandarin with zero Cantonese
   particles and zero HK vocabulary (軟體/網路/影片/螢幕 -- never
   軟件/網絡/視頻/屏幕). zh-cn uses natural mainland casual register
   (微信/外卖/朋友圈 life, Simplified script). Full-width punctuation
   throughout all CJK text. Selection:
   Quirky.daily.pickDaily(Quirky.data.compatibility, "compatibility"[, date]). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.compatibility = [

    { // 1 — morning & everyday self
      en: { qs: [
        { q: "First thing I do after waking up is…", opts: ["Check my phone", "Get straight out of bed"] },
        { q: "My alarm is set for…", opts: ["Right when I need to get up", "Way earlier, with snooze buffer"] },
        { q: "I make my bed…", opts: ["Every morning", "Basically never"] },
        { q: "Breakfast, for me, is…", opts: ["A must", "Optional, easy to skip"] },
        { q: "My phone stays on…", opts: ["Silent", "Full volume"] },
        { q: "I'd rather someone…", opts: ["Text me", "Call me"] },
        { q: "My walking pace is…", opts: ["Fast, always somewhere to be", "Slow, in no rush"] },
        { q: "I fall asleep…", opts: ["Fast, lights out", "Slow, mind still going"] },
        { q: "My bedroom right now is…", opts: ["Tidy", "A little messy"] },
        { q: "I check the weather…", opts: ["Every day", "Only if it looks bad out"] }
      ] },
      "zh-tw": { qs: [
        { q: "起床後第一件事是…", opts: ["滑手機", "直接下床"] },
        { q: "我的鬧鐘設定是…", opts: ["剛好是要起床的時間", "提早很多，靠貪睡按好幾次"] },
        { q: "我整理床鋪的頻率是…", opts: ["每天都會", "幾乎從來不會"] },
        { q: "早餐對我來說是…", opts: ["一定要吃", "可有可無，常常跳過"] },
        { q: "我的手機平常是…", opts: ["靜音", "開最大聲"] },
        { q: "比起講電話，我更希望對方…", opts: ["傳訊息給我", "直接打給我"] },
        { q: "我走路的速度是…", opts: ["很快，總是趕時間", "很慢，不趕"] },
        { q: "我入睡的速度是…", opts: ["很快，倒頭就睡", "很慢，腦袋還在轉"] },
        { q: "我房間現在的狀態是…", opts: ["整整齊齊", "有點亂"] },
        { q: "我看天氣預報的頻率是…", opts: ["每天都看", "天氣看起來很差才看"] }
      ] },
      "zh-hk": { qs: [
        { q: "一瞓醒第一件事係…", opts: ["篤手機", "即刻起身"] },
        { q: "我個鬧鐘設定係…", opts: ["啱啱好起身嗰個時間", "早好多，撳幾次貪瞓掣"] },
        { q: "我摺被鋪床嘅次數係…", opts: ["日日都會", "幾乎冇試過"] },
        { q: "早餐對我嚟講係…", opts: ["一定要食", "食唔食都得，成日唔食"] },
        { q: "我部電話平時係…", opts: ["靜音", "開到最大聲"] },
        { q: "比起打電話，我寧願人哋…", opts: ["send message畀我", "直接打畀我"] },
        { q: "我行路嘅速度係…", opts: ["好快，成日趕時間", "好慢，唔急"] },
        { q: "我瞓著嘅速度係…", opts: ["好快，一瞓就着", "好慢，個腦仲喺度諗嘢"] },
        { q: "我間房而家嘅狀態係…", opts: ["執到好整齊", "有少少亂"] },
        { q: "我睇天氣預報嘅次數係…", opts: ["日日都睇", "睇落好似會落雨先睇"] }
      ] },
      "zh-cn": { qs: [
        { q: "醒来后第一件事是…", opts: ["刷手机", "直接起床"] },
        { q: "我的闹钟设定…", opts: ["刚好是要起床的时间", "提前很多，靠贪睡按好几次"] },
        { q: "我整理床铺的频率是…", opts: ["每天都会", "基本不会"] },
        { q: "早餐对我来说是…", opts: ["必须吃", "可有可无，经常不吃"] },
        { q: "我的手机平时是…", opts: ["静音", "开到最大声"] },
        { q: "比起打电话，我更希望对方…", opts: ["给我发消息", "直接打给我"] },
        { q: "我走路的速度是…", opts: ["很快，总是在赶时间", "很慢，不着急"] },
        { q: "我入睡的速度是…", opts: ["很快，倒头就睡", "很慢，脑子还在转"] },
        { q: "我房间现在的状态是…", opts: ["整整齐齐", "有点乱"] },
        { q: "我看天气预报的频率是…", opts: ["每天都看", "看起来要下雨才看"] }
      ] }
    },

    { // 2 — food & eating
      en: { qs: [
        { q: "Given the choice, I'd pick…", opts: ["Sweet", "Savory"] },
        { q: "Leftovers in the fridge…", opts: ["Get eaten the next day", "Sit there until someone tosses them"] },
        { q: "At a restaurant, I…", opts: ["Order the same thing every time", "Always try something new"] },
        { q: "Pineapple on pizza is…", opts: ["Correct, don't @ me", "A crime"] },
        { q: "Spicy food, for me, is…", opts: ["The whole point", "A last resort"] },
        { q: "I eat breakfast…", opts: ["Right when I wake up", "Hours later, or not at all"] },
        { q: "My go-to comfort food is…", opts: ["Warm and homemade", "Fast and greasy"] },
        { q: "Cooking, to me, is…", opts: ["Genuinely relaxing", "A chore to get through"] },
        { q: "I snack…", opts: ["All day, small bites", "Rarely, but big meals"] },
        { q: "Given a free hour, I'd rather…", opts: ["Cook something myself", "Order in"] }
      ] },
      "zh-tw": { qs: [
        { q: "可以選的話，我會挑…", opts: ["甜的", "鹹的"] },
        { q: "冰箱裡的剩菜…", opts: ["隔天就會被吃光", "放到有人受不了丟掉為止"] },
        { q: "在餐廳點餐，我…", opts: ["每次都點一樣的", "每次都想試新的"] },
        { q: "鳳梨加在披薩上…", opts: ["當然可以，別跟我吵", "絕對不行"] },
        { q: "辣的食物對我來說是…", opts: ["整餐的重點", "不得已才吃"] },
        { q: "我吃早餐的時間是…", opts: ["一起床就吃", "很晚才吃，或乾脆不吃"] },
        { q: "我的療癒食物是…", opts: ["溫熱的家常菜", "快速又油膩的那種"] },
        { q: "煮飯對我來說是…", opts: ["真的滿放鬆的", "硬著頭皮做完的家務"] },
        { q: "我吃零食的習慣是…", opts: ["整天都在吃一點點", "很少吃，但一吃就是一大份"] },
        { q: "有一小時空檔，我寧願…", opts: ["自己下廚", "叫外送"] }
      ] },
      "zh-hk": { qs: [
        { q: "可以揀嘅話，我會揀…", opts: ["甜嘅", "鹹嘅"] },
        { q: "雪櫃入面嘅餸尾…", opts: ["第二日就會食晒", "放到有人頂唔順先掉"] },
        { q: "喺餐廳叫嘢食，我…", opts: ["每次都叫返嗰樣", "每次都想試新嘢"] },
        { q: "菠蘿放喺Pizza度…", opts: ["絕對啱，唔好同我拗", "絕對唔啱"] },
        { q: "辣嘢對我嚟講係…", opts: ["成餐嘢嘅重點", "冇得揀先食"] },
        { q: "我食早餐嘅時間係…", opts: ["一瞓醒就食", "好夜先食，或者索性唔食"] },
        { q: "我嘅comfort food係…", opts: ["溫熱嘅住家菜", "快靚正但好肥膩嗰啲"] },
        { q: "煮嘢食對我嚟講係…", opts: ["真係幾relax㗎", "頂硬上做完嘅家務"] },
        { q: "我食零食嘅習慣係…", opts: ["成日食少少", "好少食，但一食就一大堆"] },
        { q: "有一個鐘頭得閒，我寧願…", opts: ["自己落廚", "叫外賣"] }
      ] },
      "zh-cn": { qs: [
        { q: "可以选的话，我会挑…", opts: ["甜的", "咸的"] },
        { q: "冰箱里的剩菜…", opts: ["第二天就会吃完", "放到有人受不了才扔"] },
        { q: "在餐厅点餐，我…", opts: ["每次都点一样的", "每次都想尝试新的"] },
        { q: "菠萝放披萨上…", opts: ["当然可以，别跟我争", "绝对不行"] },
        { q: "辣的食物对我来说是…", opts: ["整顿饭的重点", "没办法才吃"] },
        { q: "我吃早饭的时间是…", opts: ["一起床就吃", "很晚才吃，或者干脆不吃"] },
        { q: "我的治愈系食物是…", opts: ["热乎乎的家常菜", "又快又油腻的那种"] },
        { q: "做饭对我来说是…", opts: ["真的挺解压的", "硬着头皮做完的家务"] },
        { q: "我吃零食的习惯是…", opts: ["一整天都在吃一点点", "很少吃，但一吃就是一大份"] },
        { q: "有一小时空闲，我宁愿…", opts: ["自己下厨", "点外卖"] }
      ] }
    },

    { // 3 — social energy
      en: { qs: [
        { q: "After a long week, I want…", opts: ["A night out with people", "A night in, alone"] },
        { q: "At a party, you'll find me…", opts: ["In the middle of the crowd", "Off to the side with one or two people"] },
        { q: "My ideal weekend has…", opts: ["Plans every day", "Zero plans at all"] },
        { q: "Group chats, for me, are…", opts: ["A constant scroll", "Mostly muted"] },
        { q: "Meeting new people makes me feel…", opts: ["Energized", "Drained, but okay after"] },
        { q: "I'd rather celebrate my birthday with…", opts: ["A big group", "A few close people"] },
        { q: "Small talk is…", opts: ["Easy for me", "Something I push through"] },
        { q: "In a group project, I usually…", opts: ["Take the lead", "Let someone else lead"] },
        { q: "My friend group is…", opts: ["Big, lots of people", "Small, just a few close ones"] },
        { q: "I recharge best by…", opts: ["Being around people", "Being alone"] }
      ] },
      "zh-tw": { qs: [
        { q: "忙了一整週之後，我想要…", opts: ["跟大家出去晚上聚聚", "自己一個人待在家"] },
        { q: "派對上，你會發現我…", opts: ["在人群正中間", "跟一兩個人窩在角落"] },
        { q: "我理想的週末是…", opts: ["每天都排滿行程", "完全沒有任何計畫"] },
        { q: "群組對我來說是…", opts: ["一直在滑", "幾乎都設靜音"] },
        { q: "認識新朋友讓我感覺…", opts: ["充滿能量", "有點累，但過一下就好"] },
        { q: "慶生的話，我寧願找…", opts: ["一大群人", "幾個好朋友就好"] },
        { q: "跟陌生人閒聊…", opts: ["對我來說很輕鬆", "是我硬撐過去的事"] },
        { q: "小組報告，我通常會…", opts: ["主動帶頭", "讓別人帶頭"] },
        { q: "我的朋友圈是…", opts: ["很大，認識很多人", "很小，就那幾個好朋友"] },
        { q: "最能幫我充電的方式是…", opts: ["有人陪", "一個人靜靜"] }
      ] },
      "zh-hk": { qs: [
        { q: "捱完一個星期之後，我想…", opts: ["同班friend出去玩一晚", "自己一個喺屋企唞下"] },
        { q: "喺Party度，你會見到我…", opts: ["企喺人群正中間", "同一兩個人埋喺一邊"] },
        { q: "我理想嘅週末係…", opts: ["日日都有節目", "完全冇任何plan"] },
        { q: "Group對我嚟講係…", opts: ["成日都喺度篤", "大部分都set咗靜音"] },
        { q: "識新朋友令我覺得…", opts: ["好有power", "有啲攰，但之後就冇事"] },
        { q: "慶祝生日，我寧願搵…", opts: ["一大班人", "得幾個好朋友就夠"] },
        { q: "同人閒聊…", opts: ["對我嚟講好輕鬆", "係我頂硬上先做到嘅嘢"] },
        { q: "小組功課，我通常會…", opts: ["主動話事", "畀第二個人話事"] },
        { q: "我班friend係…", opts: ["好多人，成班咁大", "好少人，得幾個好friend"] },
        { q: "最叻幫我叉電嘅方法係…", opts: ["有人喺埋身", "一個人靜靜哋"] }
      ] },
      "zh-cn": { qs: [
        { q: "忙完一整周之后，我想要…", opts: ["跟大家出去聚一晚", "自己一个人在家待着"] },
        { q: "派对上，你会发现我…", opts: ["在人群正中间", "跟一两个人窝在角落"] },
        { q: "我理想的周末是…", opts: ["每天都排满行程", "完全没有任何安排"] },
        { q: "群聊对我来说是…", opts: ["一直在刷", "基本都设了免打扰"] },
        { q: "认识新朋友让我感觉…", opts: ["很有活力", "有点累，但之后就好了"] },
        { q: "过生日，我更想找…", opts: ["一大群人", "几个好朋友就好"] },
        { q: "跟人闲聊…", opts: ["对我来说很轻松", "是我硬撑过去的事"] },
        { q: "小组作业，我通常会…", opts: ["主动带头", "让别人来带"] },
        { q: "我的朋友圈是…", opts: ["很大，认识很多人", "很小，就那几个好朋友"] },
        { q: "最能给我充电的方式是…", opts: ["有人陪着", "一个人待着"] }
      ] }
    },

    { // 4 — money mindset
      en: { qs: [
        { q: "A surprise $50 shows up. I…", opts: ["Save it", "Spend it right away"] },
        { q: "Before a big purchase, I…", opts: ["Research for days", "Just buy it if I like it"] },
        { q: "Splitting a bill with friends, I…", opts: ["Calculate exactly what I owe", "Just send a round number"] },
        { q: "I'd rather have…", opts: ["More money, less free time", "More free time, less money"] },
        { q: "My spending on takeout is…", opts: ["Higher than I'd like to admit", "Pretty rare, honestly"] },
        { q: "I check my bank balance…", opts: ["Almost every day", "Only when I have to"] },
        { q: "A sale sign makes me…", opts: ["Stop and look", "Walk right past"] },
        { q: "Saving for something big, I'd rather…", opts: ["Cut spending everywhere", "Just wait it out slowly"] },
        { q: "My ideal payday move is…", opts: ["Straight into savings", "Treat myself first"] },
        { q: "Borrowing money from a friend feels…", opts: ["Totally fine, no big deal", "Uncomfortable, I'd rather not"] }
      ] },
      "zh-tw": { qs: [
        { q: "突然多了50美金，我會…", opts: ["存起來", "馬上花掉"] },
        { q: "買大東西之前，我會…", opts: ["爬文研究好幾天", "喜歡就直接買"] },
        { q: "跟朋友分帳，我會…", opts: ["算到剛好我該付的金額", "直接轉一個整數就好"] },
        { q: "比起錢，我更想要…", opts: ["更多自由時間", "更多錢"] },
        { q: "我花在外送上的錢…", opts: ["比我想承認的還多", "老實說滿少的"] },
        { q: "我看銀行餘額的頻率是…", opts: ["幾乎每天", "只有必要才看"] },
        { q: "看到打折的招牌，我會…", opts: ["停下來看一下", "直接走過去"] },
        { q: "為了存一大筆錢，我寧願…", opts: ["什麼都省一點", "就慢慢等時間到"] },
        { q: "發薪日理想的做法是…", opts: ["直接存起來", "先犒賞自己"] },
        { q: "跟朋友借錢對我來說感覺…", opts: ["完全沒問題", "有點不自在，能免則免"] }
      ] },
      "zh-hk": { qs: [
        { q: "突然多咗50蚊美金，我會…", opts: ["儲埋佢", "即刻花咗佢"] },
        { q: "買大嘢之前，我會…", opts: ["上網爬文研究幾日", "鍾意就即刻買"] },
        { q: "同朋友夾錢，我會…", opts: ["計到絲毫不差", "直接transfer個整數算數"] },
        { q: "比起錢，我更想要…", opts: ["更多得閒時間", "更多錢"] },
        { q: "我使喺外賣嘅錢…", opts: ["比我想認嘅仲要多", "老實講幾少"] },
        { q: "我睇銀行戶口嘅次數係…", opts: ["幾乎日日", "必要先睇"] },
        { q: "見到減價牌，我會…", opts: ["停低嚟睇下", "行埋一邊"] },
        { q: "為咗儲一大筆錢，我寧願…", opts: ["乜都慳返啲", "慢慢等時間到"] },
        { q: "出糧嗰日理想嘅做法係…", opts: ["即刻儲落去", "先使錢寵返自己"] },
        { q: "同朋友借錢對我嚟講感覺…", opts: ["完全冇問題", "有啲唔自在，可免則免"] }
      ] },
      "zh-cn": { qs: [
        { q: "突然多了50美金，我会…", opts: ["存起来", "马上花掉"] },
        { q: "买大件东西之前，我会…", opts: ["研究好几天", "喜欢就直接买"] },
        { q: "跟朋友分账，我会…", opts: ["算到刚好我该付的金额", "直接转个整数就行"] },
        { q: "比起钱，我更想要…", opts: ["更多自由时间", "更多钱"] },
        { q: "我花在外卖上的钱…", opts: ["比我想承认的还多", "老实说挺少的"] },
        { q: "我看银行余额的频率是…", opts: ["几乎每天", "只有必要才看"] },
        { q: "看到打折的牌子，我会…", opts: ["停下来看一眼", "直接走过去"] },
        { q: "为了存一大笔钱，我更想…", opts: ["什么都省着点", "就慢慢等时间到"] },
        { q: "发工资那天理想的做法是…", opts: ["直接存起来", "先犒劳自己"] },
        { q: "跟朋友借钱对我来说感觉…", opts: ["完全没问题", "有点不自在，能免则免"] }
      ] }
    },

    { // 5 — weekend & free time
      en: { qs: [
        { q: "A free Saturday starts with…", opts: ["Sleeping in", "Up early, day's already planned"] },
        { q: "My ideal trip is…", opts: ["A packed itinerary", "Wander and see what happens"] },
        { q: "Given a free evening, I'd rather…", opts: ["Watch something", "Read something"] },
        { q: "My hobbies lean more…", opts: ["Active, moving around", "Chill, sitting still"] },
        { q: "I'd rather spend a free day…", opts: ["Outdoors", "Indoors"] },
        { q: "Weekend chores get done…", opts: ["First thing, get it over with", "Last minute, if at all"] },
        { q: "A rainy day makes me feel…", opts: ["Cozy", "Restless"] },
        { q: "My ideal vacation is…", opts: ["The beach", "The mountains"] },
        { q: "Free time usually means…", opts: ["Doing something new", "Doing something familiar"] },
        { q: "I'd rather binge…", opts: ["A whole season in one sitting", "One episode at a time, spread out"] }
      ] },
      "zh-tw": { qs: [
        { q: "難得放假的星期六，我會…", opts: ["睡到自然醒", "一早起床，行程都排好了"] },
        { q: "我理想的旅行是…", opts: ["行程排得滿滿的", "隨便走走，看緣分"] },
        { q: "有個空閒的晚上，我寧願…", opts: ["看點什麼", "看書"] },
        { q: "我的興趣比較偏向…", opts: ["動態，要動來動去", "靜態，坐著就好"] },
        { q: "有空閒的一天，我寧願待在…", opts: ["戶外", "室內"] },
        { q: "週末的家事，我會…", opts: ["一開始就做完", "拖到最後一刻，甚至不做"] },
        { q: "下雨天讓我感覺…", opts: ["很有氣氛，很舒服", "坐立難安"] },
        { q: "我理想的假期是…", opts: ["海邊", "山上"] },
        { q: "空閒時間對我來說通常是…", opts: ["嘗試新的東西", "做熟悉的事"] },
        { q: "追劇的話，我寧願…", opts: ["一次追完一整季", "一集一集慢慢看"] }
      ] },
      "zh-hk": { qs: [
        { q: "難得放假嘅星期六，我會…", opts: ["瞓到自然醒", "一早起身，行程已經排好晒"] },
        { q: "我理想嘅旅行係…", opts: ["行程排到密密麻麻", "周圍行下，睇下有咩嘢發生"] },
        { q: "有個得閒嘅夜晚，我寧願…", opts: ["睇啲嘢", "睇書"] },
        { q: "我嘅興趣比較偏…", opts: ["郁動，成日周圍走", "靜態，坐低就得"] },
        { q: "有得閒嘅一日，我寧願喺…", opts: ["戶外", "屋企"] },
        { q: "週末啲家務，我會…", opts: ["一開始就做晒", "拖到最後一刻，甚至唔做"] },
        { q: "落雨天令我覺得…", opts: ["好有氣氛，好舒服", "坐唔安樂"] },
        { q: "我理想嘅假期係…", opts: ["海邊", "山上"] },
        { q: "得閒時間對我嚟講通常係…", opts: ["試吓新嘢", "做返啲熟悉嘅嘢"] },
        { q: "煲劇嘅話，我寧願…", opts: ["一次過煲晒成季", "一集一集慢慢睇"] }
      ] },
      "zh-cn": { qs: [
        { q: "难得放假的周六，我会…", opts: ["睡到自然醒", "一早起床，行程都排好了"] },
        { q: "我理想的旅行是…", opts: ["行程排得满满的", "随便走走，看缘分"] },
        { q: "有个空闲的晚上，我更想…", opts: ["看点什么", "看书"] },
        { q: "我的爱好偏向…", opts: ["动态，要动来动去", "静态，坐着就好"] },
        { q: "有空闲的一天，我更想待在…", opts: ["户外", "室内"] },
        { q: "周末的家务，我会…", opts: ["一开始就做完", "拖到最后一刻，甚至不做"] },
        { q: "下雨天让我感觉…", opts: ["很有氛围，很舒服", "坐立不安"] },
        { q: "我理想的假期是…", opts: ["海边", "山上"] },
        { q: "空闲时间对我来说通常是…", opts: ["尝试新的东西", "做熟悉的事"] },
        { q: "追剧的话，我更想…", opts: ["一口气追完一整季", "一集一集慢慢看"] }
      ] }
    },

    { // 6 — communication habits
      en: { qs: [
        { q: "When I'm annoyed at someone, I…", opts: ["Say something right away", "Let it go, or bring it up later"] },
        { q: "My texts usually get replied…", opts: ["Within minutes", "Whenever I remember"] },
        { q: "In an argument, I'd rather…", opts: ["Talk it out immediately", "Take space first, talk later"] },
        { q: "Giving feedback, I'm more…", opts: ["Blunt and direct", "Careful and gentle"] },
        { q: "Voice messages are…", opts: ["A great way to talk", "Something I always dread"] },
        { q: "I'd rather hear a hard truth…", opts: ["Straight up, no cushioning", "Gently, with some warning"] },
        { q: "When I'm wrong, I…", opts: ["Admit it right away", "Need a minute first"] },
        { q: "My default tone in messages is…", opts: ["Lots of emoji and exclamation points", "Short and plain"] },
        { q: "I'd rather receive…", opts: ["A phone call", "A long text"] },
        { q: "Silence in a conversation feels…", opts: ["Comfortable", "Awkward"] }
      ] },
      "zh-tw": { qs: [
        { q: "對某人有點不爽的時候，我會…", opts: ["馬上講出來", "先算了，之後再說"] },
        { q: "我的訊息通常會…", opts: ["幾分鐘內就有回覆", "等對方想起來才回"] },
        { q: "吵架的時候，我寧願…", opts: ["馬上講清楚", "先冷靜一下，晚點再說"] },
        { q: "給別人回饋，我比較…", opts: ["直接又坦白", "小心又溫和"] },
        { q: "語音訊息對我來說是…", opts: ["很棒的溝通方式", "我一直很怕收到的東西"] },
        { q: "聽到難聽的實話，我寧願對方…", opts: ["直接講，不要鋪墊", "溫和一點，先給我一點心理準備"] },
        { q: "發現自己錯了，我會…", opts: ["馬上承認", "需要一點時間才承認"] },
        { q: "傳訊息的時候，我的預設語氣是…", opts: ["一堆表情符號跟驚嘆號", "簡短又平淡"] },
        { q: "我寧願收到…", opts: ["一通電話", "一大段訊息"] },
        { q: "對話中的沉默讓我感覺…", opts: ["很自在", "很尷尬"] }
      ] },
      "zh-hk": { qs: [
        { q: "對人有啲唔爽嗰陣，我會…", opts: ["即刻講出嚟", "唔講住，遲啲先講"] },
        { q: "我啲message通常會…", opts: ["幾分鐘之內就有得覆", "等對方諗返起先覆"] },
        { q: "嗌交嗰陣，我寧願…", opts: ["即刻講清楚", "先冷靜一陣，遲啲先講"] },
        { q: "畀人意見，我比較…", opts: ["直接又坦白", "小心又溫柔"] },
        { q: "語音訊息對我嚟講係…", opts: ["幾正嘅溝通方法", "我一直好驚收到嘅嘢"] },
        { q: "聽到難聽嘅真話，我寧願對方…", opts: ["直接講，唔使鋪排", "溫柔啲，先俾我少少心理準備"] },
        { q: "發現自己做錯，我會…", opts: ["即刻認", "要諗一陣先認"] },
        { q: "send message嗰陣，我嘅預設語氣係…", opts: ["成堆emoji同感嘆號", "簡短又平淡"] },
        { q: "我寧願收到…", opts: ["一個電話", "一大段message"] },
        { q: "傾偈中間嘅沉默令我覺得…", opts: ["幾自在", "幾尷尬"] }
      ] },
      "zh-cn": { qs: [
        { q: "对某人有点不爽的时候，我会…", opts: ["马上说出来", "先算了，之后再说"] },
        { q: "我的消息通常会…", opts: ["几分钟内就有回复", "等对方想起来才回"] },
        { q: "吵架的时候，我更想…", opts: ["马上说清楚", "先冷静一下，晚点再说"] },
        { q: "给别人反馈，我比较…", opts: ["直接又坦白", "小心又温和"] },
        { q: "语音消息对我来说是…", opts: ["很棒的沟通方式", "我一直很怕收到的东西"] },
        { q: "听到难听的真话，我更想对方…", opts: ["直接说，不要铺垫", "温和一点，先给我点心理准备"] },
        { q: "发现自己错了，我会…", opts: ["马上承认", "需要一点时间才承认"] },
        { q: "发消息的时候，我的默认语气是…", opts: ["一堆表情包和感叹号", "简短又平淡"] },
        { q: "我更想收到…", opts: ["一通电话", "一大段消息"] },
        { q: "聊天中的沉默让我感觉…", opts: ["很自在", "很尴尬"] }
      ] }
    },

    { // 7 — stress & emotions
      en: { qs: [
        { q: "When I'm stressed, my first move is…", opts: ["Talk to someone about it", "Deal with it alone first"] },
        { q: "Under pressure, I work…", opts: ["Better, sharper", "Worse, I freeze up"] },
        { q: "My stress shows up as…", opts: ["Restlessness, can't sit still", "Quiet, I go still"] },
        { q: "I cry…", opts: ["Pretty easily", "Rarely, even when I want to"] },
        { q: "Bad news, I'd rather hear…", opts: ["Right away, no matter what", "When the time feels right"] },
        { q: "My go-to stress relief is…", opts: ["Moving my body", "Doing nothing at all"] },
        { q: "I hold onto a bad mood…", opts: ["For a while", "It passes fast"] },
        { q: "When something goes wrong, I…", opts: ["Plan my next move immediately", "Sit with it before doing anything"] },
        { q: "My worry mostly lives…", opts: ["In my head, replaying things", "In my body, restless energy"] },
        { q: "I'd rather vent to…", opts: ["A person", "Nobody, I process it alone"] }
      ] },
      "zh-tw": { qs: [
        { q: "壓力大的時候，我第一件事會…", opts: ["找人聊聊", "先自己一個人處理"] },
        { q: "壓力之下，我表現會…", opts: ["更好，更專注", "更差，整個人卡住"] },
        { q: "我的壓力會表現在…", opts: ["坐立不安，靜不下來", "變得很安靜，整個人定住"] },
        { q: "我哭的頻率是…", opts: ["滿容易哭的", "很少哭，就算想哭也哭不出來"] },
        { q: "聽到壞消息，我寧願…", opts: ["不管怎樣都馬上知道", "等時機對了再說"] },
        { q: "我紓壓的方法是…", opts: ["讓身體動起來", "什麼都不做"] },
        { q: "壞心情，我通常會…", opts: ["放在心上一段時間", "很快就過去了"] },
        { q: "事情出錯的時候，我會…", opts: ["馬上計畫下一步", "先靜下來感受一下再說"] },
        { q: "我的焦慮主要會出現在…", opts: ["腦袋裡，一直重播", "身體裡，坐立不安"] },
        { q: "有心事，我寧願…", opts: ["找一個人講", "誰都不找，自己消化"] }
      ] },
      "zh-hk": { qs: [
        { q: "壓力大嗰陣，我第一件事會…", opts: ["搵人傾吓", "自己一個人先搞掂"] },
        { q: "壓力之下，我表現會…", opts: ["更好，更專注", "更差，成個人畀佢楞咗"] },
        { q: "我嘅壓力會表現喺…", opts: ["坐立不安，靜唔落嚟", "變得好靜，成個人定咗"] },
        { q: "我喊嘅頻率係…", opts: ["幾易喊", "好少喊，就算想喊都喊唔出"] },
        { q: "聽到壞消息，我寧願…", opts: ["無論點都即刻知道", "等啱嘅時機先講"] },
        { q: "我減壓嘅方法係…", opts: ["郁下個身", "乜都唔做"] },
        { q: "唔開心嘅感覺，我通常會…", opts: ["放喺心度一陣", "好快就過咗"] },
        { q: "事情出錯嗰陣，我會…", opts: ["即刻諗下一步", "先定一定先做嘢"] },
        { q: "我嘅擔心主要出現喺…", opts: ["個腦度，不斷重播", "個身度，坐立不安"] },
        { q: "有嘢唔開心，我寧願…", opts: ["搵人傾", "邊個都唔搵，自己消化"] }
      ] },
      "zh-cn": { qs: [
        { q: "压力大的时候，我第一反应是…", opts: ["找人聊聊", "先自己一个人处理"] },
        { q: "压力之下，我表现会…", opts: ["更好，更专注", "更差，整个人卡住"] },
        { q: "我的压力会表现在…", opts: ["坐立不安，静不下来", "变得很安静，整个人定住"] },
        { q: "我哭的频率是…", opts: ["挺容易哭的", "很少哭，就算想哭也哭不出来"] },
        { q: "听到坏消息，我更想…", opts: ["不管怎样都马上知道", "等时机对了再说"] },
        { q: "我的解压方式是…", opts: ["让身体动起来", "什么都不做"] },
        { q: "坏心情，我通常会…", opts: ["放在心上一阵子", "很快就过去了"] },
        { q: "事情出错的时候，我会…", opts: ["马上计划下一步", "先静下来感受一下再说"] },
        { q: "我的焦虑主要出现在…", opts: ["脑子里，一直重播", "身体里，坐立不安"] },
        { q: "有心事，我更想…", opts: ["找个人说说", "谁都不找，自己消化"] }
      ] }
    },

    { // 8 — outlook & small habits
      en: { qs: [
        { q: "I'm more of a…", opts: ["Morning person", "Night person"] },
        { q: "Given a choice, I plan…", opts: ["Everything in advance", "As little as possible"] },
        { q: "My phone battery right now is probably…", opts: ["Above 50%", "Under 20%"] },
        { q: "I'd rather…", opts: ["Know exactly what's coming", "Be surprised"] },
        { q: "My default answer to a new idea is…", opts: ["Yes, let's try it", "Let me think about it"] },
        { q: "Change, to me, feels…", opts: ["Exciting", "Unsettling"] },
        { q: "I'd rather be…", opts: ["Really good at one thing", "Decent at a lot of things"] },
        { q: "My habit with deadlines is…", opts: ["Early, always", "Right at the wire"] },
        { q: "I trust…", opts: ["My gut", "My research"] },
        { q: "Looking back, I'd rather have…", opts: ["Fewer regrets, more caution", "More stories, more risks"] }
      ] },
      "zh-tw": { qs: [
        { q: "我比較算是…", opts: ["早晨型的人", "夜貓子"] },
        { q: "可以選的話，我會…", opts: ["什麼都提前規劃好", "盡量不規劃"] },
        { q: "我現在的手機電量大概是…", opts: ["50%以上", "20%以下"] },
        { q: "我寧願…", opts: ["事先知道會發生什麼", "被驚喜到"] },
        { q: "面對新點子，我的預設反應是…", opts: ["好啊，來試試看", "讓我想一下"] },
        { q: "改變對我來說感覺…", opts: ["很興奮", "很不安"] },
        { q: "我寧願…", opts: ["一項技能非常厲害", "很多技能都還可以"] },
        { q: "我對截止日期的習慣是…", opts: ["永遠提早交", "卡在最後一刻"] },
        { q: "我比較相信…", opts: ["自己的直覺", "自己做的功課"] },
        { q: "回頭看，我寧願自己…", opts: ["少一點後悔，多一點謹慎", "多一點故事，多一點冒險"] }
      ] },
      "zh-hk": { qs: [
        { q: "我比較係…", opts: ["早鳥型嘅人", "夜貓子"] },
        { q: "可以揀嘅話，我會…", opts: ["乜都提前計劃好", "盡量唔計劃"] },
        { q: "我而家部電話電量大概係…", opts: ["50%以上", "20%以下"] },
        { q: "我寧願…", opts: ["事先知道會發生咩事", "畀嘢嚇一嚇"] },
        { q: "面對新橋，我嘅預設反應係…", opts: ["好啊，試吓先", "畀我諗吓"] },
        { q: "改變對我嚟講感覺…", opts: ["幾興奮", "幾唔安"] },
        { q: "我寧願…", opts: ["一樣嘢勁到爆", "好多嘢都okay"] },
        { q: "我對deadline嘅習慣係…", opts: ["永遠早交", "卡到最後一刻"] },
        { q: "我比較信…", opts: ["自己直覺", "自己做嘅功課"] },
        { q: "返轉頭睇，我寧願自己…", opts: ["少啲後悔，多啲謹慎", "多啲故仔，多啲冒險"] }
      ] },
      "zh-cn": { qs: [
        { q: "我比较算是…", opts: ["晨型人", "夜猫子"] },
        { q: "可以选的话，我会…", opts: ["什么都提前计划好", "尽量不计划"] },
        { q: "我现在手机电量大概是…", opts: ["50%以上", "20%以下"] },
        { q: "我更想…", opts: ["提前知道会发生什么", "被惊喜到"] },
        { q: "面对新想法，我的默认反应是…", opts: ["好啊，试试看", "让我想想"] },
        { q: "改变对我来说感觉…", opts: ["很兴奋", "很不安"] },
        { q: "我更想…", opts: ["一项技能非常厉害", "很多技能都还不错"] },
        { q: "我对截止日期的习惯是…", opts: ["永远提前交", "卡在最后一刻"] },
        { q: "我比较相信…", opts: ["自己的直觉", "自己做的功课"] },
        { q: "回头看，我更想自己…", opts: ["少一点后悔，多一点谨慎", "多一点故事，多一点冒险"] }
      ] }
    }

  ];
})();
