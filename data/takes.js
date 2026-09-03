/* Quirky dataset — Takes daily tier-list boards.
   Every day the player ranks 8 items into S / A / B / C / 💀 with NO correct
   answer — the game is the argument, not the score.

   APPEND-ONLY, LIKE CONNECTIONS.JS: item order within one locale's board
   (indices 0-7) is CANONICAL. That index is the identity encoded straight
   into challenge links (apps/takes/link.js: one character per index, 0-7,
   each holding the tier 0-4 that item landed in). NEVER reorder, insert, or
   delete an item inside a board that has already shipped — that silently
   corrupts every challenge link anyone already made from it. Only ever
   APPEND new boards to the end of this array. Fixing a typo in a label is
   fine; changing the number or order of items is not.

   Each board is fully TRANSCREATED per locale, exactly like connections.js:
   en / zh-hk / zh-cn are three INDEPENDENT boards sharing a loose theme, not
   translations of each other. zh-hk ranks genuinely Hong Kong things
   (茶餐廳 orders, MTR gripes, 打工人 daily annoyances, 街市 life). zh-cn ranks
   genuinely mainland things (奶茶 toppings, 外卖 habits, 打工人文化， 食堂菜，
   短视频/网购 culture). These are OPINIONS ONLY — zero factual claims, nothing
   that could be true or false. Every board packs at least two items built to
   split a group chat down the middle.

   Every locale entry needs exactly 8 items, each an { e, l } pair — an emoji
   and a short label. Labels must be unique within one locale's board.
   Selection: Quirky.daily.pickDaily(Quirky.data.takes, "takes"[, date]).
   Display order of the 8 chips is separately shuffled per real calendar day
   with Quirky.daily.seededShuffle + salt "tk:" + todayKey — file order here
   never leaks through the UI. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.takes = [

    { // 1
      en: { prompt: "Rank these breakfasts", items: [
        { e: "🥞", l: "Pancakes" }, { e: "🥣", l: "Cereal" }, { e: "🍜", l: "Instant noodles" },
        { e: "🥐", l: "Croissant" }, { e: "🍳", l: "Full fry-up" }, { e: "🧋", l: "Just a bubble tea" },
        { e: "🍞", l: "Plain toast" }, { e: "⏰", l: "Skip it, sleep more" }
      ] },
      "zh-hk": { prompt: "排一排：茶餐廳早餐", items: [
        { e: "🍍", l: "菠蘿油" }, { e: "🍳", l: "常餐(奄列+腸仔)" }, { e: "🥪", l: "餐蛋治" },
        { e: "🍜", l: "出前一丁公仔麵" }, { e: "🧋", l: "凍奶茶當早餐" }, { e: "🥣", l: "麥皮" },
        { e: "🍞", l: "西多士" }, { e: "⏰", l: "唔食早餐訓多陣" }
      ] },
      "zh-cn": { prompt: "给早餐排个高低", items: [
        { e: "🥯", l: "豆浆油条" }, { e: "🥟", l: "煎饼果子" }, { e: "🍜", l: "泡面对付一顿" },
        { e: "🥐", l: "面包店牛角包" }, { e: "🧋", l: "奶茶当早饭" }, { e: "🥣", l: "白粥配咸菜" },
        { e: "🍞", l: "白吐司" }, { e: "⏰", l: "不吃了多睡会" }
      ] },
      "zh-tw": { prompt: "排一排：台式早餐店", items: [
        { e: "🥚", l: "蛋餅" }, { e: "🍔", l: "早餐店漢堡" }, { e: "🥟", l: "蘿蔔糕" },
        { e: "🍙", l: "紫米飯糰" }, { e: "🧋", l: "大冰奶" }, { e: "🥛", l: "米漿" },
        { e: "🍞", l: "厚片吐司" }, { e: "⏰", l: "不吃多睡一下" }
      ] }
    },

    { // 2
      en: { prompt: "Rank these dating red flags", items: [
        { e: "📵", l: "Says \"I don't read\"" }, { e: "🌙", l: "Only texts after 11pm" },
        { e: "🧾", l: "Splits the bill to the cent" }, { e: "👀", l: "Ex still on close friends" },
        { e: "🎧", l: "Zero Spotify playlists ever" }, { e: "🍽️", l: "Rude to waitstaff" },
        { e: "🙃", l: "Says \"no offense but\" a lot" }, { e: "💬", l: "Already named the group chat after you" }
      ] },
      "zh-hk": { prompt: "排一排：拍拖警號", items: [
        { e: "📱", l: "成日已讀不回" }, { e: "💰", l: "AA到分毫" },
        { e: "🀄", l: "打麻雀打通宵唔覆你" }, { e: "🚬", l: "食完飯先講自己食煙" },
        { e: "🏠", l: "仲同前度用緊group" }, { e: "🍜", l: "食嘢唔理你" },
        { e: "🎮", l: "打機打到唔理你" }, { e: "🏦", l: "未見過就問你借錢" }
      ] },
      "zh-cn": { prompt: "给恋爱警号排个雷区等级", items: [
        { e: "📱", l: "已读不回是常态" }, { e: "💰", l: "AA到一分一毛" },
        { e: "🎮", l: "打游戏比理你重要" }, { e: "📵", l: "朋友圈从来不发你" },
        { e: "🍜", l: "吃饭全程不理你" }, { e: "🏦", l: "认识没多久就借钱" },
        { e: "👀", l: "前任还置顶聊天" }, { e: "🚬", l: "见面才说自己抽烟" }
      ] },
      "zh-tw": { prompt: "排一排：交往地雷", items: [
        { e: "📱", l: "已讀不回是日常" }, { e: "💰", l: "吃飯 AA 算到個位數" },
        { e: "🎮", l: "打電動比理你重要" }, { e: "📵", l: "從不在限動放你" },
        { e: "🍽️", l: "對店員很沒禮貌" }, { e: "🏦", l: "認識沒多久就開口借錢" },
        { e: "👀", l: "前任還在摯友名單" }, { e: "🚬", l: "見面才說自己會抽菸" }
      ] }
    },

    { // 3
      en: { prompt: "Rank these petty inconveniences", items: [
        { e: "📶", l: "Wifi buffering mid-video" }, { e: "🍽️", l: "Someone chews loudly" },
        { e: "🔋", l: "Phone at 1%, no charger" }, { e: "🛗", l: "Elevator stops every floor" },
        { e: "👻", l: "Left on read for days" }, { e: "🧦", l: "Sock bunched inside the shoe" },
        { e: "📱", l: "Autocorrect ruins a text" }, { e: "🚶", l: "Slow walker on the escalator" }
      ] },
      "zh-hk": { prompt: "排一排：香港生活小事", items: [
        { e: "🚇", l: "MTR死人咁迫" }, { e: "📶", l: "隧道冇訊號" },
        { e: "🚶", l: "扶手電梯企左邊嗰啲人" }, { e: "🎫", l: "八達通淨係差$0.1" },
        { e: "🌂", l: "落雨冇位放遮" }, { e: "🏢", l: "電梯門口企正中間" },
        { e: "📱", l: "得返1%電冇尿轉" }, { e: "🍽️", l: "隔籬枱食嘢好大聲" }
      ] },
      "zh-cn": { prompt: "给挤地铁的糟心事排个雷", items: [
        { e: "🚇", l: "早高峰被挤成相片" }, { e: "🧍", l: "一路站到腿软" },
        { e: "💤", l: "旁边人靠着你睡着了" }, { e: "🎒", l: "双肩包怼你脸上" },
        { e: "🪑", l: "让不让座的尴尬" }, { e: "🥶", l: "车厢空调冻死人" },
        { e: "📶", l: "地下没信号刷不了视频" }, { e: "🚪", l: "门口堵着不往里走的人" }
      ] },
      "zh-tw": { prompt: "排一排：台灣生活小事", items: [
        { e: "🚇", l: "捷運上被背包撞" }, { e: "📶", l: "隧道裡沒訊號" },
        { e: "🚶", l: "手扶梯不靠右站" }, { e: "🎫", l: "悠遊卡餘額差幾塊" },
        { e: "🌂", l: "下雨傘沒地方放" }, { e: "🔋", l: "手機剩 1% 又沒行動電源" },
        { e: "🍜", l: "隔壁桌吃飯很大聲" }, { e: "📱", l: "自動選字選錯字" }
      ] }
    },

    { // 4
      en: { prompt: "Rank this seating on public transport", items: [
        { e: "😴", l: "Window seat, sleeping stranger" }, { e: "🧓", l: "Priority-seat guilt trip" },
        { e: "🦵", l: "Manspreader beside you" }, { e: "🎒", l: "Aisle seat, bag on the other" },
        { e: "🪑", l: "Middle seat, no armrests" }, { e: "🛍️", l: "Standing, holding everyone's shopping" },
        { e: "🥵", l: "Seat still warm from last person" }, { e: "🤢", l: "Facing backwards, motion sick" }
      ] },
      "zh-hk": { prompt: "排一排：搭MTR/巴士遇到嘅座位", items: [
        { e: "🚇", l: "優先座前面企住冇人讓" }, { e: "🧍", l: "巴士企位捱人" },
        { e: "💤", l: "隔籬瞓着仲靠埋嚟" }, { e: "🎒", l: "有人書包放個位" },
        { e: "🪑", l: "兩人位得返半個屁股位" }, { e: "🥶", l: "冷氣車廂凍到震" },
        { e: "🚪", l: "迫到落唔到車" }, { e: "📱", l: "隔籬望住你電話熒幕" }
      ] },
      "zh-cn": { prompt: "给公交/地铁遇到的座位排个高低", items: [
        { e: "🧓", l: "老弱病残座让不让的尴尬" }, { e: "🧍", l: "一路站到没座位" },
        { e: "💤", l: "旁边人靠着你睡着了" }, { e: "🎒", l: "双肩包挡住半张脸" },
        { e: "🪑", l: "夹缝座位没扶手" }, { e: "🥶", l: "空调开到冻手冻脚" },
        { e: "🚪", l: "门口堵得下不了车" }, { e: "📱", l: "旁边人偷看你手机屏幕" }
      ] },
      "zh-tw": { prompt: "排一排：捷運公車遇到的座位", items: [
        { e: "🧓", l: "博愛座旁邊站著不敢坐" }, { e: "🧍", l: "一路站到腳軟" },
        { e: "💤", l: "旁邊的人睡到靠過來" }, { e: "🎒", l: "有人用背包佔位" },
        { e: "🪑", l: "兩人座只剩半個位" }, { e: "🥶", l: "車廂冷氣冷到發抖" },
        { e: "🚪", l: "被擠到下不了車" }, { e: "📱", l: "旁邊一直看你手機螢幕" }
      ] }
    },

    { // 5
      en: { prompt: "Rank these phone apps everyone has", items: [
        { e: "💬", l: "Group chat that never dies" }, { e: "🤷", l: "The app you forgot why you downloaded" },
        { e: "🏦", l: "Banking app you check too often" }, { e: "💔", l: "Dating app, deleted then redownloaded" },
        { e: "📝", l: "Notes app full of nonsense" }, { e: "🧮", l: "Calculator, only for splitting the bill" },
        { e: "🌦️", l: "Weather app you don't trust" }, { e: "🌀", l: "Doomscroll app at 2am" }
      ] },
      "zh-hk": { prompt: "排一排：香港人手機必備App", items: [
        { e: "💬", l: "屋企人group" }, { e: "🚇", l: "港鐵app" },
        { e: "🍔", l: "Foodpanda/Deliveroo" }, { e: "💳", l: "八達通app" },
        { e: "📈", l: "銀行app睇餘額" }, { e: "🎮", l: "刪咗又裝翻嗰隻game" },
        { e: "🌦️", l: "天文台app睇會唔會落波" }, { e: "🛍️", l: "淘寶/HKTVmall" }
      ] },
      "zh-cn": { prompt: "给手机必装App排个高低", items: [
        { e: "💬", l: "家庭群聊" }, { e: "🍔", l: "外卖App" },
        { e: "🛍️", l: "淘宝/拼多多" }, { e: "💳", l: "支付宝/微信支付" },
        { e: "📈", l: "银行App看余额" }, { e: "🎮", l: "卸载又重装的游戏" },
        { e: "🌦️", l: "天气App不太信" }, { e: "📱", l: "刷到停不下来的短视频App" }
      ] },
      "zh-tw": { prompt: "排一排：台灣人手機必備 App", items: [
        { e: "💬", l: "家族 LINE 群" }, { e: "🍔", l: "外送 App" },
        { e: "🛍️", l: "蝦皮購物" }, { e: "💳", l: "行動支付 App" },
        { e: "📈", l: "銀行 App 看餘額" }, { e: "🎮", l: "刪了又載回來的手遊" },
        { e: "🌦️", l: "不太準的氣象 App" }, { e: "📱", l: "滑不停的短影音 App" }
      ] }
    },

    { // 6
      en: { prompt: "Rank these ways to ruin a group chat", items: [
        { e: "📩", l: "15 messages instead of 1" }, { e: "👻", l: "Leaves you on read for a week" },
        { e: "🖼️", l: "Reply-alls a meme from 2019" }, { e: "👍", l: "Only ever reacts with 👍" },
        { e: "🎙️", l: "4-minute voice notes" }, { e: "📸", l: "Screenshots, zero context" },
        { e: "💭", l: "Types \"...\" and never finishes" }, { e: "🗳️", l: "Goes political at 1am" }
      ] },
      "zh-hk": { prompt: "排一排：Group Chat攪笑地雷", items: [
        { e: "📩", l: "一次過send十幾個voice" }, { e: "👍", l: "淨係識回應" },
        { e: "🖼️", l: "send返2019年個meme" }, { e: "💬", l: "突然講政治" },
        { e: "👻", l: "已讀唔回成個星期" }, { e: "🎉", l: "生日祝賀成70個人send貼圖" },
        { e: "📸", l: "send截圖冇上文下理" }, { e: "🔕", l: "靜咗成個月突然彈返出嚟" }
      ] },
      "zh-cn": { prompt: "给群聊炸弹行为排个雷", items: [
        { e: "📩", l: "一口气发十几条语音" }, { e: "👍", l: "永远只回复一个赞" },
        { e: "🖼️", l: "发个三年前的表情包" }, { e: "💬", l: "突然聊起时政" },
        { e: "👻", l: "已读不回一整周" }, { e: "🎉", l: "生日祝福清一色一样的表情" },
        { e: "📸", l: "甩截图不说前因后果" }, { e: "🔕", l: "潜水一个月突然冒泡" }
      ] },
      "zh-tw": { prompt: "排一排：LINE 群組地雷", items: [
        { e: "📩", l: "一次傳十幾則語音" }, { e: "👍", l: "永遠只回一個貼圖" },
        { e: "🖼️", l: "傳三年前的迷因" }, { e: "💬", l: "突然聊起政治" },
        { e: "👻", l: "已讀不回一整週" }, { e: "🎉", l: "生日祝福清一色一樣的貼圖" },
        { e: "📸", l: "丟截圖不說前因後果" }, { e: "🔕", l: "潛水一個月突然冒泡" }
      ] }
    },

    { // 7
      en: { prompt: "Rank these pizza toppings", items: [
        { e: "🍍", l: "Pineapple" }, { e: "🧀", l: "Extra cheese" }, { e: "🍕", l: "Pepperoni" },
        { e: "🐟", l: "Anchovies" }, { e: "🧈", l: "Just plain cheese" }, { e: "🍄", l: "Everything (kitchen sink)" },
        { e: "🥫", l: "Ranch drizzle" }, { e: "🍗", l: "BBQ chicken" }
      ] },
      "zh-hk": { prompt: "排一排：茶記落單術語", items: [
        { e: "🍵", l: "飛沙走奶" }, { e: "☕", l: "鴛鴦" }, { e: "🍞", l: "走青" },
        { e: "🥤", l: "檸樂走冰" }, { e: "🍚", l: "常餐走蛋" }, { e: "🍜", l: "淨麵少少辣" },
        { e: "🥣", l: "例湯任揀" }, { e: "🧊", l: "加冰另上" }
      ] },
      "zh-cn": { prompt: "给奶茶小料排个高低", items: [
        { e: "🧋", l: "珍珠(基本款)" }, { e: "🍮", l: "布丁" }, { e: "🥥", l: "椰果" },
        { e: "🍡", l: "芋圆" }, { e: "🧊", l: "少冰去冰的纠结" }, { e: "🍫", l: "巧克力脆脆" },
        { e: "🍑", l: "水果茶底" }, { e: "🌾", l: "烧仙草" }
      ] },
      "zh-tw": { prompt: "排一排：手搖飲配料", items: [
        { e: "🧋", l: "珍珠(基本款)" }, { e: "🍮", l: "布丁" }, { e: "🥥", l: "椰果" },
        { e: "🍡", l: "芋圓" }, { e: "🌾", l: "仙草" }, { e: "🫘", l: "紅豆" },
        { e: "🧊", l: "微冰微糖的糾結" }, { e: "🥛", l: "換鮮奶要加價" }
      ] }
    },

    { // 8
      en: { prompt: "Rank these coffee orders", items: [
        { e: "☕", l: "Black, no sugar" }, { e: "🥛", l: "Oat milk latte" }, { e: "⚡", l: "Triple-shot espresso" },
        { e: "🎃", l: "Pumpkin spice everything" }, { e: "🫙", l: "Instant coffee at your desk" },
        { e: "🧊", l: "Iced coffee in winter" }, { e: "😴", l: "Decaf (why bother)" }, { e: "🧑‍🎤", l: "Cold brew snob" }
      ] },
      "zh-hk": { prompt: "排一排：DSE溫書法", items: [
        { e: "📚", l: "開夜車溫到天光" }, { e: "☕", l: "狂灌紅牛/咖啡" }, { e: "📝", l: "抄晒past paper答案" },
        { e: "🙏", l: "去廟拜文昌" }, { e: "📱", l: "讀到一半玩電話" }, { e: "👥", l: "谷友一齊溫" },
        { e: "🎧", l: "聽ASMR溫書" }, { e: "😴", l: "讀完即刻瞓着" }
      ] },
      "zh-cn": { prompt: "给点外卖的行为排个雷", items: [
        { e: "🍜", l: "每天纠结点什么" }, { e: "💬", l: "备注写一长串要求" }, { e: "⭐", l: "差评前先私聊商家" },
        { e: "🚴", l: "骑手超时就想投诉" }, { e: "🥡", l: "打包费比菜还贵" }, { e: "🍔", l: "深夜emo点炸鸡" },
        { e: "💰", l: "凑单凑出一堆用不上的" }, { e: "📦", l: "收到货发现漏了一样" }
      ] },
      "zh-tw": { prompt: "排一排：超商必買", items: [
        { e: "☕", l: "CITY CAFE 拿鐵" }, { e: "🍙", l: "御飯糰" }, { e: "🍢", l: "關東煮" },
        { e: "🥚", l: "茶葉蛋" }, { e: "🍜", l: "泡麵借熱水" }, { e: "🍨", l: "霜淇淋" },
        { e: "🥤", l: "思樂冰" }, { e: "🍱", l: "微波便當" }
      ] }
    },

    { // 9
      en: { prompt: "Rank these first date spots", items: [
        { e: "☕", l: "Coffee shop, 30-min escape hatch" }, { e: "🍽️", l: "Fancy dinner, too much pressure" },
        { e: "⛳", l: "Mini golf, competitive energy" }, { e: "🎬", l: "Their place, \"movie night\"" },
        { e: "🍸", l: "Bar, liquid courage" }, { e: "🌳", l: "Walk in the park, no exit" },
        { e: "🖼️", l: "Museum, pretend you're cultured" }, { e: "🎤", l: "Karaoke, instant chemistry test" }
      ] },
      "zh-hk": { prompt: "排一排：返工死症", items: [
        { e: "⏰", l: "OT冇補水" }, { e: "📧", l: "收工先send email問嘢" }, { e: "🚇", l: "迫頭班車返工" },
        { e: "👔", l: "老細成日話快啲手" }, { e: "💼", l: "開會開到食唔到晏" }, { e: "📱", l: "老細夜晚send嘢" },
        { e: "🍱", l: "冇位坐食lunch" }, { e: "💰", l: "出糧先知扣咗好多稅" }
      ] },
      "zh-cn": { prompt: "给食堂窗口排个高低", items: [
        { e: "🍚", l: "红烧肉窗口" }, { e: "🥬", l: "素菜窗口没人排队" }, { e: "🍜", l: "拉面窗口" },
        { e: "🍗", l: "大鸡腿窗口" }, { e: "🥘", l: "麻辣香锅" }, { e: "🍲", l: "例汤猜不出味道" },
        { e: "🍛", l: "盖浇饭" }, { e: "🥟", l: "饺子窗口" }
      ] },
      "zh-tw": { prompt: "排一排：第一次約會地點", items: [
        { e: "☕", l: "咖啡廳隨時能落跑" }, { e: "🍽️", l: "高級餐廳壓力超大" },
        { e: "🎮", l: "夾娃娃機店拚輸贏" }, { e: "🎬", l: "說要去他家看電影" },
        { e: "🍶", l: "居酒屋靠酒壯膽" }, { e: "🌳", l: "河濱公園散步沒退路" },
        { e: "🖼️", l: "美術館假裝有氣質" }, { e: "🎤", l: "KTV馬上測默契" }
      ] }
    },

    { // 10
      en: { prompt: "Rank these birthday gifts to receive", items: [
        { e: "💵", l: "Cash in a card" }, { e: "🎨", l: "Handmade something" }, { e: "🎟️", l: "Gift card you'll forget" },
        { e: "🎫", l: "Experience or tickets" }, { e: "🎁", l: "Something off your wishlist" },
        { e: "🪴", l: "A plant" }, { e: "🧦", l: "Socks (again)" }, { e: "📵", l: "Nothing, just a text" }
      ] },
      "zh-hk": { prompt: "排一排：生日禮物驚喜定驚嚇", items: [
        { e: "💰", l: "利是封現金" }, { e: "🎂", l: "生日蛋糕" }, { e: "🧧", l: "淘寶抽獎嚟嘅嘢" },
        { e: "🎟️", l: "戲飛/演唱會飛" }, { e: "🪴", l: "一盆植物" }, { e: "🧦", l: "又係襪" },
        { e: "📱", l: "得個WhatsApp祝福" }, { e: "🎁", l: "心水禮物" }
      ] },
      "zh-cn": { prompt: "给生日礼物排个惊喜等级", items: [
        { e: "💰", l: "发红包最实在" }, { e: "🎂", l: "生日蛋糕" }, { e: "🎁", l: "心愿单上的东西" },
        { e: "🧧", l: "拼多多抽奖来的" }, { e: "🎫", l: "演唱会/电影票" }, { e: "🪴", l: "送一盆多肉" },
        { e: "🧦", l: "又是袜子" }, { e: "📱", l: "只发个朋友圈祝福" }
      ] },
      "zh-tw": { prompt: "排一排：收到的生日禮物", items: [
        { e: "💰", l: "紅包最實在" }, { e: "🎂", l: "生日蛋糕" }, { e: "🎁", l: "願望清單上的東西" },
        { e: "🧧", l: "蝦皮抽獎來的" }, { e: "🎫", l: "演唱會電影票" }, { e: "🪴", l: "送一盆多肉" },
        { e: "🧦", l: "又是襪子" }, { e: "📱", l: "只傳一句 LINE 祝福" }
      ] }
    },

    { // 11
      en: { prompt: "Rank these household chores", items: [
        { e: "🍽️", l: "Doing the dishes" }, { e: "🧹", l: "Vacuuming" }, { e: "🗑️", l: "Taking out the trash" },
        { e: "👕", l: "Folding laundry" }, { e: "🚽", l: "Cleaning the bathroom" }, { e: "🛒", l: "Grocery shopping" },
        { e: "🪶", l: "Dusting" }, { e: "🛏️", l: "Making the bed" }
      ] },
      "zh-hk": { prompt: "排一排：屋企家務", items: [
        { e: "🍽️", l: "洗碗" }, { e: "🧹", l: "掃地拖地" }, { e: "🗑️", l: "倒垃圾" },
        { e: "👕", l: "摺衫" }, { e: "🚽", l: "洗廁所" }, { e: "🛒", l: "去街市買餸" },
        { e: "🪟", l: "抹窗" }, { e: "🛏️", l: "摺被鋪床" }
      ] },
      "zh-cn": { prompt: "给家务活排个高低", items: [
        { e: "🍽️", l: "洗碗" }, { e: "🧹", l: "扫地拖地" }, { e: "🗑️", l: "倒垃圾" },
        { e: "👕", l: "叠衣服" }, { e: "🚽", l: "刷马桶" }, { e: "🛒", l: "买菜" },
        { e: "🪟", l: "擦窗户" }, { e: "🛏️", l: "铺床叠被" }
      ] },
      "zh-tw": { prompt: "排一排：家事", items: [
        { e: "🍽️", l: "洗碗" }, { e: "🧹", l: "掃地拖地" }, { e: "🗑️", l: "追垃圾車倒垃圾" },
        { e: "👕", l: "摺衣服" }, { e: "🚽", l: "刷馬桶" }, { e: "🛒", l: "去菜市場採買" },
        { e: "🪟", l: "擦窗戶" }, { e: "🛏️", l: "鋪床疊被" }
      ] }
    },

    { // 12
      en: { prompt: "Rank these ways to spend a Friday night", items: [
        { e: "🕺", l: "Out clubbing until 3am" }, { e: "😴", l: "In bed by 9pm" },
        { e: "🎲", l: "Board games with friends" }, { e: "📱", l: "Doom-scrolling alone" },
        { e: "🍳", l: "Cooking an elaborate meal" }, { e: "📺", l: "Binge a whole series" },
        { e: "🚗", l: "Random road trip" }, { e: "💻", l: "Working late anyway" }
      ] },
      "zh-hk": { prompt: "排一排：週五夜點過", items: [
        { e: "🍻", l: "落蘭桂坊" }, { e: "🀄", l: "打通宵麻雀" }, { e: "🎤", l: "唱K" },
        { e: "🍲", l: "打邊爐" }, { e: "📺", l: "屋企煲劇" }, { e: "🛍️", l: "行街shopping" },
        { e: "💻", l: "加班" }, { e: "😴", l: "早瞓叫多幾日命" }
      ] },
      "zh-cn": { prompt: "给周五夜晚安排排个高低", items: [
        { e: "🍻", l: "出去撸串喝酒" }, { e: "🀄", l: "打麻将到半夜" }, { e: "🎤", l: "唱K" },
        { e: "🍲", l: "约火锅" }, { e: "📺", l: "在家追剧" }, { e: "🛍️", l: "逛商场" },
        { e: "💻", l: "还在加班" }, { e: "😴", l: "早点睡补觉" }
      ] },
      "zh-tw": { prompt: "排一排：週五晚上怎麼過", items: [
        { e: "🍻", l: "去信義區夜店" }, { e: "🀄", l: "打麻將打通宵" }, { e: "🎤", l: "去錢櫃唱KTV" },
        { e: "🍲", l: "揪一攤火鍋" }, { e: "📺", l: "在家追劇" }, { e: "🛍️", l: "逛夜市" },
        { e: "💻", l: "還在加班" }, { e: "😴", l: "早點睡補眠" }
      ] }
    },

    { // 13
      en: { prompt: "Rank these streaming show genres", items: [
        { e: "🔪", l: "True crime documentary" }, { e: "💍", l: "Reality dating show" },
        { e: "🎭", l: "Slow-burn prestige drama" }, { e: "📺", l: "Sitcom rerun comfort watch" },
        { e: "🏆", l: "Trashy reality competition" }, { e: "🌸", l: "Anime you can't explain to your parents" },
        { e: "👨‍🍳", l: "Cooking competition" }, { e: "🌍", l: "Nature documentary, calm narrator" }
      ] },
      "zh-hk": { prompt: "排一排：無綫劇集類型", items: [
        { e: "👪", l: "師奶家族倫理劇" }, { e: "🕵️", l: "警匪臥底劇" }, { e: "🍽️", l: "廚房飲食劇" },
        { e: "💼", l: "商戰劇" }, { e: "💍", l: "愛情肥皂劇" }, { e: "⚖️", l: "律政劇" },
        { e: "🏥", l: "醫療劇" }, { e: "👻", l: "靈異劇" }
      ] },
      "zh-cn": { prompt: "给追剧类型排个高低", items: [
        { e: "🔪", l: "悬疑犯罪剧" }, { e: "💍", l: "甜宠恋爱剧" }, { e: "🎭", l: "年代剧" },
        { e: "📺", l: "下饭情景喜剧" }, { e: "🏆", l: "选秀综艺" }, { e: "🌸", l: "二次元番剧" },
        { e: "👨‍🍳", l: "美食纪录片" }, { e: "🌍", l: "慢节奏自然纪录片" }
      ] },
      "zh-tw": { prompt: "排一排：追劇類型", items: [
        { e: "🔪", l: "真實犯罪紀錄片" }, { e: "💍", l: "戀愛實境節目" }, { e: "🎭", l: "本土八點檔" },
        { e: "📺", l: "下飯的情境喜劇" }, { e: "🏆", l: "選秀綜藝" }, { e: "🌸", l: "動漫番劇" },
        { e: "👨‍🍳", l: "美食料理節目" }, { e: "🌍", l: "步調很慢的自然紀錄片" }
      ] }
    },

    { // 14
      en: { prompt: "Rank these fast food chains", items: [
        { e: "🤡", l: "The clown one" }, { e: "👑", l: "The king one" }, { e: "🐔", l: "The chicken one" },
        { e: "🔔", l: "The bell one" }, { e: "🍔", l: "The drive-thru burger one" }, { e: "🥪", l: "The sub sandwich one" },
        { e: "🍟", l: "The fries-are-the-best one" }, { e: "🥗", l: "The \"healthier\" one" }
      ] },
      "zh-hk": { prompt: "排一排：快餐店", items: [
        { e: "🍔", l: "M記" }, { e: "🍗", l: "KFC" }, { e: "🍜", l: "大家樂" },
        { e: "🍱", l: "大快活" }, { e: "🍔", l: "美心MX" }, { e: "🍕", l: "Pizza Hut" },
        { e: "🥪", l: "Subway" }, { e: "🍟", l: "Café de Coral意粉" }
      ] },
      "zh-cn": { prompt: "给快餐店排个高低", items: [
        { e: "🍔", l: "M记" }, { e: "🍗", l: "K记" }, { e: "🍜", l: "沙县小吃" },
        { e: "🥡", l: "兰州拉面" }, { e: "🍔", l: "华莱士" }, { e: "🍕", l: "必胜客" },
        { e: "🥪", l: "塔斯汀" }, { e: "🍟", l: "蜜雪冰城当快餐吃" }
      ] },
      "zh-tw": { prompt: "排一排：速食店", items: [
        { e: "🍔", l: "麥當勞" }, { e: "🍗", l: "肯德基" }, { e: "🍔", l: "摩斯漢堡" },
        { e: "🐔", l: "頂呱呱" }, { e: "🍔", l: "漢堡王" }, { e: "🍕", l: "必勝客" },
        { e: "🥪", l: "Subway" }, { e: "🍔", l: "丹丹漢堡（南部限定）" }
      ] }
    },

    { // 15
      en: { prompt: "Rank these ice cream flavors", items: [
        { e: "🍦", l: "Vanilla (basic but classic)" }, { e: "🍫", l: "Chocolate" },
        { e: "🌿", l: "Mint choc chip (controversial)" }, { e: "🍪", l: "Cookie dough" },
        { e: "🍓", l: "Strawberry" }, { e: "🪨", l: "Rocky road" }, { e: "🥜", l: "Pistachio (fancy)" },
        { e: "🌈", l: "Rainbow sherbet" }
      ] },
      "zh-hk": { prompt: "排一排：雪糕味道", items: [
        { e: "🍦", l: "雲呢拿" }, { e: "🍫", l: "朱古力" }, { e: "🌿", l: "薄荷朱古力(有爭議)" },
        { e: "🥭", l: "芒果" }, { e: "🍓", l: "士多啤梨" }, { e: "🍵", l: "抹茶" },
        { e: "🥜", l: "花生" }, { e: "🌈", l: "什果彩虹" }
      ] },
      "zh-cn": { prompt: "给雪糕口味排个高低", items: [
        { e: "🍦", l: "香草(经典)" }, { e: "🍫", l: "巧克力" }, { e: "🌿", l: "薄荷巧克力(争议款)" },
        { e: "🍪", l: "曲奇饼干" }, { e: "🍓", l: "草莓" }, { e: "🥭", l: "芒果" },
        { e: "🍵", l: "抹茶" }, { e: "🌈", l: "彩虹味" }
      ] },
      "zh-tw": { prompt: "排一排：冰淇淋口味", items: [
        { e: "🍦", l: "香草（經典）" }, { e: "🍫", l: "巧克力" }, { e: "🌿", l: "薄荷巧克力（有爭議）" },
        { e: "🥭", l: "芒果" }, { e: "🍓", l: "草莓" }, { e: "🍵", l: "抹茶" },
        { e: "🥜", l: "花生" }, { e: "🌈", l: "情人果" }
      ] }
    },

    { // 16
      en: { prompt: "Rank these party games", items: [
        { e: "🎭", l: "Charades" }, { e: "😬", l: "Truth or dare" }, { e: "🍻", l: "Never have I ever" },
        { e: "🎲", l: "Board game that ends friendships" }, { e: "🎤", l: "Karaoke" }, { e: "🏓", l: "Beer pong" },
        { e: "🧠", l: "Trivia night" }, { e: "🪑", l: "Musical chairs (adults edition)" }
      ] },
      "zh-hk": { prompt: "排一排：飯局遊戲", items: [
        { e: "🎭", l: "動作估" }, { e: "🍻", l: "飲酒遊戲" }, { e: "🀄", l: "打麻雀" },
        { e: "🐺", l: "狼人殺" }, { e: "🎤", l: "卡拉OK" }, { e: "❓", l: "真心話大冒險" },
        { e: "🧠", l: "常識問答" }, { e: "🃏", l: "鋤大DEE" }
      ] },
      "zh-cn": { prompt: "给聚会小游戏排个高低", items: [
        { e: "🎭", l: "你演我猜" }, { e: "🍻", l: "喝酒游戏" }, { e: "🀄", l: "打麻将" },
        { e: "🐺", l: "狼人杀" }, { e: "🎤", l: "唱K" }, { e: "❓", l: "真心话大冒险" },
        { e: "🧠", l: "知识问答" }, { e: "🃏", l: "斗地主" }
      ] },
      "zh-tw": { prompt: "排一排：聚會遊戲", items: [
        { e: "🎭", l: "比手畫腳" }, { e: "🍻", l: "喝酒遊戲" }, { e: "🀄", l: "打麻將" },
        { e: "🐺", l: "狼人殺" }, { e: "🎤", l: "唱KTV" }, { e: "❓", l: "真心話大冒險" },
        { e: "🧠", l: "猜謎問答" }, { e: "🃏", l: "大老二" }
      ] }
    },

    { // 17
      en: { prompt: "Rank these texting habits", items: [
        { e: "📱", l: "Double texts before you reply" }, { e: "📜", l: "Sends paragraphs" },
        { e: "😂", l: "Only emoji, no words" }, { e: "👻", l: "Leaves you on read on purpose" },
        { e: "🎙️", l: "Voice memos instead of typing" }, { e: "📝", l: "Perfect grammar always" },
        { e: "🔡", l: "Types \"k\" and nothing else" }, { e: "📸", l: "Screenshots your texts to others" }
      ] },
      "zh-hk": { prompt: "排一排：Send WhatsApp習慣", items: [
        { e: "📱", l: "send完即刻再send多句" }, { e: "📜", l: "send一大段字" }, { e: "😂", l: "淨係識send貼圖" },
        { e: "👻", l: "已讀不回" }, { e: "🎙️", l: "send voice唔打字" }, { e: "🔡", l: "淨係覆OK" },
        { e: "📸", l: "send截圖冇解釋" }, { e: "⏰", l: "淨係凌晨先覆你" }
      ] },
      "zh-cn": { prompt: "给发微信习惯排个雷", items: [
        { e: "📱", l: "秒回后又连发好几条" }, { e: "📜", l: "发一大段小作文" }, { e: "😂", l: "只会发表情包" },
        { e: "👻", l: "已读不回" }, { e: "🎙️", l: "只发语音不打字" }, { e: "🔡", l: "只回一个嗯" },
        { e: "📸", l: "甩截图不解释" }, { e: "⏰", l: "半夜才回你消息" }
      ] },
      "zh-tw": { prompt: "排一排：傳LINE的習慣", items: [
        { e: "📱", l: "還沒回就連傳好幾則" }, { e: "📜", l: "傳一大段小論文" }, { e: "😂", l: "只會傳貼圖" },
        { e: "👻", l: "故意已讀不回" }, { e: "🎙️", l: "只傳語音不打字" }, { e: "🔡", l: "只回一個「嗯」" },
        { e: "📸", l: "甩截圖不解釋" }, { e: "⏰", l: "半夜才回你訊息" }
      ] }
    },

    { // 18
      en: { prompt: "Rank these sleep habits", items: [
        { e: "🪚", l: "Snores like a chainsaw" }, { e: "💤", l: "Talks in their sleep" },
        { e: "🌑", l: "Needs total darkness and silence" }, { e: "😴", l: "Falls asleep anywhere, anytime" },
        { e: "🛏️", l: "Insists on a specific pillow" }, { e: "📺", l: "Sleeps with the TV on" },
        { e: "😩", l: "Alarm snoozed 10 times" }, { e: "🌟", l: "Sleeps like a starfish, no sharing" }
      ] },
      "zh-hk": { prompt: "排一排：瞓覺壞習慣", items: [
        { e: "🪚", l: "訓覺打鼻鼾" }, { e: "💤", l: "講夢話" }, { e: "🌑", l: "要全黑先訓到" },
        { e: "😴", l: "邊度都瞓得着" }, { e: "🛏️", l: "一定要嗰個枕頭" }, { e: "📺", l: "開住電視瞓" },
        { e: "😩", l: "鬧鐘扑十次" }, { e: "🌟", l: "瞓覺周圍伸手腳" }
      ] },
      "zh-cn": { prompt: "给睡觉坏习惯排个雷", items: [
        { e: "🪚", l: "打呼噜震天响" }, { e: "💤", l: "说梦话" }, { e: "🌑", l: "必须全黑全静才能睡" },
        { e: "😴", l: "随时随地都能睡着" }, { e: "🛏️", l: "认准一个枕头" }, { e: "📺", l: "开着电视睡" },
        { e: "😩", l: "闹钟按十次才起" }, { e: "🌟", l: "睡觉占满整张床" }
      ] },
      "zh-tw": { prompt: "排一排：睡覺壞習慣", items: [
        { e: "🪚", l: "打呼像電鋸" }, { e: "💤", l: "說夢話" }, { e: "🌑", l: "要全黑全安靜才睡得著" },
        { e: "😴", l: "隨時隨地都能睡著" }, { e: "🛏️", l: "一定要那顆枕頭" }, { e: "📺", l: "開著電視睡" },
        { e: "😩", l: "鬧鐘按十次才起" }, { e: "🌟", l: "睡相差佔滿整張床" }
      ] }
    },

    { // 19
      en: { prompt: "Rank these procrastination excuses", items: [
        { e: "⏰", l: "\"I work better under pressure\"" }, { e: "🧹", l: "Cleaning instead of working" },
        { e: "🖥️", l: "Reorganizing your desktop icons" }, { e: "📚", l: "Deep-diving Wikipedia" },
        { e: "🍕", l: "Suddenly very hungry" }, { e: "📺", l: "\"Just one more episode\"" },
        { e: "📱", l: "Doomscrolling \"for research\"" }, { e: "😴", l: "Napping \"to reset\"" }
      ] },
      "zh-hk": { prompt: "排一排：唔想做嘢嘅藉口", items: [
        { e: "⏰", l: "夠鐘先有動力" }, { e: "🧹", l: "突然想大掃除" }, { e: "🖥️", l: "執靚部電腦圖標" },
        { e: "📚", l: "睇維基百科唔知點解" }, { e: "🍕", l: "突然好肚餓" }, { e: "📺", l: "追多集先" },
        { e: "📱", l: "話自己做緊資料搜集" }, { e: "😴", l: "話瞓一陣可以充電" }
      ] },
      "zh-cn": { prompt: "给拖延症借口排个雷", items: [
        { e: "⏰", l: "deadline是第一生产力" }, { e: "🧹", l: "突然想大扫除" }, { e: "🖥️", l: "整理电脑桌面图标" },
        { e: "📚", l: "刷维基百科停不下来" }, { e: "🍕", l: "忽然特别饿" }, { e: "📺", l: "再看一集就写" },
        { e: "📱", l: "说自己在收集资料" }, { e: "😴", l: "先睡一觉再说" }
      ] },
      "zh-tw": { prompt: "排一排：拖延的藉口", items: [
        { e: "⏰", l: "有壓力才有效率" }, { e: "🧹", l: "突然想大掃除" }, { e: "🖥️", l: "整理電腦桌面的圖示" },
        { e: "📚", l: "掉進維基百科出不來" }, { e: "🍕", l: "突然覺得超餓" }, { e: "📺", l: "再看一集就好" },
        { e: "📱", l: "說自己在查資料" }, { e: "😴", l: "先睡一下重開機" }
      ] }
    },

    { // 20
      en: { prompt: "Rank these childhood snacks", items: [
        { e: "🧃", l: "Juice box with the tiny straw" }, { e: "🍬", l: "Fruit snacks shaped like something" },
        { e: "🥣", l: "The cereal only allowed on weekends" }, { e: "🧊", l: "Freezer pop that stains your tongue" },
        { e: "🥔", l: "Store-brand knockoff chips" }, { e: "📝", l: "Lunchbox note from mom" },
        { e: "🍫", l: "Vending machine candy bar" }, { e: "🥪", l: "The snack everyone traded away" }
      ] },
      "zh-hk": { prompt: "排一排：童年零食", items: [
        { e: "🍭", l: "阿婆牌棒棒糖" }, { e: "🥤", l: "維他奶" }, { e: "🍬", l: "大大糖" },
        { e: "🧊", l: "雪條整污糟隻手" }, { e: "🍘", l: "蝦條" }, { e: "📝", l: "媽咪整嘅便當紙仔" },
        { e: "🍫", l: "學校小食部朱古力" }, { e: "🥪", l: "同學仔換嚟嘅零食" }
      ] },
      "zh-cn": { prompt: "给童年零食排个高低", items: [
        { e: "🍭", l: "大大卷" }, { e: "🥤", l: "娃哈哈AD钙奶" }, { e: "🍬", l: "大白兔奶糖" },
        { e: "🧊", l: "冰棍冻到手黏" }, { e: "🍘", l: "辣条" }, { e: "📝", l: "妈妈手写的饭盒纸条" },
        { e: "🍫", l: "小卖部的巧克力" }, { e: "🥪", l: "同学之间换的零食" }
      ] },
      "zh-tw": { prompt: "排一排：童年零食", items: [
        { e: "🍭", l: "柑仔店的抽抽樂" }, { e: "🥤", l: "養樂多" }, { e: "🍬", l: "森永牛奶糖" },
        { e: "🧊", l: "枝仔冰把舌頭染色" }, { e: "🍘", l: "蝦味先" }, { e: "🍜", l: "王子麵捏碎當零食" },
        { e: "🍫", l: "福利社的巧克力" }, { e: "🥪", l: "跟同學交換來的零食" }
      ] }
    },

    { // 21
      en: { prompt: "Rank these awkward silence fillers", items: [
        { e: "😅", l: "\"So... yeah\"" }, { e: "📱", l: "Checking a phone that didn't buzz" },
        { e: "☁️", l: "Talking about the weather" }, { e: "😬", l: "Nervous laugh for no reason" },
        { e: "🙌", l: "Overly enthusiastic \"anyway!\"" }, { e: "🥱", l: "Fake yawn to end it" },
        { e: "❓", l: "Asking a question you don't care about" }, { e: "👀", l: "Just... staring" }
      ] },
      "zh-hk": { prompt: "排一排：尷尬時嘅填充語", items: [
        { e: "😅", l: "咁啦係咁先" }, { e: "📱", l: "扮check電話" }, { e: "☁️", l: "講天氣" },
        { e: "😬", l: "傻笑" }, { e: "🙌", l: "過份熱情噉話總之" }, { e: "🥱", l: "扮打喊露" },
        { e: "❓", l: "問啲唔care嘅問題" }, { e: "👀", l: "淨係得個望字" }
      ] },
      "zh-cn": { prompt: "给尴尬时刻的口头禅排个雷", items: [
        { e: "😅", l: "那个就这样吧" }, { e: "📱", l: "假装看手机" }, { e: "☁️", l: "聊天气" },
        { e: "😬", l: "尴尬地笑一下" }, { e: "🙌", l: "过度热情地说总之" }, { e: "🥱", l: "假装打哈欠" },
        { e: "❓", l: "问一个根本不关心的问题" }, { e: "👀", l: "大眼瞪小眼" }
      ] },
      "zh-tw": { prompt: "排一排：尷尬空白時的填充話", items: [
        { e: "😅", l: "「就…對啊」" }, { e: "📱", l: "假裝滑沒響的手機" }, { e: "☁️", l: "開始聊天氣" },
        { e: "😬", l: "沒事乾笑" }, { e: "🙌", l: "超熱情地說「總之啦！」" }, { e: "🥱", l: "假裝打哈欠想結束" },
        { e: "❓", l: "問自己也不在意的問題" }, { e: "👀", l: "直接放空盯著看" }
      ] }
    },

    { // 22
      en: { prompt: "Rank these wedding guest behaviors", items: [
        { e: "😭", l: "Crying during vows (again)" }, { e: "💐", l: "Catches the bouquet, way too excited" },
        { e: "💵", l: "Gives a card with just $20" }, { e: "👥", l: "Brings an uninvited plus one" },
        { e: "💃", l: "Dances like nobody's watching (they should be)" }, { e: "🚪", l: "Leaves right after dinner" },
        { e: "📱", l: "Live-tweets the ceremony" }, { e: "🎤", l: "Toast that goes way too long" }
      ] },
      "zh-hk": { prompt: "排一排：飲宴賓客行為", items: [
        { e: "😭", l: "睇到新人拜堂喊" }, { e: "💐", l: "搶花球太投入" }, { e: "💵", l: "人情包唔夠意思" },
        { e: "👥", l: "帶多個friend去" }, { e: "💃", l: "跳舞跳到唔顧場合" }, { e: "🚪", l: "食完主菜即刻走" },
        { e: "📱", l: "全程影相send社交媒體" }, { e: "🎤", l: "講speech講到冇完冇了" }
      ] },
      "zh-cn": { prompt: "给婚礼宾客行为排个雷", items: [
        { e: "😭", l: "看到誓词就哭" }, { e: "💐", l: "抢捧花抢得太拼" }, { e: "💵", l: "份子钱给得不够意思" },
        { e: "👥", l: "带了没被邀请的+1" }, { e: "💃", l: "跳舞完全不看场合" }, { e: "🚪", l: "吃完正餐就开溜" },
        { e: "📱", l: "全程直播发朋友圈" }, { e: "🎤", l: "祝酒词讲个没完" }
      ] },
      "zh-tw": { prompt: "排一排：喜宴賓客行為", items: [
        { e: "😭", l: "看到證婚就哭" }, { e: "💐", l: "搶捧花搶超兇" }, { e: "💵", l: "紅包包得不夠意思" },
        { e: "👥", l: "帶了沒被邀請的伴" }, { e: "💃", l: "跳舞完全不看場合" }, { e: "🚪", l: "吃完就閃人" },
        { e: "📱", l: "全程直播發限動" }, { e: "🎤", l: "致詞講個沒完" }
      ] }
    },

    { // 23
      en: { prompt: "Rank these Zoom call habits", items: [
        { e: "🎙️", l: "Camera off, mic mysteriously on" }, { e: "🔇", l: "\"You're on mute\"" },
        { e: "🍽️", l: "Eating loudly on camera" }, { e: "🖥️", l: "Virtual background glitching" },
        { e: "⏰", l: "Joins 10 minutes late every time" }, { e: "👀", l: "Multitasking, obviously distracted" },
        { e: "🐱", l: "The pet walks across the screen" }, { e: "🥶", l: "Frozen mid-sentence, again" }
      ] },
      "zh-hk": { prompt: "排一排：網上會議衰嘢", items: [
        { e: "🎙️", l: "熄咗camera開住咪" }, { e: "🔇", l: "你靜咗音" }, { e: "🍽️", l: "開會食嘢好大聲" },
        { e: "🖥️", l: "虛擬背景成日甩色" }, { e: "⏰", l: "次次遲十分鐘" }, { e: "👀", l: "明顯做緊第二樣嘢" },
        { e: "🐱", l: "隻貓行過鏡頭" }, { e: "🥶", l: "講到一半斷咗線" }
      ] },
      "zh-cn": { prompt: "给线上会议翻车行为排个雷", items: [
        { e: "🎙️", l: "摄像头关了话筒还开着" }, { e: "🔇", l: "你静音了" }, { e: "🍽️", l: "开会吃东西声音很大" },
        { e: "🖥️", l: "虚拟背景一直出bug" }, { e: "⏰", l: "每次都迟到十分钟" }, { e: "👀", l: "明显在做别的事" },
        { e: "🐱", l: "猫从镜头前走过" }, { e: "🥶", l: "讲到一半卡成PPT" }
      ] },
      "zh-tw": { prompt: "排一排：線上會議壞習慣", items: [
        { e: "🎙️", l: "關鏡頭但麥克風開著" }, { e: "🔇", l: "「你好像靜音了」" }, { e: "🍽️", l: "開會吃東西超大聲" },
        { e: "🖥️", l: "虛擬背景一直出包" }, { e: "⏰", l: "每次都遲到十分鐘" }, { e: "👀", l: "明顯在忙別的事" },
        { e: "🐱", l: "貓咪從鏡頭前走過" }, { e: "🥶", l: "講到一半就卡住" }
      ] }
    },

    { // 24
      en: { prompt: "Rank these rideshare experiences", items: [
        { e: "🗣️", l: "Driver wants to chat the whole ride" }, { e: "🤐", l: "Silent, awkward tension" },
        { e: "🎵", l: "Blasts music you hate" }, { e: "🗺️", l: "Takes a \"shortcut\" that isn't" },
        { e: "🌸", l: "Car smells like an air freshener factory" }, { e: "⭐", l: "Perfect 5-star smooth ride" },
        { e: "🚫", l: "Cancels right as you see the car" }, { e: "🌟", l: "Asks you to rate them before you leave" }
      ] },
      "zh-hk": { prompt: "排一排：搭的士遇到嘅司機", items: [
        { e: "🗣️", l: "由頭聊到落車" }, { e: "🤐", l: "全程一個字都冇講" }, { e: "🎵", l: "開好大聲收音機" },
        { e: "🗺️", l: "兜路㨂你" }, { e: "🌸", l: "車廂香得暈" }, { e: "⭐", l: "一路順風超舒服" },
        { e: "🚫", l: "就嚟到就cancel單" }, { e: "🌟", l: "落車前叫你俾五粒星" }
      ] },
      "zh-cn": { prompt: "给打车遇到的司机排个高低", items: [
        { e: "🗣️", l: "全程跟你唠嗑" }, { e: "🤐", l: "全程一句话不说" }, { e: "🎵", l: "音乐开得很大声" },
        { e: "🗺️", l: "绕路多算钱" }, { e: "🌸", l: "车里香水味呛死人" }, { e: "⭐", l: "顺路又平稳超舒服" },
        { e: "🚫", l: "快到了突然取消订单" }, { e: "🌟", l: "下车前提醒你给五星" }
      ] },
      "zh-tw": { prompt: "排一排：搭小黃遇到的司機", items: [
        { e: "🗣️", l: "從上車聊到下車" }, { e: "🤐", l: "全程一句話都不說" }, { e: "🎵", l: "音樂開超大聲" },
        { e: "🗺️", l: "繞路多跳錶" }, { e: "🌸", l: "車裡香水味嗆到不行" }, { e: "⭐", l: "一路順又平穩超舒服" },
        { e: "🚫", l: "快到了突然取消" }, { e: "🌟", l: "下車前提醒你給五星" }
      ] }
    },

    { // 25
      en: { prompt: "Rank these vacation styles", items: [
        { e: "🏖️", l: "All-inclusive resort, never leave" }, { e: "🎒", l: "Backpacking, no real plan" },
        { e: "📋", l: "Packed itinerary, no rest" }, { e: "🏠", l: "Staycation, \"vacation\" at home" },
        { e: "🚢", l: "Cruise ship buffet marathon" }, { e: "🏕️", l: "Camping, unplugged" },
        { e: "🎢", l: "Theme park, exhausted by noon" }, { e: "👪", l: "Visiting family, \"relaxing\" (it's not)" }
      ] },
      "zh-hk": { prompt: "排一排：去旅行嘅方式", items: [
        { e: "🏖️", l: "Resort全包唔想郁" }, { e: "🎒", l: "背包窮遊冇plan" }, { e: "📋", l: "行程逼到冇時間唞" },
        { e: "🏠", l: "Staycation屋企旅行" }, { e: "🚢", l: "郵輪食到飽" }, { e: "🏕️", l: "露營離線一日" },
        { e: "🎢", l: "主題公園行到攰死" }, { e: "👪", l: "返鄉下探親" }
      ] },
      "zh-cn": { prompt: "给旅行方式排个高低", items: [
        { e: "🏖️", l: "全包度假村不想动" }, { e: "🎒", l: "穷游背包客" }, { e: "📋", l: "行程排满没时间歇" },
        { e: "🏠", l: "在家躺平当旅行" }, { e: "🚢", l: "邮轮自助餐吃到饱" }, { e: "🏕️", l: "露营断网一天" },
        { e: "🎢", l: "主题公园逛到累瘫" }, { e: "👪", l: "回老家探亲" }
      ] },
      "zh-tw": { prompt: "排一排：旅行方式", items: [
        { e: "🏖️", l: "全包度假村不想動" }, { e: "🎒", l: "背包窮遊沒計畫" }, { e: "📋", l: "行程塞滿沒時間休息" },
        { e: "🏠", l: "在家耍廢當旅行" }, { e: "🚢", l: "郵輪吃到飽馬拉松" }, { e: "🏕️", l: "露營斷網一天" },
        { e: "🎢", l: "遊樂園逛到中午就累爆" }, { e: "👪", l: "回老家探親「放鬆」（才怪）" }
      ] }
    },

    { // 26
      en: { prompt: "Rank these fashion crimes", items: [
        { e: "🧦", l: "Socks with sandals" }, { e: "👞", l: "Crocs everywhere" }, { e: "🕶️", l: "Sunglasses indoors" },
        { e: "🩳", l: "Cargo shorts, always" }, { e: "👔", l: "Wrinkled shirt, \"it's fine\"" },
        { e: "🏃", l: "Matching tracksuit head to toe" }, { e: "🎀", l: "Novelty tie for every occasion" },
        { e: "🧶", l: "Ironic ugly sweater, unironically" }
      ] },
      "zh-hk": { prompt: "排一排：時尚地雷", items: [
        { e: "🧦", l: "拖鞋襯短襪" }, { e: "👞", l: "邊度都著Crocs" }, { e: "🕶️", l: "室內都戴墨鏡" },
        { e: "🩳", l: "成日著多袋褲" }, { e: "👔", l: "皺晒件恤衫都照著" }, { e: "🏃", l: "全身運動套裝" },
        { e: "🎀", l: "逢年過節嗰條卡通領呔" }, { e: "🧶", l: "主動著醜爆聖誕毛衣" }
      ] },
      "zh-cn": { prompt: "给时尚翻车排个雷", items: [
        { e: "🧦", l: "拖鞋配袜子" }, { e: "👞", l: "走哪穿哪的洞洞鞋" }, { e: "🕶️", l: "室内也要戴墨镜" },
        { e: "🩳", l: "常年多袋工装裤" }, { e: "👔", l: "衬衫皱了也照穿" }, { e: "🏃", l: "全身运动套装" },
        { e: "🎀", l: "过节必戴卡通领带" }, { e: "🧶", l: "主动穿丑圣诞毛衣" }
      ] },
      "zh-tw": { prompt: "排一排：時尚地雷", items: [
        { e: "🧦", l: "涼鞋配襪子" }, { e: "👞", l: "走到哪穿到哪的洞洞鞋" }, { e: "🕶️", l: "室內還戴墨鏡" },
        { e: "🩳", l: "永遠那件工裝短褲" }, { e: "👔", l: "襯衫皺了也照穿" }, { e: "🏃", l: "全身運動套裝" },
        { e: "🎀", l: "逢年過節那條卡通領帶" }, { e: "🧶", l: "主動穿醜醜聖誕毛衣" }
      ] }
    },

    { // 27
      en: { prompt: "Rank this decade nostalgia", items: [
        { e: "📞", l: "Dial-up internet sounds" }, { e: "📱", l: "Flip phone texting" },
        { e: "💿", l: "Mixtapes / burned CDs" }, { e: "👖", l: "Low-rise jeans returning" },
        { e: "💻", l: "MSN Messenger nudges" }, { e: "📷", l: "Disposable camera photos" },
        { e: "🃏", l: "Trading cards at recess" }, { e: "🛼", l: "Rollerblades in the driveway" }
      ] },
      "zh-hk": { prompt: "排一排：香港人集體回憶", items: [
        { e: "📟", l: "傳呼機slang" }, { e: "📼", l: "錄影帶租碟舖" }, { e: "💿", l: "燒碟CD-R" },
        { e: "📱", l: "3310玩貪食蛇" }, { e: "💻", l: "ICQ/MSN震一震" }, { e: "📷", l: "影完要沖曬嘅相機" },
        { e: "🃏", l: "小食部集卡" }, { e: "🛼", l: "屋邨溜冰" }
      ] },
      "zh-cn": { prompt: "给这一代人的回忆排个高低", items: [
        { e: "📟", l: "BB机传呼" }, { e: "📼", l: "租碟店淘碟" }, { e: "💿", l: "刻录CD-R" },
        { e: "📱", l: "老年机玩贪吃蛇" }, { e: "💻", l: "QQ空间踩一踩" }, { e: "📷", l: "胶卷相机去冲印" },
        { e: "🃏", l: "小浣熊干脆面卡片" }, { e: "🛼", l: "小区旱冰场" }
      ] },
      "zh-tw": { prompt: "排一排：台灣人的集體回憶", items: [
        { e: "📟", l: "BBCall呼叫器" }, { e: "📼", l: "錄影帶出租店" }, { e: "💿", l: "燒錄CD-R" },
        { e: "📱", l: "3310玩貪食蛇" }, { e: "💻", l: "奇摩即時通敲一敲" }, { e: "📷", l: "底片拿去沖洗" },
        { e: "🃏", l: "下課玩尪仔標" }, { e: "🛼", l: "溜直排輪" }
      ] }
    },

    { // 28
      en: { prompt: "Rank these meeting phrases at work", items: [
        { e: "🔄", l: "\"Let's circle back\"" }, { e: "📧", l: "\"Per my last email\"" },
        { e: "⏰", l: "\"Quick sync\" that's 45 minutes" }, { e: "🚪", l: "\"Can we take this offline\"" },
        { e: "📊", l: "\"Just to level-set\"" }, { e: "💡", l: "\"No such thing as a bad idea\" (there is)" },
        { e: "📌", l: "\"Let's put a pin in it\"" }, { e: "📩", l: "Meeting that could've been an email" }
      ] },
      "zh-hk": { prompt: "排一排：開會口頭禪", items: [
        { e: "🔄", l: "我哋sync返啦" }, { e: "📧", l: "麻煩睇返個email" }, { e: "⏰", l: "開個quick call結果一個鐘" },
        { e: "🚪", l: "我哋offline傾" }, { e: "📊", l: "等我哋align返" }, { e: "💡", l: "冇壞橋其實有" },
        { e: "📌", l: "呢個point先park咗" }, { e: "📩", l: "開會其實send個email就得" }
      ] },
      "zh-cn": { prompt: "给开会黑话排个雷", items: [
        { e: "🔄", l: "我们再对齐一下" }, { e: "📧", l: "麻烦看一下邮件" }, { e: "⏰", l: "开个短会结果一小时" },
        { e: "🚪", l: "我们线下聊" }, { e: "📊", l: "先拉齐颗粒度" }, { e: "💡", l: "没有不好的想法其实有" },
        { e: "📌", l: "这个先放一下" }, { e: "📩", l: "一封邮件能说清的会" }
      ] },
      "zh-tw": { prompt: "排一排：開會口頭禪", items: [
        { e: "🔄", l: "「我們再對齊一下」" }, { e: "📧", l: "「麻煩看一下之前的信」" }, { e: "⏰", l: "「快速同步」結果一小時" },
        { e: "🚪", l: "「這個私下再談」" }, { e: "📊", l: "「先拉齊一下認知」" }, { e: "💡", l: "「沒有不好的想法」（其實有）" },
        { e: "📌", l: "「這個先放著」" }, { e: "📩", l: "一封信就能講完的會" }
      ] }
    },

    { // 29
      en: { prompt: "Rank these karaoke song choices", items: [
        { e: "🎤", l: "Power ballad, all in" }, { e: "🎵", l: "Song nobody else knows" },
        { e: "👫", l: "Duet you didn't ask for" }, { e: "📻", l: "One-hit-wonder from your teens" },
        { e: "🎶", l: "Painfully off-key classic" }, { e: "🎉", l: "National anthem energy" },
        { e: "🕰️", l: "The song that's way too long" }, { e: "🎙️", l: "Rap verse, memorized perfectly" }
      ] },
      "zh-hk": { prompt: "排一排：K歌必選歌", items: [
        { e: "🎤", l: "大熱K歌全力開嗓" }, { e: "🎵", l: "冇人識嘅冷門歌" }, { e: "👫", l: "冇約你都要合唱嘅二重唱" },
        { e: "📻", l: "返學年代嗰首神曲" }, { e: "🎶", l: "走音走到經典" }, { e: "🎉", l: "大合唱氣氛歌" },
        { e: "🕰️", l: "首歌長到冇人肯陪你唱晒" }, { e: "🎙️", l: "Rap verse背到滾瓜爛熟" }
      ] },
      "zh-cn": { prompt: "给KTV必点歌排个高低", items: [
        { e: "🎤", l: "开嗓神曲全力开唱" }, { e: "🎵", l: "没人认识的冷门歌" }, { e: "👫", l: "没提前问就硬拉的对唱" },
        { e: "📻", l: "学生时代的洗脑神曲" }, { e: "🎶", l: "走音走成传奇" }, { e: "🎉", l: "大合唱气氛歌" },
        { e: "🕰️", l: "长到没人陪你唱完" }, { e: "🎙️", l: "说唱verse背得滚瓜烂熟" }
      ] },
      "zh-tw": { prompt: "排一排：唱KTV必點歌", items: [
        { e: "🎤", l: "抒情芭樂歌全力開嗓" }, { e: "🎵", l: "沒人認識的冷門歌" }, { e: "👫", l: "沒問你就硬拉的對唱" },
        { e: "📻", l: "學生時代的洗腦神曲" }, { e: "🎶", l: "走音走成傳奇" }, { e: "🎉", l: "大合唱氣氛歌" },
        { e: "🕰️", l: "長到沒人想陪你唱完" }, { e: "🎙️", l: "饒舌段落背得滾瓜爛熟" }
      ] }
    },

    { // 30
      en: { prompt: "Rank these ways your roommate annoys you", items: [
        { e: "🍽️", l: "Never does the dishes" }, { e: "📞", l: "Loud phone calls at 2am" },
        { e: "🍕", l: "\"Borrows\" your food" }, { e: "💇", l: "Leaves hair everywhere" },
        { e: "📝", l: "Passive-aggressive sticky notes" }, { e: "🧻", l: "Never buys toilet paper" },
        { e: "👥", l: "Friends over unannounced" }, { e: "❄️", l: "Thermostat wars" }
      ] },
      "zh-hk": { prompt: "排一排：同屋主煩人習慣", items: [
        { e: "🍽️", l: "從來唔洗碗" }, { e: "📞", l: "凌晨大聲講電話" }, { e: "🍕", l: "借你啲嘢食" },
        { e: "💇", l: "周圍都係頭髮" }, { e: "📝", l: "貼字條陰陽怪氣" }, { e: "🧻", l: "廁紙成日唔補" },
        { e: "👥", l: "唔講聲就帶朋友返屋企" }, { e: "🔥", l: "冷氣暖氣調校大戰" }
      ] },
      "zh-cn": { prompt: "给室友烦人行为排个雷", items: [
        { e: "🍽️", l: "从来不洗碗" }, { e: "📞", l: "半夜大声打电话" }, { e: "🍕", l: "顺走你的零食" },
        { e: "💇", l: "到处都是头发" }, { e: "📝", l: "阴阳怪气贴纸条" }, { e: "🧻", l: "厕纸永远不补货" },
        { e: "👥", l: "不打招呼带朋友回来" }, { e: "🔥", l: "空调温度拉锯战" }
      ] },
      "zh-tw": { prompt: "排一排：室友的煩人習慣", items: [
        { e: "🍽️", l: "從來不洗碗" }, { e: "📞", l: "半夜大聲講電話" }, { e: "🍕", l: "「借」你的食物" },
        { e: "💇", l: "到處都是頭髮" }, { e: "📝", l: "貼陰陽怪氣的便利貼" }, { e: "🧻", l: "衛生紙永遠不補" },
        { e: "👥", l: "不講一聲就帶朋友回來" }, { e: "❄️", l: "冷氣溫度大戰" }
      ] }
    }

  ];
})();
