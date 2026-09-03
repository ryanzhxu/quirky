/* Quirky dataset — Bluff (spot the lie).
   Each round is one topic with three statements: two true, one false. `lie` is
   the index of the false one, and `why` explains WHY it is false — the reveal
   has to teach something, or the round is just a coin flip with extra steps.

   Facts are chosen to be DURABLE: no current officeholders, no "tallest
   building", no records that turn over. A dataset that needs re-checking every
   year is a dataset that will quietly go stale. Lies are plausible and mostly
   well-known myths, never trick wording — the player should lose to the myth,
   not to a comma.

   Two fairness rules that cost a round each when they were broken:
   - The two TRUE statements must not telegraph the lie. If both truths assert
     that colour is irrelevant, the colour lie is free. Put the reasoning in
     `why`, and give the round independent facts.
   - No round may state as TRUE something another round marks as its LIE. Five
     rounds are drawn per day, so a colliding pair spoils each other. The data
     test enforces this one.

   All four locales are TRANSCREATED, not translated. zh-hk is spoken Cantonese
   (口語). zh-tw is Taiwan Mandarin. zh-cn is mainland casual. Local names differ
   on purpose — 朱古力 vs 巧克力 · 珠穆朗瑪峰 vs 聖母峰 · 國際象棋 vs 西洋棋. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.bluff = [
    { topic: { en: "Octopuses", "zh-tw": "章魚", "zh-hk": "八爪魚", "zh-cn": "章鱼" },
      s: [
        { en: "An octopus has three hearts.", "zh-tw": "章魚有三顆心臟。", "zh-hk": "八爪魚有三個心臟。", "zh-cn": "章鱼有三颗心脏。" },
        { en: "Octopus blood is blue, because it carries oxygen with copper instead of iron.", "zh-tw": "章魚的血是藍色的，因為牠用銅而不是鐵來運送氧氣。", "zh-hk": "八爪魚嘅血係藍色，因為佢用銅而唔係鐵嚟運氧氣。", "zh-cn": "章鱼的血是蓝色的，因为它用铜而不是铁来运送氧气。" },
        { en: "An octopus can regrow a lost arm only once in its life.", "zh-tw": "章魚一生只能長回一次失去的觸腕。", "zh-hk": "八爪魚一世人只可以生返一次斷咗嘅腕。", "zh-cn": "章鱼一生只能长回一次失去的腕足。" }
      ], lie: 2,
      why: { en: "There is no one-time limit — an octopus regrows lost arms as often as it needs to.", "zh-tw": "並沒有一次的限制，章魚需要幾次就能長回幾次。", "zh-hk": "根本冇一次嘅限制，八爪魚要生幾多次都得。", "zh-cn": "根本没有一次的限制，章鱼需要几次就能长回几次。" } },

    { topic: { en: "The Moon", "zh-tw": "月球", "zh-hk": "月球", "zh-cn": "月球" },
      s: [
        { en: "The Moon has no gravity, which is why the astronauts floated across its surface.", "zh-tw": "月球沒有重力，所以太空人是飄過月面的。", "zh-hk": "月球冇重力，所以太空人係飄過月面嘅。", "zh-cn": "月球没有重力，所以宇航员是飘过月面的。" },
        { en: "The Moon drifts about 3.8 cm farther from Earth every year.", "zh-tw": "月球每年大約離地球遠 3.8 公分。", "zh-hk": "月球每年大概離地球遠 3.8 厘米。", "zh-cn": "月球每年大约离地球远 3.8 厘米。" },
        { en: "Apollo footprints could last millions of years, because there is no wind or rain.", "zh-tw": "阿波羅任務留下的腳印可以保存數百萬年，因為月球上沒有風也沒有雨。", "zh-hk": "阿波羅任務留低嘅腳印可以保存幾百萬年，因為月球上冇風亦冇雨。", "zh-cn": "阿波罗任务留下的脚印可以保存数百万年，因为月球上没有风也没有雨。" }
      ], lie: 0,
      why: { en: "The Moon's gravity is about one sixth of Earth's. The astronauts bounced — they did not float.", "zh-tw": "月球重力大約是地球的六分之一，太空人是用跳的，不是飄的。", "zh-hk": "月球重力大概係地球嘅六分一，太空人係跳，唔係飄。", "zh-cn": "月球重力大约是地球的六分之一，宇航员是跳的，不是飘的。" } },

    { topic: { en: "Honey", "zh-tw": "蜂蜜", "zh-hk": "蜂蜜", "zh-cn": "蜂蜜" },
      s: [
        { en: "Honey found in Egyptian tombs was still edible after 3,000 years.", "zh-tw": "埃及古墓裡找到的蜂蜜，過了三千年還能吃。", "zh-hk": "喺埃及古墓搵到嘅蜂蜜，過咗三千年都仲食得。", "zh-cn": "埃及古墓里找到的蜂蜜，过了三千年还能吃。" },
        { en: "Honey is the only food that contains no water at all.", "zh-tw": "蜂蜜是唯一完全不含水的食物。", "zh-hk": "蜂蜜係唯一完全冇水份嘅食物。", "zh-cn": "蜂蜜是唯一完全不含水的食物。" },
        { en: "A worker bee makes about one twelfth of a teaspoon of honey in her whole life.", "zh-tw": "一隻工蜂一生大約只能釀出十二分之一茶匙的蜂蜜。", "zh-hk": "一隻工蜂一世人大概只可以釀到十二分之一茶匙蜂蜜。", "zh-cn": "一只工蜂一生大约只能酿出十二分之一茶匙的蜂蜜。" }
      ], lie: 1,
      why: { en: "Honey is about 17% water. It keeps because that water is locked up, not because there is none.", "zh-tw": "蜂蜜大約有 17% 是水。它不會壞，是因為水被鎖住了，不是因為沒有水。", "zh-hk": "蜂蜜大概有 17% 係水。佢唔壞係因為啲水俾鎖住咗，唔係因為冇水。", "zh-cn": "蜂蜜大约有 17% 是水。它不会坏，是因为水被锁住了，不是因为没有水。" } },

    { topic: { en: "The human body", "zh-tw": "人體", "zh-hk": "人體", "zh-cn": "人体" },
      s: [
        { en: "You are born with about 300 bones, but end up with 206.", "zh-tw": "人出生時大約有 300 塊骨頭，長大後只剩 206 塊。", "zh-hk": "人出世嗰陣大概有 300 塊骨，大個咗就淨返 206 塊。", "zh-cn": "人出生时大约有 300 块骨头，长大后只剩 206 块。" },
        { en: "Your small intestine is around six metres long, about three times your height.", "zh-tw": "小腸大約有六公尺長，差不多是身高的三倍。", "zh-hk": "小腸大概有六米長，差唔多係身高嘅三倍。", "zh-cn": "小肠大约有六米长，差不多是身高的三倍。" },
        { en: "Humans only ever use ten per cent of their brains.", "zh-tw": "人類一輩子只用到大腦的百分之十。", "zh-hk": "人一世人只係用到個腦嘅百分之十。", "zh-cn": "人类一辈子只用到大脑的百分之十。" }
      ], lie: 2,
      why: { en: "A myth with no basis. Scans show nearly all of the brain is active over the course of a day.", "zh-tw": "這是毫無根據的迷思。掃描顯示，一天下來幾乎整個大腦都會活動。", "zh-hk": "呢個係完全冇根據嘅講法。掃描顯示，一日落嚟成個腦差唔多都會郁。", "zh-cn": "这是毫无根据的说法。扫描显示，一天下来几乎整个大脑都会活动。" } },

    { topic: { en: "Ancient Egypt", "zh-tw": "古埃及", "zh-hk": "古埃及", "zh-cn": "古埃及" },
      s: [
        { en: "Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.", "zh-tw": "克麗奧佩脫拉活著的年代，離人類登月比離大金字塔落成還要近。", "zh-hk": "克麗奧佩脫拉個年代，距離人類登月仲近過距離大金字塔起好。", "zh-cn": "克娄巴特拉生活的年代，离人类登月比离大金字塔落成还要近。" },
        { en: "Hieroglyphs stayed unreadable until a computer finally cracked them in the 1980s.", "zh-tw": "象形文字一直沒人看得懂，直到 1980 年代才被電腦破解。", "zh-hk": "象形文字一直冇人睇得明，直到 1980 年代先俾電腦破解。", "zh-cn": "象形文字一直没人看得懂，直到 1980 年代才被电脑破解。" },
        { en: "The pyramids were built by paid workers, housed and fed beside the site.", "zh-tw": "金字塔是由領薪水的工人蓋的，他們就住在工地旁邊，也由官方供餐。", "zh-hk": "金字塔係由出糧嘅工人起嘅，佢哋就住喺工地隔籬，仲有飯食。", "zh-cn": "金字塔是由领工钱的工人盖的，他们就住在工地旁边，也由官方供饭。" }
      ], lie: 1,
      why: { en: "Champollion read them in 1822, using the Rosetta Stone.", "zh-tw": "商博良在 1822 年就靠羅塞塔石碑讀懂了它們。", "zh-hk": "商博良喺 1822 年就靠羅塞塔石碑睇得明佢哋。", "zh-cn": "商博良在 1822 年就靠罗塞塔石碑读懂了它们。" } },

    { topic: { en: "Coffee", "zh-tw": "咖啡", "zh-hk": "咖啡", "zh-cn": "咖啡" },
      s: [
        { en: "A shot of espresso holds more caffeine than a mug of filter coffee.", "zh-tw": "一杯濃縮咖啡的咖啡因，比一馬克杯手沖咖啡還多。", "zh-hk": "一杯濃縮咖啡嘅咖啡因，仲多過一大杯手沖咖啡。", "zh-cn": "一杯浓缩咖啡的咖啡因，比一马克杯手冲咖啡还多。" },
        { en: "A coffee bean is the seed of a fruit called a coffee cherry.", "zh-tw": "咖啡豆其實是一種叫咖啡櫻桃的果實的種子。", "zh-hk": "咖啡豆其實係一種叫咖啡櫻桃嘅果實嘅種子。", "zh-cn": "咖啡豆其实是一种叫咖啡樱桃的果实的种子。" },
        { en: "Finland drinks more coffee per person than any other country.", "zh-tw": "芬蘭的人均咖啡消耗量是全世界第一。", "zh-hk": "芬蘭嘅人均咖啡消耗量係全世界第一。", "zh-cn": "芬兰的人均咖啡消耗量是全世界第一。" }
      ], lie: 0,
      why: { en: "Espresso is stronger per millilitre, but the mug is far bigger — so filter coffee wins on total caffeine.", "zh-tw": "濃縮咖啡每毫升比較濃，但手沖的份量大得多，總咖啡因反而更高。", "zh-hk": "濃縮咖啡每毫升係濃啲，但手沖嘅份量大好多，總咖啡因反而高過佢。", "zh-cn": "浓缩咖啡每毫升比较浓，但手冲的份量大得多，总咖啡因反而更高。" } },

    { topic: { en: "Antarctica", "zh-tw": "南極洲", "zh-hk": "南極洲", "zh-cn": "南极洲" },
      s: [
        { en: "Antarctica has no time zone of its own, so every station there runs on UTC.", "zh-tw": "南極洲沒有自己的時區，所以所有研究站都用世界協調時間。", "zh-hk": "南極洲冇自己嘅時區，所以所有研究站都用世界協調時間。", "zh-cn": "南极洲没有自己的时区，所以所有研究站都用世界协调时间。" },
        { en: "Antarctica is the largest desert on Earth.", "zh-tw": "南極洲是地球上最大的沙漠。", "zh-hk": "南極洲係地球上最大嘅沙漠。", "zh-cn": "南极洲是地球上最大的沙漠。" },
        { en: "No land mammal is native to Antarctica.", "zh-tw": "南極洲沒有任何原生的陸生哺乳動物。", "zh-hk": "南極洲冇任何原生嘅陸上哺乳類動物。", "zh-cn": "南极洲没有任何原生的陆生哺乳动物。" }
      ], lie: 0,
      why: { en: "Stations follow the clock of whichever country supplies them, so several different times run side by side.", "zh-tw": "各研究站是跟著補給國的時間走，所以站與站之間的時鐘並不一樣。", "zh-hk": "各研究站係跟住補給國嘅時間行，所以站同站之間嘅時鐘唔一樣。", "zh-cn": "各研究站是跟着补给国的时间走，所以站与站之间的时钟并不一样。" } },

    { topic: { en: "Sharks", "zh-tw": "鯊魚", "zh-hk": "鯊魚", "zh-cn": "鲨鱼" },
      s: [
        { en: "Sharks were swimming the oceans before the first trees grew on land.", "zh-tw": "地球上還沒有樹的時候，鯊魚就已經在海裡游了。", "zh-hk": "地球上仲未有樹嘅時候，鯊魚已經喺海裡面游緊。", "zh-cn": "地球上还没有树的时候，鲨鱼就已经在海里游了。" },
        { en: "Some sharks must keep swimming to breathe, while others can rest on the seabed.", "zh-tw": "有些鯊魚必須一直游才能呼吸，有些卻可以停在海床上休息。", "zh-hk": "有啲鯊魚一定要一路游先呼吸到，有啲就可以停喺海床度抖。", "zh-cn": "有些鲨鱼必须一直游才能呼吸，有些却可以停在海床上休息。" },
        { en: "Sharks cannot get cancer.", "zh-tw": "鯊魚不會得癌症。", "zh-hk": "鯊魚唔會有癌症。", "zh-cn": "鲨鱼不会得癌症。" }
      ], lie: 2,
      why: { en: "They do get cancer. The claim was pushed hard to sell shark-cartilage pills.", "zh-tw": "牠們會。這個說法是為了推銷鯊魚軟骨保健品才傳開的。", "zh-hk": "佢哋會。呢個講法係為咗賣鯊魚軟骨保健品先傳開。", "zh-cn": "它们会。这个说法是为了推销鲨鱼软骨保健品才传开的。" } },

    { topic: { en: "The Eiffel Tower", "zh-tw": "艾菲爾鐵塔", "zh-hk": "艾菲爾鐵塔", "zh-cn": "埃菲尔铁塔" },
      s: [
        { en: "The tower grows about 15 cm taller in summer, as the iron expands.", "zh-tw": "夏天鐵塔會因為鐵受熱膨脹而長高大約 15 公分。", "zh-hk": "夏天鐵塔會因為鐵受熱膨脹而高咗大概 15 厘米。", "zh-cn": "夏天铁塔会因为铁受热膨胀而长高大约 15 厘米。" },
        { en: "It is repainted once every fifty years.", "zh-tw": "它每五十年才重新油漆一次。", "zh-hk": "佢每五十年先重新油一次漆。", "zh-cn": "它每五十年才重新油漆一次。" },
        { en: "It was meant to be pulled down after twenty years.", "zh-tw": "它原本預計蓋好二十年後就要拆掉。", "zh-hk": "佢原本預計起好二十年之後就要拆。", "zh-cn": "它原本预计盖好二十年后就要拆掉。" }
      ], lie: 1,
      why: { en: "It is repainted roughly every seven years, by hand, using about 60 tonnes of paint.", "zh-tw": "大約每七年就要重漆一次，全靠人工，一次用掉大約 60 公噸油漆。", "zh-hk": "大概每七年就要重新油一次，全部靠人手，一次用大概 60 公噸油漆。", "zh-cn": "大约每七年就要重漆一次，全靠人工，一次用掉大约 60 吨油漆。" } },

    { topic: { en: "Sleep", "zh-tw": "睡眠", "zh-hk": "瞓覺", "zh-cn": "睡眠" },
      s: [
        { en: "Dolphins sleep with one half of the brain at a time, so they never forget to surface.", "zh-tw": "海豚一次只讓半邊大腦睡覺，所以牠們不會忘記浮上來呼吸。", "zh-hk": "海豚一次淨係瞓半邊腦，所以佢哋唔會唔記得浮上嚟抖氣。", "zh-cn": "海豚一次只让半边大脑睡觉，所以它们不会忘记浮上来呼吸。" },
        { en: "Every adult needs exactly eight hours of sleep — no more, no less.", "zh-tw": "每個成年人都需要剛好八小時的睡眠，不能多也不能少。", "zh-hk": "每個成年人都要瞓啱啱八個鐘，唔可以多亦唔可以少。", "zh-cn": "每个成年人都需要刚好八小时的睡眠，不能多也不能少。" },
        { en: "You spend roughly a third of your life asleep.", "zh-tw": "人一生大約有三分之一的時間在睡覺。", "zh-hk": "人一世人大概有三分之一時間喺度瞓。", "zh-cn": "人一生大约有三分之一的时间在睡觉。" }
      ], lie: 1,
      why: { en: "Adults need roughly seven to nine hours, and the right amount differs from person to person.", "zh-tw": "成年人大約需要七到九小時，而且每個人的需求並不一樣。", "zh-hk": "成年人大概要七到九個鐘，而且每個人嘅需求都唔一樣。", "zh-cn": "成年人大约需要七到九小时，而且每个人的需求并不一样。" } },

    { topic: { en: "Bananas", "zh-tw": "香蕉", "zh-hk": "香蕉", "zh-cn": "香蕉" },
      s: [
        { en: "A banana is botanically a berry, and a strawberry is not.", "zh-tw": "在植物學上，香蕉是漿果，草莓反而不是。", "zh-hk": "喺植物學上，香蕉先係漿果，士多啤梨反而唔係。", "zh-cn": "在植物学上，香蕉是浆果，草莓反而不是。" },
        { en: "Nearly every banana sold for export is a clone of one variety, the Cavendish.", "zh-tw": "幾乎所有外銷的香蕉都是同一個品種的複製體，也就是華蕉。", "zh-hk": "幾乎所有出口嘅香蕉都係同一個品種嘅複製體，即係華蕉。", "zh-cn": "几乎所有外销的香蕉都是同一个品种的克隆，也就是华蕉。" },
        { en: "Bananas grow on trees.", "zh-tw": "香蕉長在樹上。", "zh-hk": "香蕉係生喺樹上面。", "zh-cn": "香蕉长在树上。" }
      ], lie: 2,
      why: { en: "The banana plant is a giant herb. Its trunk is a tight bundle of leaf bases, with no wood in it.", "zh-tw": "香蕉其實是巨大的草本植物，它的莖是葉鞘緊緊包起來的，完全沒有木質。", "zh-hk": "香蕉其實係一種好大嘅草本植物，佢條莖係啲葉鞘包實嚟嘅，完全冇木質。", "zh-cn": "香蕉其实是巨大的草本植物，它的茎是叶鞘紧紧包起来的，完全没有木质。" } },

    { topic: { en: "Venus", "zh-tw": "金星", "zh-hk": "金星", "zh-cn": "金星" },
      s: [
        { en: "Venus is the hottest planet because it orbits closest to the Sun.", "zh-tw": "金星是最熱的行星，因為它離太陽最近。", "zh-hk": "金星係最熱嘅行星，因為佢離太陽最近。", "zh-cn": "金星是最热的行星，因为它离太阳最近。" },
        { en: "A day on Venus lasts longer than a Venus year.", "zh-tw": "金星上的一天比金星的一年還要長。", "zh-hk": "金星上面一日仲長過金星一年。", "zh-cn": "金星上的一天比金星的一年还要长。" },
        { en: "Venus spins the opposite way to almost every other planet.", "zh-tw": "金星的自轉方向和幾乎所有其他行星都相反。", "zh-hk": "金星自轉嘅方向同幾乎所有其他行星都相反。", "zh-cn": "金星的自转方向和几乎所有其他行星都相反。" }
      ], lie: 0,
      why: { en: "Mercury orbits closer. Venus is hotter because a thick carbon-dioxide atmosphere traps the heat.", "zh-tw": "離太陽最近的是水星。金星比較熱，是因為濃厚的二氧化碳大氣把熱鎖住了。", "zh-hk": "離太陽最近嘅係水星。金星熱啲係因為好厚嘅二氧化碳大氣層將啲熱鎖住咗。", "zh-cn": "离太阳最近的是水星。金星比较热，是因为浓厚的二氧化碳大气把热锁住了。" } },

    { topic: { en: "Penguins", "zh-tw": "企鵝", "zh-hk": "企鵝", "zh-cn": "企鹅" },
      s: [
        { en: "Every wild penguin lives in the Southern Hemisphere, except the Galápagos penguin.", "zh-tw": "除了加拉巴哥企鵝以外，所有野生企鵝都住在南半球。", "zh-hk": "除咗加拉巴哥企鵝之外，所有野生企鵝都住喺南半球。", "zh-cn": "除了加拉帕戈斯企鹅以外，所有野生企鹅都住在南半球。" },
        { en: "Emperor penguin fathers balance the egg on their feet all through the Antarctic winter.", "zh-tw": "皇帝企鵝的爸爸整個南極冬天都把蛋放在腳上孵。", "zh-hk": "皇帝企鵝老豆成個南極冬天都將隻蛋放喺腳面上孵。", "zh-cn": "帝企鹅的爸爸整个南极冬天都把蛋放在脚上孵。" },
        { en: "Penguins mate for life.", "zh-tw": "企鵝會和同一個伴侶相守一生。", "zh-hk": "企鵝會同一個伴侶一世。", "zh-cn": "企鹅会和同一个伴侣相守一生。" }
      ], lie: 2,
      why: { en: "Most species re-pair each season, and in some colonies the majority change partner from one year to the next.", "zh-tw": "大多數企鵝每季重新配對，有些族群甚至有超過一半會換伴侶。", "zh-hk": "大部分企鵝每一季都會重新配對，有啲族群甚至一半以上都會換伴侶。", "zh-cn": "大多数企鹅每季重新配对，有些族群甚至有超过一半会换伴侣。" } },

    { topic: { en: "The Great Wall of China", "zh-tw": "萬里長城", "zh-hk": "萬里長城", "zh-cn": "万里长城" },
      s: [
        { en: "The Great Wall is not one wall but many, built and rebuilt over some 2,000 years.", "zh-tw": "長城不是一道牆，而是兩千多年來反覆修築的許多道牆。", "zh-hk": "長城唔係一道牆，而係兩千幾年嚟不斷起同重建嘅好多道牆。", "zh-cn": "长城不是一道墙，而是两千多年来反复修筑的许多道墙。" },
        { en: "It is the only human-made object you can see from the Moon.", "zh-tw": "它是唯一在月球上用肉眼就能看見的人造物。", "zh-hk": "佢係唯一喺月球上面用肉眼睇得到嘅人造物。", "zh-cn": "它是唯一在月球上用肉眼就能看见的人造物。" },
        { en: "Parts of it were bonded with a mortar made using sticky rice.", "zh-tw": "有些段落是用加了糯米的灰漿黏合的。", "zh-hk": "有啲段落係用加咗糯米嘅灰漿黐埋。", "zh-cn": "有些段落是用加了糯米的灰浆黏合的。" }
      ], lie: 1,
      why: { en: "Not a chance. It is thin and the colour of the ground around it — hard to pick out even from low Earth orbit.", "zh-tw": "完全看不到。它又細又和周圍地面同色，連在近地軌道上都很難分辨。", "zh-hk": "根本睇唔到。佢又幼又同周圍地面同色，就算喺近地軌道都好難分得出。", "zh-cn": "完全看不到。它又细又和周围地面同色，连在近地轨道上都很难分辨。" } },

    { topic: { en: "Chess", "zh-tw": "西洋棋", "zh-hk": "國際象棋", "zh-cn": "国际象棋" },
      s: [
        { en: "The queen has been the strongest piece ever since chess was invented.", "zh-tw": "從西洋棋被發明以來，皇后就一直是最強的棋子。", "zh-hk": "由國際象棋發明嗰陣開始，皇后就一直係最勁嘅棋子。", "zh-cn": "从国际象棋被发明以来，皇后就一直是最强的棋子。" },
        { en: "There are more possible chess games than there are atoms in the observable universe.", "zh-tw": "西洋棋可能的對局數，比可觀測宇宙裡的原子還多。", "zh-hk": "國際象棋可能出現嘅對局數，仲多過可觀測宇宙入面嘅原子。", "zh-cn": "国际象棋可能的对局数，比可观测宇宙里的原子还多。" },
        { en: "The fastest possible checkmate takes only two moves.", "zh-tw": "最快的將死只要兩步。", "zh-hk": "最快嘅將死只需要兩步。", "zh-cn": "最快的将死只要两步。" }
      ], lie: 0,
      why: { en: "It began as a vizier that shuffled one square diagonally, and only became the strongest piece in Europe around the 15th century.", "zh-tw": "它原本是只能斜走一格的大臣，直到十五世紀左右在歐洲才變成最強的棋子。", "zh-hk": "佢原本係只可以斜行一格嘅大臣，直到十五世紀左右喺歐洲先變成最勁嘅棋子。", "zh-cn": "它原本是只能斜走一格的大臣，直到十五世纪左右在欧洲才变成最强的棋子。" } },

    { topic: { en: "Lightning", "zh-tw": "閃電", "zh-hk": "閃電", "zh-cn": "闪电" },
      s: [
        { en: "A lightning bolt can be five times hotter than the surface of the Sun.", "zh-tw": "一道閃電的溫度可以是太陽表面的五倍。", "zh-hk": "一道閃電嘅溫度可以係太陽表面嘅五倍。", "zh-cn": "一道闪电的温度可以是太阳表面的五倍。" },
        { en: "Lightning never strikes the same place twice.", "zh-tw": "閃電絕不會打中同一個地方兩次。", "zh-hk": "閃電永遠唔會劈中同一個地方兩次。", "zh-cn": "闪电绝不会击中同一个地方两次。" },
        { en: "Thunder is the sound of air expanding explosively around the bolt.", "zh-tw": "雷聲其實是閃電周圍的空氣瞬間爆炸性膨脹的聲音。", "zh-hk": "行雷嘅聲其實係閃電周圍啲空氣一瞬間爆炸性膨脹嘅聲。", "zh-cn": "雷声其实是闪电周围的空气瞬间爆炸性膨胀的声音。" }
      ], lie: 1,
      why: { en: "Tall structures are hit again and again. The Empire State Building takes around twenty strikes a year.", "zh-tw": "高的建築會被反覆擊中，帝國大廈一年大約會被打中二十次。", "zh-hk": "高嘅建築會俾人劈完又劈，帝國大廈一年大概俾閃電劈中二十次。", "zh-cn": "高的建筑会被反复击中，帝国大厦一年大约会被击中二十次。" } },

    { topic: { en: "Cats", "zh-tw": "貓", "zh-hk": "貓", "zh-cn": "猫" },
      s: [
        { en: "A cat's nose print is as unique as a human fingerprint.", "zh-tw": "貓的鼻紋和人的指紋一樣，每一隻都不同。", "zh-hk": "貓嘅鼻紋同人嘅指紋一樣，每隻都唔同。", "zh-cn": "猫的鼻纹和人的指纹一样，每一只都不同。" },
        { en: "Cats cannot taste sweetness at all.", "zh-tw": "貓完全嘗不出甜味。", "zh-hk": "貓完全食唔出甜味。", "zh-cn": "猫完全尝不出甜味。" },
        { en: "Cats always land on their feet, so a fall can never hurt them.", "zh-tw": "貓一定會四腳著地，所以摔下來永遠不會受傷。", "zh-hk": "貓一定四隻腳落地，所以跌落嚟永遠都唔會受傷。", "zh-cn": "猫一定会四脚着地，所以摔下来永远不会受伤。" }
      ], lie: 2,
      why: { en: "They right themselves well, but falls still break bones — vets even have a name for it: high-rise syndrome.", "zh-tw": "牠們翻身的本事很好，但摔下來還是會骨折，獸醫甚至有專門的名字：高樓症候群。", "zh-hk": "佢哋轉身嘅本事係好好，但跌落嚟一樣會斷骨，獸醫仲有個專門名叫高樓症候群。", "zh-cn": "它们翻身的本事很好，但摔下来还是会骨折，兽医甚至有专门的名字：高楼综合征。" } },

    { topic: { en: "The Titanic", "zh-tw": "鐵達尼號", "zh-hk": "鐵達尼號", "zh-cn": "泰坦尼克号" },
      s: [
        { en: "The Titanic sank on her way home from New York.", "zh-tw": "鐵達尼號是在從紐約回程的途中沉沒的。", "zh-hk": "鐵達尼號係喺紐約返嚟嘅途中沉咗。", "zh-cn": "泰坦尼克号是在从纽约回程的途中沉没的。" },
        { en: "She carried lifeboat seats for only about half the people on board.", "zh-tw": "船上的救生艇只夠大約一半的人使用。", "zh-hk": "船上嘅救生艇只夠大概一半人用。", "zh-cn": "船上的救生艇只够大约一半的人使用。" },
        { en: "The wreck was not found until 1985, seventy-three years after she sank.", "zh-tw": "沉船殘骸直到 1985 年才被找到，距離沉沒已經七十三年。", "zh-hk": "沉船殘骸要到 1985 年先搵到，距離沉沒已經七十三年。", "zh-cn": "沉船残骸直到 1985 年才被找到，距离沉没已经七十三年。" }
      ], lie: 0,
      why: { en: "It was the maiden voyage, sailing from Southampton towards New York. The ship never arrived.", "zh-tw": "那是首航，從南安普敦出發前往紐約，船從來沒有抵達。", "zh-hk": "嗰次係首航，由南安普敦出發去紐約，隻船從來冇到過。", "zh-cn": "那是首航，从南安普敦出发前往纽约，船从来没有抵达。" } },

    { topic: { en: "Bamboo", "zh-tw": "竹子", "zh-hk": "竹", "zh-cn": "竹子" },
      s: [
        { en: "Some bamboo can grow almost a metre in a single day.", "zh-tw": "有些竹子一天可以長高將近一公尺。", "zh-hk": "有啲竹一日可以生高差唔多一米。", "zh-cn": "有些竹子一天可以长高将近一米。" },
        { en: "Bamboo flowers every year, like most other grasses.", "zh-tw": "竹子和大多數的草一樣，每年都會開花。", "zh-hk": "竹同大部分草一樣，每年都會開花。", "zh-cn": "竹子和大多数的草一样，每年都会开花。" },
        { en: "Bamboo is a grass, not a tree.", "zh-tw": "竹子是草，不是樹。", "zh-hk": "竹係草，唔係樹。", "zh-cn": "竹子是草，不是树。" }
      ], lie: 1,
      why: { en: "Many species flower just once in several decades — and then nearly every plant of that species flowers at the same time, worldwide.", "zh-tw": "很多竹種幾十年才開一次花，而且開的時候，全世界同種的竹會幾乎同時開。", "zh-hk": "好多竹種要幾十年先開一次花，而且開嗰陣，全世界同種嘅竹會差唔多一齊開。", "zh-cn": "很多竹种几十年才开一次花，而且开的时候，全世界同种的竹会几乎同时开。" } },

    { topic: { en: "Blood", "zh-tw": "血液", "zh-hk": "血", "zh-cn": "血液" },
      s: [
        { en: "Blood is blue inside your veins and turns red only when it meets the air.", "zh-tw": "血在靜脈裡是藍色的，碰到空氣才變紅。", "zh-hk": "血喺靜脈裡面係藍色，掂到空氣先變紅。", "zh-cn": "血在静脉里是蓝色的，碰到空气才变红。" },
        { en: "Laid end to end, your blood vessels would wrap around the Earth about twice.", "zh-tw": "把全身的血管接起來，大約可以繞地球兩圈。", "zh-hk": "將全身嘅血管駁埋一齊，大概可以繞地球兩個圈。", "zh-cn": "把全身的血管接起来，大约可以绕地球两圈。" },
        { en: "Blood makes up about seven per cent of your body weight.", "zh-tw": "血液大約佔體重的百分之七。", "zh-hk": "血大概佔體重百分之七。", "zh-cn": "血液大约占体重的百分之七。" }
      ], lie: 0,
      why: { en: "Blood is always red. Veins look blue because of the way skin scatters light.", "zh-tw": "血永遠是紅色的。靜脈看起來偏藍，是皮膚散射光線造成的錯覺。", "zh-hk": "血永遠都係紅色。靜脈睇落偏藍，係皮膚散射光線造成嘅錯覺。", "zh-cn": "血永远是红色的。静脉看起来偏蓝，是皮肤散射光线造成的错觉。" } },

    { topic: { en: "Iceland", "zh-tw": "冰島", "zh-hk": "冰島", "zh-cn": "冰岛" },
      s: [
        { en: "Iceland has no mosquitoes.", "zh-tw": "冰島沒有蚊子。", "zh-hk": "冰島冇蚊。", "zh-cn": "冰岛没有蚊子。" },
        { en: "Almost all of Iceland's electricity comes from renewable sources.", "zh-tw": "冰島幾乎全部的電力都來自再生能源。", "zh-hk": "冰島幾乎全部電力都係嚟自可再生能源。", "zh-cn": "冰岛几乎全部的电力都来自可再生能源。" },
        { en: "Iceland is covered by more ice than Greenland is.", "zh-tw": "冰島被冰覆蓋的面積比格陵蘭還大。", "zh-hk": "冰島俾冰蓋住嘅面積仲大過格陵蘭。", "zh-cn": "冰岛被冰覆盖的面积比格陵兰还大。" }
      ], lie: 2,
      why: { en: "Greenland is far icier: roughly 80% of it sits under ice, against about a tenth of Iceland. The names are the wrong way round.", "zh-tw": "格陵蘭冰得多，大約八成被冰覆蓋，冰島只有大約一成。這兩個名字剛好反了。", "zh-hk": "格陵蘭冰好多，大概八成俾冰蓋住，冰島得大概一成。呢兩個名啱啱調轉咗。", "zh-cn": "格陵兰冰得多，大约八成被冰覆盖，冰岛只有大约一成。这两个名字刚好反了。" } },

    { topic: { en: "Chocolate", "zh-tw": "巧克力", "zh-hk": "朱古力", "zh-cn": "巧克力" },
      s: [
        { en: "Chocolate is dangerous for dogs because they break down theobromine very slowly.", "zh-tw": "巧克力對狗有害，因為狗分解可可鹼的速度非常慢。", "zh-hk": "朱古力對狗仔好危險，因為狗分解可可鹼嘅速度好慢。", "zh-cn": "巧克力对狗有害，因为狗分解可可碱的速度非常慢。" },
        { en: "White chocolate is made from the same cocoa solids as dark chocolate.", "zh-tw": "白巧克力和黑巧克力用的是同樣的可可固形物。", "zh-hk": "白朱古力同黑朱古力用嘅係同樣嘅可可固形物。", "zh-cn": "白巧克力和黑巧克力用的是同样的可可固形物。" },
        { en: "Cocoa beans were once used as money by the Maya and the Aztecs.", "zh-tw": "可可豆曾經被馬雅人和阿茲特克人當成貨幣使用。", "zh-hk": "可可豆以前俾馬雅人同阿茲特克人當錢用。", "zh-cn": "可可豆曾经被玛雅人和阿兹特克人当成货币使用。" }
      ], lie: 1,
      why: { en: "White chocolate has cocoa butter but no cocoa solids at all — which is exactly why it is not brown.", "zh-tw": "白巧克力只有可可脂，完全沒有可可固形物，這正是它不是褐色的原因。", "zh-hk": "白朱古力只有可可脂，完全冇可可固形物，正正就係佢唔係啡色嘅原因。", "zh-cn": "白巧克力只有可可脂，完全没有可可固形物，这正是它不是褐色的原因。" } },

    { topic: { en: "Elephants", "zh-tw": "大象", "zh-hk": "大象", "zh-cn": "大象" },
      s: [
        { en: "An elephant's trunk contains no bone at all, but tens of thousands of muscle units.", "zh-tw": "大象的鼻子裡完全沒有骨頭，卻有好幾萬束肌肉。", "zh-hk": "大象個鼻入面完全冇骨，但係有幾萬束肌肉。", "zh-cn": "大象的鼻子里完全没有骨头，却有好几万束肌肉。" },
        { en: "Elephants can pick up calls travelling through the ground with their feet.", "zh-tw": "大象可以用腳感覺到從地面傳來的叫聲。", "zh-hk": "大象可以用腳感覺到由地面傳嚟嘅叫聲。", "zh-cn": "大象可以用脚感觉到从地面传来的叫声。" },
        { en: "Elephants are terrified of mice.", "zh-tw": "大象非常怕老鼠。", "zh-hk": "大象好驚老鼠。", "zh-cn": "大象非常怕老鼠。" }
      ], lie: 2,
      why: { en: "Folklore, not biology. In controlled tests elephants react to sudden movement, not to mice as such.", "zh-tw": "這是民間傳說，不是生物學。控制實驗顯示，大象反應的是突然的動作，而不是老鼠本身。", "zh-hk": "呢個係民間傳說，唔係生物學。控制實驗顯示，大象反應嘅係突然嘅郁動，而唔係老鼠本身。", "zh-cn": "这是民间传说，不是生物学。控制实验显示，大象反应的是突然的动作，而不是老鼠本身。" } },

    { topic: { en: "Mount Everest", "zh-tw": "聖母峰", "zh-hk": "珠穆朗瑪峰", "zh-cn": "珠穆朗玛峰" },
      s: [
        { en: "Everest's summit is the point on Earth farthest from the planet's centre.", "zh-tw": "聖母峰的峰頂是地球上離地心最遠的一點。", "zh-hk": "珠穆朗瑪峰嘅峰頂係地球上離地心最遠嘅一點。", "zh-cn": "珠穆朗玛峰的峰顶是地球上离地心最远的一点。" },
        { en: "Everest grows a few millimetres every year, as India pushes into Asia.", "zh-tw": "因為印度板塊持續擠壓亞洲，聖母峰每年都會長高幾公釐。", "zh-hk": "因為印度板塊不停擠壓亞洲，珠穆朗瑪峰每年都會高幾毫米。", "zh-cn": "因为印度板块持续挤压亚洲，珠穆朗玛峰每年都会长高几毫米。" },
        { en: "Measured from its own base, Mauna Kea in Hawaii is taller than Everest.", "zh-tw": "如果從山腳量起，夏威夷的毛納基山比聖母峰還高。", "zh-hk": "如果由山腳度起，夏威夷嘅毛納基山仲高過珠穆朗瑪峰。", "zh-cn": "如果从山脚量起，夏威夷的冒纳凯阿山比珠穆朗玛峰还高。" }
      ], lie: 0,
      why: { en: "That is Chimborazo in Ecuador. The Earth bulges at the equator, which pushes its summit farther out.", "zh-tw": "那是厄瓜多的欽波拉索山。地球在赤道附近鼓起來，把它的峰頂推得更遠。", "zh-hk": "嗰個係厄瓜多爾嘅欽波拉索山。地球喺赤道附近脹起咗，將佢個峰頂推得更遠。", "zh-cn": "那是厄瓜多尔的钦博拉索山。地球在赤道附近鼓起来，把它的峰顶推得更远。" } },

    { topic: { en: "Goldfish", "zh-tw": "金魚", "zh-hk": "金魚", "zh-cn": "金鱼" },
      s: [
        { en: "A goldfish's memory lasts only a few seconds.", "zh-tw": "金魚的記憶只能維持幾秒鐘。", "zh-hk": "金魚嘅記憶只係得幾秒鐘。", "zh-cn": "金鱼的记忆只能维持几秒钟。" },
        { en: "Goldfish can see some colours humans cannot, including ultraviolet light.", "zh-tw": "金魚看得到一些人類看不到的顏色，包括紫外光。", "zh-hk": "金魚睇到一啲人類睇唔到嘅顏色，包括紫外光。", "zh-cn": "金鱼能看到一些人类看不到的颜色，包括紫外光。" },
        { en: "Kept in a pond, a goldfish can grow well past thirty centimetres.", "zh-tw": "養在池塘裡，金魚可以長到超過三十公分。", "zh-hk": "養喺池塘度，金魚可以長到超過三十厘米。", "zh-cn": "养在池塘里，金鱼能长到超过三十厘米。" }
      ], lie: 0,
      why: { en: "Goldfish remember for months — they can be trained to react to sounds and even push levers for food.", "zh-tw": "金魚的記憶其實有好幾個月，牠們能被訓練成一聽到聲音就有反應，甚至會按壓桿子換食物。", "zh-hk": "金魚嘅記憶其實有好幾個月，佢哋可以訓練到一聽到聲就有反應，甚至識撳桿嚟換嘢食。", "zh-cn": "金鱼的记忆其实有好几个月，它们能被训练成一听到声音就有反应，甚至会按压杆子换吃的。" } },

    { topic: { en: "Bats", "zh-tw": "蝙蝠", "zh-hk": "蝙蝠", "zh-cn": "蝙蝠" },
      s: [
        { en: "Bats are the only mammals that can truly fly.", "zh-tw": "蝙蝠是唯一真正會飛的哺乳類動物。", "zh-hk": "蝙蝠係唯一真正識飛嘅哺乳類動物。", "zh-cn": "蝙蝠是唯一真正会飞的哺乳动物。" },
        { en: "Bats are blind, which is why they rely on sound to get around.", "zh-tw": "蝙蝠是瞎的，所以要靠聲音來認路。", "zh-hk": "蝙蝠係盲嘅，所以要靠聲音認路。", "zh-cn": "蝙蝠是瞎的，所以要靠声音来认路。" },
        { en: "Many bats find insects in the dark by listening to their own echoes.", "zh-tw": "很多蝙蝠靠聽自己發出的回音，在黑暗中找到昆蟲。", "zh-hk": "好多蝙蝠靠聽自己發出嘅回音，喺黑暗入面搵到昆蟲。", "zh-cn": "很多蝙蝠靠听自己发出的回音，在黑暗中找到昆虫。" }
      ], lie: 1,
      why: { en: "'Blind as a bat' is a myth — every bat can see, and some see very well. Echolocation is an extra sense, not a replacement.", "zh-tw": "「瞎得像蝙蝠」只是迷思，每一種蝙蝠都看得見，有些還看得很清楚。回聲定位是額外的一種感官，不是替代品。", "zh-hk": "「盲到好似蝙蝠」只係傳言，每一種蝙蝠都睇到嘢，有啲仲睇得好清楚。回聲定位係多咗嘅一種感官，唔係代替品。", "zh-cn": "“瞎得像蝙蝠”只是个说法，每一种蝙蝠都看得见，有些还看得很清楚。回声定位是额外的一种感官，不是替代品。" } },

    { topic: { en: "Dogs", "zh-tw": "狗", "zh-hk": "狗", "zh-cn": "狗" },
      s: [
        { en: "A dog's sense of smell is tens of thousands of times sharper than a human's.", "zh-tw": "狗的嗅覺比人類靈敏幾萬倍。", "zh-hk": "狗嘅嗅覺比人類靈敏幾萬倍。", "zh-cn": "狗的嗅觉比人类灵敏几万倍。" },
        { en: "A dog's nose print is unique, a bit like a human fingerprint.", "zh-tw": "狗的鼻紋是獨一無二的，有點像人的指紋。", "zh-hk": "狗嘅鼻紋係獨一無二嘅，有啲似人嘅指紋。", "zh-cn": "狗的鼻纹是独一无二的，有点像人的指纹。" },
        { en: "Dogs see the world only in black and white.", "zh-tw": "狗眼中的世界只有黑與白。", "zh-hk": "狗眼中嘅世界只有黑同白。", "zh-cn": "狗眼中的世界只有黑和白。" }
      ], lie: 2,
      why: { en: "Dogs are not colourblind — they see blues and yellows well, they just cannot tell red from green.", "zh-tw": "狗不是色盲，牠們看得清藍色和黃色，只是分不出紅色和綠色。", "zh-hk": "狗唔係色盲，佢哋睇得清藍色同黃色，只係分唔出紅色同綠色。", "zh-cn": "狗不是色盲，它们看得清蓝色和黄色，只是分不出红色和绿色。" } },

    { topic: { en: "Chameleons", "zh-tw": "變色龍", "zh-hk": "變色龍", "zh-cn": "变色龙" },
      s: [
        { en: "A chameleon can aim its two eyes in different directions at the same time.", "zh-tw": "變色龍可以同時把兩隻眼睛看向不同的方向。", "zh-hk": "變色龍可以同一時間望兩隻眼去唔同方向。", "zh-cn": "变色龙可以同时让两只眼睛看向不同的方向。" },
        { en: "A chameleon changes colour mainly to blend into its background.", "zh-tw": "變色龍變色主要是為了融入背景。", "zh-hk": "變色龍變色主要係為咗融入背景。", "zh-cn": "变色龙变色主要是为了融入背景。" },
        { en: "A chameleon's tongue can be longer than its own body.", "zh-tw": "變色龍的舌頭可以比自己的身體還長。", "zh-hk": "變色龍條脷可以比自己個身仲長。", "zh-cn": "变色龙的舌头可以比自己的身体还长。" }
      ], lie: 1,
      why: { en: "Colour change is mostly about temperature, mood and signalling to other chameleons — camouflage is only a small part.", "zh-tw": "變色其實主要跟溫度、情緒和向其他變色龍傳達訊息有關，偽裝只佔很小一部分。", "zh-hk": "變色其實主要係同溫度、情緒同埋向其他變色龍傳訊息有關，偽裝只係好細部分。", "zh-cn": "变色其实主要跟温度、情绪和向其他变色龙传递信息有关，伪装只占很小一部分。" } },

    { topic: { en: "Camels", "zh-tw": "駱駝", "zh-hk": "駱駝", "zh-cn": "骆驼" },
      s: [
        { en: "A camel's hump is a tank that stores water for the desert.", "zh-tw": "駱駝的駝峰是一個儲水槽，替沙漠之旅存水。", "zh-hk": "駱駝個駝峰係一個儲水缸，幫沙漠之旅存水。", "zh-cn": "骆驼的驼峰是一个储水箱，替沙漠之旅存水。" },
        { en: "A thirsty camel can drink over 100 litres of water in a few minutes.", "zh-tw": "口渴的駱駝可以在幾分鐘內喝下超過一百公升的水。", "zh-hk": "口渴嘅駱駝可以喺幾分鐘之內飲超過一百公升水。", "zh-cn": "口渴的骆驼可以在几分钟内喝下超过一百升水。" },
        { en: "A camel has a third, clear eyelid that wipes sand away like a windscreen wiper.", "zh-tw": "駱駝有第三片透明的眼瞼，可以像雨刷一樣把沙子撥開。", "zh-hk": "駱駝有第三塊透明嘅眼皮，可以好似水撥噉將啲沙撥開。", "zh-cn": "骆驼有第三片透明的眼睑，可以像雨刷一样把沙子拨开。" }
      ], lie: 0,
      why: { en: "The hump stores fat, not water. Breaking that fat down does release a little water, but there is no water tank inside.", "zh-tw": "駝峰儲的是脂肪，不是水。分解脂肪的確會產生一點水，但裡面並沒有水槽。", "zh-hk": "駝峰儲嘅係脂肪，唔係水。分解脂肪的確會出返少少水，但入面根本冇水缸。", "zh-cn": "驼峰储的是脂肪，不是水。分解脂肪的确会产生一点水，但里面并没有水箱。" } },

    { topic: { en: "Ostriches", "zh-tw": "鴕鳥", "zh-hk": "鴕鳥", "zh-cn": "鸵鸟" },
      s: [
        { en: "The ostrich is the largest living bird on Earth.", "zh-tw": "鴕鳥是地球上現存最大的鳥。", "zh-hk": "鴕鳥係地球上而家最大隻嘅雀。", "zh-cn": "鸵鸟是地球上现存最大的鸟。" },
        { en: "Over a long distance, an ostrich can outrun a racehorse.", "zh-tw": "在長距離的比賽裡，鴕鳥可以跑贏賽馬。", "zh-hk": "喺長距離嘅比賽入面，鴕鳥可以跑贏賽馬。", "zh-cn": "在长距离的比赛里，鸵鸟可以跑赢赛马。" },
        { en: "When it is scared, an ostrich buries its head in the sand.", "zh-tw": "鴕鳥受到驚嚇時，會把頭埋進沙子裡。", "zh-hk": "鴕鳥俾嘢嚇親嗰陣，會將個頭埋入沙度。", "zh-cn": "鸵鸟受到惊吓时，会把头埋进沙子里。" }
      ], lie: 2,
      why: { en: "Ostriches never bury their heads — they lower them to the ground to turn their eggs or to feed, and from far away it just looks that way.", "zh-tw": "鴕鳥從來不會把頭埋進沙裡，牠們是把頭低到地面翻蛋或覓食，遠遠看過去才像是埋起來。", "zh-hk": "鴕鳥從來都唔會將個頭埋入沙，佢哋係將個頭放低到地面去翻蛋或者搵嘢食，遠遠望過去先似埋咗噉。", "zh-cn": "鸵鸟从来不会把头埋进沙里，它们是把头低到地面翻蛋或觅食，远远看过去才像是埋起来。" } },

    { topic: { en: "Vikings", "zh-tw": "維京人", "zh-hk": "維京人", "zh-cn": "维京人" },
      s: [
        { en: "Viking warriors went into battle wearing helmets with horns.", "zh-tw": "維京戰士上戰場時戴著有角的頭盔。", "zh-hk": "維京戰士上戰場嗰陣戴住有角嘅頭盔。", "zh-cn": "维京战士上战场时戴着有角的头盔。" },
        { en: "Vikings reached North America around 500 years before Columbus.", "zh-tw": "維京人比哥倫布早大約五百年就抵達了北美洲。", "zh-hk": "維京人比哥倫布早大約五百年就到咗北美洲。", "zh-cn": "维京人比哥伦布早大约五百年就抵达了北美洲。" },
        { en: "Vikings settled Iceland and held open-air assemblies to make decisions.", "zh-tw": "維京人在冰島定居，還會召開露天集會來做決定。", "zh-hk": "維京人喺冰島定居，仲會開露天大會嚟做決定。", "zh-cn": "维京人在冰岛定居，还会召开露天集会来做决定。" }
      ], lie: 0,
      why: { en: "No horned Viking helmet has ever been dug up. The horned image came from 19th-century opera costumes.", "zh-tw": "從來沒有人挖出過有角的維京頭盔。那個有角的形象是十九世紀歌劇的戲服帶出來的。", "zh-hk": "從來都冇人掘到有角嘅維京頭盔。嗰個有角嘅形象係十九世紀歌劇嘅戲服整出嚟嘅。", "zh-cn": "从来没有人挖出过有角的维京头盔。那个有角的形象是十九世纪歌剧的戏服带出来的。" } },

    { topic: { en: "Bulls", "zh-tw": "公牛", "zh-hk": "公牛", "zh-cn": "公牛" },
      s: [
        { en: "A cow has one stomach with four separate chambers, not four stomachs.", "zh-tw": "牛只有一個胃，裡面分成四個腔室，並不是四個胃。", "zh-hk": "牛只有一個胃，入面分做四個腔，唔係四個胃。", "zh-cn": "牛只有一个胃，里面分成四个腔室，并不是四个胃。" },
        { en: "A bull charges the matador's cape because the colour red enrages it.", "zh-tw": "公牛衝向鬥牛士的布，是因為紅色讓牠抓狂。", "zh-hk": "公牛衝向鬥牛士塊布，係因為紅色激到佢發癲。", "zh-cn": "公牛冲向斗牛士的布，是因为红色让它抓狂。" },
        { en: "Cattle can see nearly all the way around themselves without turning their heads.", "zh-tw": "牛不用轉頭，就能看到自己周圍幾乎一圈的範圍。", "zh-hk": "牛唔使擰頭，就睇到自己周圍差唔多一圈。", "zh-cn": "牛不用转头，就能看到自己周围几乎一圈的范围。" }
      ], lie: 1,
      why: { en: "The bull is chasing the movement of the cape, not its colour — a white cloth waved the same way works just as well.", "zh-tw": "公牛追的是布揮動的動作，不是顏色，換一塊白布同樣揮，效果一樣。", "zh-hk": "公牛追嘅係塊布揈嘅動作，唔係顏色，換塊白布一樣噉揈，效果一樣。", "zh-cn": "公牛追的是布挥动的动作，不是颜色，换一块白布同样挥，效果一样。" } },

    { topic: { en: "Glass", "zh-tw": "玻璃", "zh-hk": "玻璃", "zh-cn": "玻璃" },
      s: [
        { en: "Glass has no orderly crystal structure — its atoms are jumbled like a frozen liquid.", "zh-tw": "玻璃沒有整齊的結晶結構，它的原子像被凍住的液體一樣雜亂排列。", "zh-hk": "玻璃冇整齊嘅結晶結構，佢啲原子好似凍住咗嘅液體噉亂咁排。", "zh-cn": "玻璃没有整齐的结晶结构，它的原子像被冻住的液体一样杂乱排列。" },
        { en: "Old windows are thicker at the bottom because glass slowly flows downward over centuries.", "zh-tw": "舊窗戶下方比較厚，是因為玻璃在幾百年間慢慢往下流。", "zh-hk": "舊窗下面厚啲，係因為玻璃喺幾百年之間慢慢向下流。", "zh-cn": "旧窗户下方比较厚，是因为玻璃在几百年间慢慢往下流。" },
        { en: "Ordinary window glass is made mostly from melted sand.", "zh-tw": "一般的窗玻璃主要是用熔化的沙子做的。", "zh-hk": "普通嘅窗玻璃主要係用熔化咗嘅沙整嘅。", "zh-cn": "一般的窗玻璃主要是用熔化的沙子做的。" }
      ], lie: 1,
      why: { en: "Glass is a solid and does not flow at room temperature. Old panes are uneven because of how they were made, and were often fitted thick-side down.", "zh-tw": "玻璃是固體，在室溫下並不會流動。舊玻璃厚薄不均，是當年製作方式造成的，而且常常被厚的一邊朝下裝上去。", "zh-hk": "玻璃係固體，喺室溫下根本唔會流動。舊玻璃厚薄唔均，係當年整嘅方法搞出嚟嘅，而且好多時都係厚嗰邊向下裝。", "zh-cn": "玻璃是固体，在室温下并不会流动。旧玻璃厚薄不均，是当年制作方式造成的，而且常常被厚的一边朝下装上去。" } },

    { topic: { en: "The Sahara", "zh-tw": "撒哈拉沙漠", "zh-hk": "撒哈拉沙漠", "zh-cn": "撒哈拉沙漠" },
      s: [
        { en: "The Sahara is roughly the size of the whole United States.", "zh-tw": "撒哈拉沙漠的面積差不多跟整個美國一樣大。", "zh-hk": "撒哈拉沙漠嘅面積差唔多同成個美國一樣大。", "zh-cn": "撒哈拉沙漠的面积差不多跟整个美国一样大。" },
        { en: "The Sahara has been dry desert for as long as it has existed.", "zh-tw": "撒哈拉從一開始就是乾燥的沙漠，一直沒變過。", "zh-hk": "撒哈拉由一開始就係乾旱沙漠，一直冇變過。", "zh-cn": "撒哈拉从一开始就是干燥的沙漠，一直没变过。" },
        { en: "On rare days, snow has fallen on the northern edge of the Sahara.", "zh-tw": "在極少數的日子裡，撒哈拉北緣曾經下過雪。", "zh-hk": "喺極少數嘅日子，撒哈拉北邊曾經落過雪。", "zh-cn": "在极少数的日子里，撒哈拉北缘曾经下过雪。" }
      ], lie: 1,
      why: { en: "About 6,000 years ago the Sahara was green — grassland and lakes, with hippos and human settlements. Rock art there still shows people swimming.", "zh-tw": "大約六千年前，撒哈拉還是一片綠地，有草原和湖泊，還有河馬和人的聚落。當地的岩畫到現在還畫著人在游泳。", "zh-hk": "大概六千年前，撒哈拉係一片綠地，有草原同湖泊，仲有河馬同人嘅聚落。當地嘅岩畫到而家仲畫住人喺度游水。", "zh-cn": "大约六千年前，撒哈拉还是一片绿地，有草原和湖泊，还有河马和人的聚落。当地的岩画到现在还画着人在游泳。" } }
,

    { topic: { en: "Napoleon", "zh-tw": "拿破崙", "zh-hk": "拿破崙", "zh-cn": "拿破仑" },
      s: [
        { en: "Napoleon was remarkably short, even for his own time.", "zh-tw": "拿破崙個子非常矮，就算以當時的標準來看也是。", "zh-hk": "拿破崙個子好矮，就算以當時嘅標準嚟睇都係。", "zh-cn": "拿破仑个子非常矮，就算以当时的标准来看也是。" },
        { en: "He crowned himself Emperor rather than let the Pope place the crown.", "zh-tw": "他是自己戴上皇冠稱帝的，而不是讓教宗替他加冕。", "zh-hk": "佢係自己戴上皇冠稱帝嘅，而唔係俾教宗幫佢加冕。", "zh-cn": "他是自己戴上皇冠称帝的，而不是让教皇替他加冕。" },
        { en: "A set of laws still known as the Napoleonic Code carries his name.", "zh-tw": "有一套至今仍叫作《拿破崙法典》的法律以他為名。", "zh-hk": "有一套到而家都仲叫做《拿破崙法典》嘅法律以佢為名。", "zh-cn": "有一套至今仍叫作《拿破仑法典》的法律以他为名。" }
      ], lie: 0,
      why: { en: "He was around average height for a Frenchman of his day. The 'short' image came from British cartoons and a mix-up between French and British inches.", "zh-tw": "他的身高在當時的法國人裡其實很普通。「矮」的形象來自英國的諷刺漫畫，還有法國和英國「吋」單位的混淆。", "zh-hk": "佢嘅身高喺當時嘅法國人裡面其實好普通。「矮」嘅形象嚟自英國嘅諷刺漫畫，仲有法國同英國「吋」單位嘅混淆。", "zh-cn": "他的身高在当时的法国人里其实很普通。“矮”的形象来自英国的讽刺漫画，还有法国和英国“英寸”单位的混淆。" } },

    { topic: { en: "The tongue", "zh-tw": "舌頭", "zh-hk": "脷", "zh-cn": "舌头" },
      s: [
        { en: "Humans have five basic tastes, including a savoury one called umami.", "zh-tw": "人有五種基本味覺，包括一種叫「鮮味」的味道。", "zh-hk": "人有五種基本味覺，包括一種叫「鮮味」嘅味道。", "zh-cn": "人有五种基本味觉，包括一种叫“鲜味”的味道。" },
        { en: "Your taste buds wear out and are replaced roughly every couple of weeks.", "zh-tw": "味蕾會用舊，大約每兩週就會換一批新的。", "zh-hk": "味蕾會用舊，大約每兩個星期就換一批新嘅。", "zh-cn": "味蕾会用旧，大约每两周就会换一批新的。" },
        { en: "Each part of the tongue is wired for one taste — sweet at the tip, bitter at the back.", "zh-tw": "舌頭的每個部位各自負責一種味道，甜在舌尖，苦在舌根。", "zh-hk": "條脷嘅每個部位各自負責一種味道，甜喺脷尖，苦喺脷根。", "zh-cn": "舌头的每个部位各自负责一种味道，甜在舌尖，苦在舌根。" }
      ], lie: 2,
      why: { en: "The 'tongue map' is a textbook mistake. Taste buds all over the tongue can pick up every basic taste.", "zh-tw": "「味覺地圖」是課本上的一個錯誤。整個舌頭上的味蕾都能嚐到每一種基本味道。", "zh-hk": "「味覺地圖」係課本上嘅一個錯誤。成條脷上面嘅味蕾都嚐到每一種基本味道。", "zh-cn": "“味觉地图”是课本上的一个错误。整个舌头上的味蕾都能尝到每一种基本味道。" } },

    { topic: { en: "Hair and nails", "zh-tw": "頭髮和指甲", "zh-hk": "頭髮同指甲", "zh-cn": "头发和指甲" },
      s: [
        { en: "Hair and nails keep growing for a while after a person dies.", "zh-tw": "人死後，頭髮和指甲還會繼續長一段時間。", "zh-hk": "人死咗之後，頭髮同指甲仲會繼續長一排。", "zh-cn": "人死后，头发和指甲还会继续长一段时间。" },
        { en: "Fingernails grow noticeably faster than toenails.", "zh-tw": "手指甲長得明顯比腳趾甲快。", "zh-hk": "手指甲長得明顯快過腳趾甲。", "zh-cn": "手指甲长得明显比脚趾甲快。" },
        { en: "Head hair grows roughly one centimetre a month.", "zh-tw": "頭髮大約每個月長一公分。", "zh-hk": "頭髮大約每個月長一厘米。", "zh-cn": "头发大约每个月长一厘米。" }
      ], lie: 0,
      why: { en: "Growth needs living cells, which stop after death. The skin simply dries and pulls back, so hair and nails only look longer.", "zh-tw": "生長需要活細胞，人一死細胞就停止運作。皮膚只是變乾、往後縮，頭髮和指甲才顯得比較長。", "zh-hk": "生長需要活細胞，人一死細胞就停止運作。皮膚只係變乾、向後縮，頭髮同指甲先顯得長咗。", "zh-cn": "生长需要活细胞，人一死细胞就停止运作。皮肤只是变干、往后缩，头发和指甲才显得比较长。" } },

    { topic: { en: "Chewing gum", "zh-tw": "口香糖", "zh-hk": "香口膠", "zh-cn": "口香糖" },
      s: [
        { en: "The first chewing gums were made from the sap of a tropical tree.", "zh-tw": "最早的口香糖是用一種熱帶樹木的樹汁做的。", "zh-hk": "最早嘅香口膠係用一種熱帶樹木嘅樹汁整嘅。", "zh-cn": "最早的口香糖是用一种热带树木的树汁做的。" },
        { en: "Swallowed gum stays stuck in your stomach for seven years.", "zh-tw": "吞下去的口香糖會在胃裡卡上七年。", "zh-hk": "吞咗落去嘅香口膠會喺個胃度卡足七年。", "zh-cn": "吞下去的口香糖会在胃里卡上七年。" },
        { en: "Chewing gum has been found at archaeological sites thousands of years old.", "zh-tw": "考古學家曾在數千年前的遺址裡找到口香糖。", "zh-hk": "考古學家曾經喺幾千年前嘅遺址度搵到香口膠。", "zh-cn": "考古学家曾在数千年前的遗址里找到口香糖。" }
      ], lie: 1,
      why: { en: "Your body cannot break gum down, but it does not get stuck — it passes through and leaves within a day or two, like anything else.", "zh-tw": "身體無法消化口香糖，但它並不會卡住，會跟其他食物一樣，在一兩天內通過腸道排出。", "zh-hk": "身體消化唔到香口膠，但係佢唔會卡住，會好似其他食物噉，喺一兩日之內通過腸道排出。", "zh-cn": "身体无法消化口香糖，但它并不会卡住，会跟其他食物一样，在一两天内通过肠道排出。" } },

    { topic: { en: "Lemmings", "zh-tw": "旅鼠", "zh-hk": "旅鼠", "zh-cn": "旅鼠" },
      s: [
        { en: "Lemmings deliberately leap off cliffs together in mass suicides.", "zh-tw": "旅鼠會集體故意跳下懸崖自殺。", "zh-hk": "旅鼠會集體故意跳落懸崖自殺。", "zh-cn": "旅鼠会集体故意跳下悬崖自杀。" },
        { en: "Lemming populations boom and crash dramatically from year to year.", "zh-tw": "旅鼠的數量會年年大起大落。", "zh-hk": "旅鼠嘅數量會年年大起大落。", "zh-cn": "旅鼠的数量会年年大起大落。" },
        { en: "During a population boom, migrating lemmings sometimes drown trying to cross water.", "zh-tw": "在數量暴增時，遷徙的旅鼠有時會在渡水時溺死。", "zh-hk": "喺數量暴增嗰陣，遷徙嘅旅鼠有時會喺渡水嗰陣浸死。", "zh-cn": "在数量暴增时，迁徙的旅鼠有时会在渡水时淹死。" }
      ], lie: 0,
      why: { en: "Lemmings do not commit suicide. The myth was cemented by a 1958 nature film that pushed the animals off a cliff for the camera.", "zh-tw": "旅鼠並不會自殺。這個迷思是被一部 1958 年的自然紀錄片坐實的，那部片為了拍攝把旅鼠推下懸崖。", "zh-hk": "旅鼠並唔會自殺。呢個傳言係俾一套 1958 年嘅自然紀錄片坐實嘅，嗰套片為咗影相將旅鼠推落懸崖。", "zh-cn": "旅鼠并不会自杀。这个说法是被一部 1958 年的自然纪录片坐实的，那部片为了拍摄把旅鼠推下悬崖。" } },

    { topic: { en: "The seasons", "zh-tw": "四季", "zh-hk": "四季", "zh-cn": "四季" },
      s: [
        { en: "The summer solstice is the longest day of the year.", "zh-tw": "夏至是一年裡白天最長的一天。", "zh-hk": "夏至係一年之中日頭最長嘅一日。", "zh-cn": "夏至是一年里白天最长的一天。" },
        { en: "Ancient monuments like Stonehenge line up with the sunrise on the solstice.", "zh-tw": "巨石陣這類古代遺跡，會對準至日的日出方向。", "zh-hk": "好似巨石陣噉嘅古代遺跡，會對正至日嘅日出方向。", "zh-cn": "巨石阵这类古代遗迹，会对准至日的日出方向。" },
        { en: "Summer comes because Earth's orbit carries it much closer to the Sun.", "zh-tw": "夏天之所以來，是因為地球的軌道把它帶到離太陽近得多的地方。", "zh-hk": "夏天之所以嚟，係因為地球嘅軌道將佢帶到離太陽近好多嘅地方。", "zh-cn": "夏天之所以来，是因为地球的轨道把它带到离太阳近得多的地方。" }
      ], lie: 2,
      why: { en: "Seasons come from the tilt of Earth's axis, not its distance from the Sun. Earth is in fact nearest the Sun during the northern winter.", "zh-tw": "四季來自地軸的傾斜，而不是地球離太陽的遠近。事實上，地球在北半球的冬天離太陽最近。", "zh-hk": "四季係嚟自地軸嘅傾斜，唔係地球離太陽嘅遠近。其實地球喺北半球嘅冬天離太陽最近。", "zh-cn": "四季来自地轴的倾斜，而不是地球离太阳的远近。事实上，地球在北半球的冬天离太阳最近。" } },

    { topic: { en: "Diamonds", "zh-tw": "鑽石", "zh-hk": "鑽石", "zh-cn": "钻石" },
      s: [
        { en: "A diamond is pure carbon — the same element as the graphite in a pencil.", "zh-tw": "鑽石是純碳，和鉛筆芯裡的石墨是同一種元素。", "zh-hk": "鑽石係純碳，同鉛筆芯入面嘅石墨係同一種元素。", "zh-cn": "钻石是纯碳，和铅笔芯里的石墨是同一种元素。" },
        { en: "The word 'carat' comes from carob seeds, once used to balance scales.", "zh-tw": "克拉這個字來自角豆的種子，古時候被拿來當秤重的砝碼。", "zh-hk": "克拉呢個字係嚟自角豆嘅種子，以前俾人攞嚟做秤重嘅砝碼。", "zh-cn": "克拉这个词来自角豆的种子，古时候被拿来当秤重的砝码。" },
        { en: "Diamonds form from lumps of coal squeezed hard enough over millions of years.", "zh-tw": "鑽石是煤塊經過數百萬年、被壓得夠緊而形成的。", "zh-hk": "鑽石係一嚿嚿煤，經過幾百萬年、俾壓得夠緊而形成嘅。", "zh-cn": "钻石是煤块经过数百万年、被压得够紧而形成的。" }
      ], lie: 2,
      why: { en: "Most diamonds are older than the first land plants, so coal was never there to make them. They crystallise from carbon deep in the mantle and ride up in volcanic rock.", "zh-tw": "大多數鑽石比最早的陸生植物還要古老，所以根本沒有煤可以拿來造它們。它們是地函深處的碳結晶而成，再隨火山岩上升。", "zh-hk": "大多數鑽石比最早嘅陸生植物仲要古老，所以根本冇煤可以攞嚟造佢哋。佢哋係喺地幔深處由碳結晶而成，再隨火山岩升上嚟。", "zh-cn": "大多数钻石比最早的陆生植物还要古老，所以根本没有煤可以拿来造它们。它们是地幔深处的碳结晶而成，再随火山岩上升。" } },

    { topic: { en: "Wolves", "zh-tw": "狼", "zh-hk": "狼", "zh-cn": "狼" },
      s: [
        { en: "Wolves can hear another wolf's howl from kilometres away.", "zh-tw": "狼可以聽到幾公里外另一隻狼的嚎叫。", "zh-hk": "狼可以聽到幾公里外另一隻狼嘅嚎叫。", "zh-cn": "狼可以听到几公里外另一只狼的嚎叫。" },
        { en: "Wolves are the largest wild members of the dog family.", "zh-tw": "狼是犬科動物裡體型最大的野生成員。", "zh-hk": "狼係犬科動物入面體型最大嘅野生成員。", "zh-cn": "狼是犬科动物里体型最大的野生成员。" },
        { en: "A wild wolf pack is ruled by an 'alpha' that fights its way to the top.", "zh-tw": "野生的狼群由一隻靠打鬥爬到最高位的『頭狼』統治。", "zh-hk": "野生嘅狼群係由一隻靠打交爬到最高位嘅『頭狼』話事。", "zh-cn": "野生的狼群由一只靠打斗爬到最高位的『头狼』统治。" }
      ], lie: 2,
      why: { en: "The 'alpha' idea came from unrelated wolves penned together. A wild pack is really a family led by the parents — and the biologist who spread the term later asked people to drop it.", "zh-tw": "『頭狼』這個說法來自把互不相干的狼關在一起的觀察。野外的狼群其實是一個由父母帶領的家庭，而推廣這個詞的生物學家後來還請大家別再用它。", "zh-hk": "『頭狼』呢個講法係嚟自將啲毫無關係嘅狼困埋一齊嘅觀察。野外嘅狼群其實係一個由父母帶領嘅家庭，而當年推廣呢個詞嘅生物學家後嚟仲叫大家唔好再用。", "zh-cn": "『头狼』这个说法来自把互不相干的狼关在一起的观察。野外的狼群其实是一个由父母带领的家庭，而推广这个词的生物学家后来还请大家别再用它。" } },

    { topic: { en: "Spinach", "zh-tw": "菠菜", "zh-hk": "菠菜", "zh-cn": "菠菜" },
      s: [
        { en: "Spinach has far more iron than other vegetables, which is what made Popeye strong.", "zh-tw": "菠菜的鐵質遠比其他蔬菜多，這正是大力水手變強壯的原因。", "zh-hk": "菠菜嘅鐵質遠比其他蔬菜多，呢樣正正就係大力水手變強壯嘅原因。", "zh-cn": "菠菜的铁质远比其他蔬菜多，这正是大力水手变强壮的原因。" },
        { en: "Spinach leaves are rich in vitamin K.", "zh-tw": "菠菜葉富含維生素 K。", "zh-hk": "菠菜葉含好多維生素 K。", "zh-cn": "菠菜叶富含维生素 K。" },
        { en: "Spinach is closely related to beetroot and chard.", "zh-tw": "菠菜和甜菜、莙薘菜是近親。", "zh-hk": "菠菜同甜菜、莙薘菜係近親。", "zh-cn": "菠菜和甜菜、牛皮菜是近亲。" }
      ], lie: 0,
      why: { en: "Spinach has an ordinary amount of iron, and the oxalic acid in it blocks much of that iron from being absorbed. The 'super-iron' reputation is a long-standing exaggeration.", "zh-tw": "菠菜的鐵質其實很普通，而且它含的草酸還會擋掉大半的鐵，讓身體吸收不到。所謂『鐵質特別高』是流傳已久的誇大。", "zh-hk": "菠菜嘅鐵質其實好普通，而且佢含嘅草酸仲會擋走大半嘅鐵，令身體吸收唔到。所謂『鐵質特別高』係流傳咗好耐嘅誇大。", "zh-cn": "菠菜的铁质其实很普通，而且它含的草酸还会挡掉大半的铁，让身体吸收不到。所谓『铁质特别高』是流传已久的夸大。" } },

    { topic: { en: "Owls", "zh-tw": "貓頭鷹", "zh-hk": "貓頭鷹", "zh-cn": "猫头鹰" },
      s: [
        { en: "An owl's eyes are fixed in their sockets, so it must turn its head to look around.", "zh-tw": "貓頭鷹的眼睛固定在眼窩裡，所以牠得靠轉頭才能四處看。", "zh-hk": "貓頭鷹嘅眼固定喺眼窩度，所以佢要擰頭先可以周圍望。", "zh-cn": "猫头鹰的眼睛固定在眼窝里，所以它得靠转头才能四处看。" },
        { en: "Many owls can hear a mouse moving under the snow.", "zh-tw": "許多貓頭鷹能聽見老鼠在雪底下移動。", "zh-hk": "好多貓頭鷹聽得到老鼠喺雪底下郁。", "zh-cn": "许多猫头鹰能听见老鼠在雪底下移动。" },
        { en: "An owl can spin its head a full 360 degrees to look behind it.", "zh-tw": "貓頭鷹可以把頭轉整整 360 度，回頭看自己背後。", "zh-hk": "貓頭鷹可以將個頭轉足 360 度，回頭望自己後面。", "zh-cn": "猫头鹰可以把头转整整 360 度，回头看自己背后。" }
      ], lie: 2,
      why: { en: "An owl turns its head about 270 degrees, not the whole way round. Extra bones and roomy blood vessels in its neck let it do this safely.", "zh-tw": "貓頭鷹的頭大約轉 270 度，並不是整整一圈。牠頸子裡多出來的骨頭和寬鬆的血管，讓牠能安全地這麼做。", "zh-hk": "貓頭鷹個頭大約轉 270 度，唔係成個圈。佢條頸多咗嘅骨同埋寬鬆嘅血管，等佢可以安全噉做到。", "zh-cn": "猫头鹰的头大约转 270 度，并不是整整一圈。它脖子里多出来的骨头和宽松的血管，让它能安全地这么做。" } },

    { topic: { en: "Fingerprints", "zh-tw": "指紋", "zh-hk": "指紋", "zh-cn": "指纹" },
      s: [
        { en: "Your fingerprints form before you are born and stay the same for life.", "zh-tw": "指紋在出生前就形成，而且一輩子都不變。", "zh-hk": "指紋喺出世之前就已經形成，而且一世都唔會變。", "zh-cn": "指纹在出生前就形成，而且一辈子都不变。" },
        { en: "Identical twins have identical fingerprints, since they share the same DNA.", "zh-tw": "同卵雙胞胎的指紋一模一樣，因為他們的 DNA 相同。", "zh-hk": "同卵雙胞胎嘅指紋一模一樣，因為佢哋嘅 DNA 相同。", "zh-cn": "同卵双胞胎的指纹一模一样，因为他们的 DNA 相同。" },
        { en: "Koala fingerprints are so like ours they can fool crime scene experts.", "zh-tw": "無尾熊的指紋和人類太像，甚至能騙過鑑識專家。", "zh-hk": "樹熊嘅指紋同人類太似，甚至可以呃到鑑證專家。", "zh-cn": "考拉的指纹和人类太像，甚至能骗过刑侦专家。" }
      ], lie: 1,
      why: { en: "Twins share their DNA, but fingerprints also depend on random conditions in the womb — so even identical twins have different prints.", "zh-tw": "雙胞胎的 DNA 相同，但指紋還取決於子宮裡的隨機條件，所以就連同卵雙胞胎的指紋也不一樣。", "zh-hk": "雙胞胎嘅 DNA 相同，但指紋仲取決於子宮入面嘅隨機條件，所以就算係同卵雙胞胎，指紋都唔一樣。", "zh-cn": "双胞胎的 DNA 相同，但指纹还取决于子宫里的随机条件，所以就连同卵双胞胎的指纹也不一样。" } },

    { topic: { en: "Shaving", "zh-tw": "剃毛", "zh-hk": "剃毛", "zh-cn": "刮毛" },
      s: [
        { en: "Shaving makes hair grow back thicker, darker and faster.", "zh-tw": "把毛剃掉後，長出來的毛會更粗、更黑、也長得更快。", "zh-hk": "剃甩啲毛之後，生返出嚟嘅毛會更粗、更黑、又生得更快。", "zh-cn": "把毛刮掉后，长出来的毛会更粗、更黑、也长得更快。" },
        { en: "Hair on the scalp grows about a centimetre a month.", "zh-tw": "頭髮大約每個月長一公分。", "zh-hk": "頭髮大約每個月長一厘米。", "zh-cn": "头发大约每个月长一厘米。" },
        { en: "Each hair grows for a few years, then rests and falls out.", "zh-tw": "每一根頭髮會長好幾年，然後進入休止期並脫落。", "zh-hk": "每一條頭髮會生好幾年，然後進入休止期就甩咗。", "zh-cn": "每一根头发会长好几年，然后进入休止期并脱落。" }
      ], lie: 0,
      why: { en: "Shaving cuts the hair at its blunt middle, so regrowth feels coarser and looks darker at first — but the rate, colour and thickness do not change.", "zh-tw": "剃毛是把毛從比較粗的中段切斷，所以剛長出來時摸起來較硬、看起來較黑，但生長速度、顏色和粗細其實都沒變。", "zh-hk": "剃毛係喺毛比較粗嘅中段剪斷，所以啱啱生返出嚟嗰陣摸落去硬啲、睇落黑啲，但係生長速度、顏色同粗幼其實都冇變。", "zh-cn": "刮毛是把毛从比较粗的中段切断，所以刚长出来时摸起来较硬、看起来较黑，但生长速度、颜色和粗细其实都没变。" } },

    { topic: { en: "Cracking knuckles", "zh-tw": "折手指", "zh-hk": "拗手指", "zh-cn": "掰手指" },
      s: [
        { en: "The pop you hear is a gas bubble forming and collapsing in the joint fluid.", "zh-tw": "你聽到的『啪』聲，是關節液裡的氣泡形成又破掉的聲音。", "zh-hk": "你聽到嗰下『啪』聲，係關節液入面嘅氣泡形成又爆咗嘅聲。", "zh-cn": "你听到的『啪』声，是关节液里的气泡形成又破掉的声音。" },
        { en: "After cracking a knuckle, you usually cannot crack the same one again for about twenty minutes.", "zh-tw": "折過一根手指後，同一根通常要等大約二十分鐘才能再折響。", "zh-hk": "拗過一隻手指之後，同一隻通常要等大約二十分鐘先可以再拗到響。", "zh-cn": "掰过一根手指后，同一根通常要等大约二十分钟才能再掰响。" },
        { en: "Cracking your knuckles for years gives you arthritis later on.", "zh-tw": "長年折手指，日後會得關節炎。", "zh-hk": "長年拗手指，第日會有關節炎。", "zh-cn": "长年掰手指，日后会得关节炎。" }
      ], lie: 2,
      why: { en: "Long studies — including a doctor who cracked the knuckles of only one hand for decades — found no link to arthritis.", "zh-tw": "長期研究——包括一位幾十年來只折單手手指的醫生——都沒有找到它和關節炎的關聯。", "zh-hk": "長期研究——包括一位幾十年嚟淨係拗一隻手手指嘅醫生——都搵唔到佢同關節炎有關係。", "zh-cn": "长期研究——包括一位几十年来只掰单手手指的医生——都没有找到它和关节炎的关联。" } },

    { topic: { en: "Columbus", "zh-tw": "哥倫布", "zh-hk": "哥倫布", "zh-cn": "哥伦布" },
      s: [
        { en: "Columbus never set foot on the mainland of North America.", "zh-tw": "哥倫布從未踏上過北美洲的大陸。", "zh-hk": "哥倫布從來冇踏上過北美洲嘅大陸。", "zh-cn": "哥伦布从未踏上过北美洲的大陆。" },
        { en: "Columbus set out to prove the Earth was round, against scholars who insisted it was flat.", "zh-tw": "哥倫布出海是為了證明地球是圓的，反駁那些堅稱地球是平的學者。", "zh-hk": "哥倫布出海係為咗證明地球係圓嘅，駁倒嗰啲堅持地球係平嘅學者。", "zh-cn": "哥伦布出海是为了证明地球是圆的，反驳那些坚称地球是平的学者。" },
        { en: "Columbus badly underestimated the size of the Earth, and died believing he had reached Asia.", "zh-tw": "哥倫布嚴重低估了地球的大小，到死都以為自己抵達了亞洲。", "zh-hk": "哥倫布嚴重低估咗地球嘅大細，到死都以為自己去到亞洲。", "zh-cn": "哥伦布严重低估了地球的大小，到死都以为自己抵达了亚洲。" }
      ], lie: 1,
      why: { en: "Educated Europeans had known the Earth was round since the ancient Greeks. The real argument was over its size — and Columbus had it far too small.", "zh-tw": "有學識的歐洲人從古希臘時代就知道地球是圓的。真正的爭論在於它的大小，而哥倫布把它估得太小了。", "zh-hk": "有學識嘅歐洲人由古希臘時代就已經知道地球係圓嘅。真正嘅爭論係佢有幾大，而哥倫布估得太細。", "zh-cn": "有学识的欧洲人从古希腊时代就知道地球是圆的。真正的争论在于它的大小，而哥伦布把它估得太小了。" } },

    { topic: { en: "Stomach ulcers", "zh-tw": "胃潰瘍", "zh-hk": "胃潰瘍", "zh-cn": "胃溃疡" },
      s: [
        { en: "Most stomach ulcers are caused by stress and spicy food.", "zh-tw": "大多數胃潰瘍是壓力和辛辣食物造成的。", "zh-hk": "大多數胃潰瘍係壓力同辛辣食物搞出嚟嘅。", "zh-cn": "大多数胃溃疡是压力和辛辣食物造成的。" },
        { en: "An ulcer is an open sore in the lining of the stomach or gut.", "zh-tw": "潰瘍是胃或腸道內壁上的一個開放性傷口。", "zh-hk": "潰瘍係胃或者腸道內壁上面嘅一個開放性傷口。", "zh-cn": "溃疡是胃或肠道内壁上的一个开放性伤口。" },
        { en: "The real cause of most ulcers was only worked out in the 1980s.", "zh-tw": "大多數潰瘍的真正成因，直到 1980 年代才被查明。", "zh-hk": "大多數潰瘍嘅真正成因，去到 1980 年代先至查得出。", "zh-cn": "大多数溃疡的真正成因，直到 1980 年代才被查明。" }
      ], lie: 0,
      why: { en: "Most ulcers come from the bacterium Helicobacter pylori, or from long use of painkillers like aspirin — not stress. To prove it, one of the two doctors drank a dose of the bacteria himself, and they later won a Nobel Prize.", "zh-tw": "大多數潰瘍來自幽門螺旋桿菌，或是長期服用阿斯匹靈這類止痛藥，而不是壓力。為了證明這一點，兩位醫生中的一位還親自喝下一劑細菌，他們後來因此得了諾貝爾獎。", "zh-hk": "大多數潰瘍係嚟自幽門螺旋菌，又或者長期食阿士匹靈呢類止痛藥，而唔係壓力。為咗證明呢一點，兩位醫生入面有一位仲親自飲咗一劑細菌，佢哋後嚟仲因為噉攞咗諾貝爾獎。", "zh-cn": "大多数溃疡来自幽门螺杆菌，或是长期服用阿司匹林这类止痛药，而不是压力。为了证明这一点，两位医生中的一位还亲自喝下一剂细菌，他们后来因此得了诺贝尔奖。" } },

    { topic: { en: "Dinosaurs", "zh-tw": "恐龍", "zh-hk": "恐龍", "zh-cn": "恐龙" },
      s: [
        { en: "The birds alive today are living dinosaurs.", "zh-tw": "今天還活著的鳥類，其實就是活生生的恐龍。", "zh-hk": "今日仲生存嘅雀仔，其實就係生勾勾嘅恐龍。", "zh-cn": "今天还活着的鸟类，其实就是活生生的恐龙。" },
        { en: "Early humans lived alongside the dinosaurs and hunted them.", "zh-tw": "早期人類曾經和恐龍生活在同一個時代，還會獵捕牠們。", "zh-hk": "早期人類曾經同恐龍喺同一個年代生活，仲會捉佢哋嚟食。", "zh-cn": "早期人类曾经和恐龙生活在同一个时代，还会猎捕它们。" },
        { en: "Tyrannosaurus rex lived closer in time to us than to Stegosaurus.", "zh-tw": "暴龍生活的年代，離我們比離劍龍還要近。", "zh-hk": "暴龍個年代，距離我哋仲近過距離劍龍。", "zh-cn": "霸王龙生活的年代，离我们比离剑龙还要近。" }
      ], lie: 1,
      why: { en: "The last dinosaurs died out about 66 million years ago. The first humans appeared only a few million years ago — tens of millions of years too late to meet one.", "zh-tw": "最後的恐龍大約在六千六百萬年前就滅絕了。最早的人類幾百萬年前才出現，晚了幾千萬年，根本碰不上。", "zh-hk": "最後嘅恐龍大概喺六千六百萬年前就已經絕種。最早嘅人類幾百萬年前先出現，遲咗幾千萬年，根本碰唔到。", "zh-cn": "最后的恐龙大约在六千六百万年前就灭绝了。最早的人类几百万年前才出现，晚了几千万年，根本碰不上。" } },

    { topic: { en: "The Sun", "zh-tw": "太陽", "zh-hk": "太陽", "zh-cn": "太阳" },
      s: [
        { en: "Sunlight takes about eight minutes to reach the Earth.", "zh-tw": "陽光大約要八分鐘才能抵達地球。", "zh-hk": "陽光大概要八分鐘先到得到地球。", "zh-cn": "阳光大约要八分钟才能到达地球。" },
        { en: "The Sun holds more than 99% of all the mass in the Solar System.", "zh-tw": "太陽佔了整個太陽系超過百分之九十九的質量。", "zh-hk": "太陽佔咗成個太陽系超過百分之九十九嘅質量。", "zh-cn": "太阳占了整个太阳系超过百分之九十九的质量。" },
        { en: "The Sun is a giant ball of fire, burning the way a bonfire does.", "zh-tw": "太陽是一顆巨大的火球，燃燒的方式就跟營火一樣。", "zh-hk": "太陽係一個好大嘅火球，燒起上嚟同營火一模一樣。", "zh-cn": "太阳是一颗巨大的火球，燃烧的方式就跟篝火一样。" }
      ], lie: 2,
      why: { en: "The Sun does not burn by fire, which needs oxygen. It shines by nuclear fusion, squeezing hydrogen into helium at its core.", "zh-tw": "太陽並不是靠火在燒，火需要氧氣。它發光靠的是核融合，在核心把氫擠壓成氦。", "zh-hk": "太陽唔係靠火嚟燒，火要有氧氣先得。佢發光係靠核融合，喺核心度將氫擠成氦。", "zh-cn": "太阳并不是靠火在烧，火需要氧气。它发光靠的是核聚变，在核心把氢挤压成氦。" } },

    { topic: { en: "Einstein", "zh-tw": "愛因斯坦", "zh-hk": "愛因斯坦", "zh-cn": "爱因斯坦" },
      s: [
        { en: "Einstein failed mathematics as a schoolboy.", "zh-tw": "愛因斯坦小時候數學不及格。", "zh-hk": "愛因斯坦細個嗰陣數學肥佬。", "zh-cn": "爱因斯坦小时候数学不及格。" },
        { en: "Einstein won his Nobel Prize for the photoelectric effect, not for relativity.", "zh-tw": "愛因斯坦得諾貝爾獎，是因為光電效應，而不是相對論。", "zh-hk": "愛因斯坦攞諾貝爾獎，係因為光電效應，唔係相對論。", "zh-cn": "爱因斯坦得诺贝尔奖，是因为光电效应，而不是相对论。" },
        { en: "Einstein was offered the presidency of Israel, and turned it down.", "zh-tw": "以色列曾邀請愛因斯坦出任總統，被他婉拒了。", "zh-hk": "以色列曾經請愛因斯坦做總統，俾佢推咗。", "zh-cn": "以色列曾邀请爱因斯坦出任总统，被他婉拒了。" }
      ], lie: 0,
      why: { en: "He was strong at maths from an early age. The story likely grew from a misread grading scale, where his top marks looked like low ones.", "zh-tw": "他從小數學就很好。這個說法大概是因為有人看錯了評分制度，把他的高分當成了低分。", "zh-hk": "佢細個數學已經好叻。呢個講法大概係因為有人睇錯咗評分制度，將佢嘅高分當咗做低分。", "zh-cn": "他从小数学就很好。这个说法大概是因为有人看错了评分制度，把他的高分当成了低分。" } },

    { topic: { en: "Water", "zh-tw": "水", "zh-hk": "水", "zh-cn": "水" },
      s: [
        { en: "Water expands when it freezes, which is why ice floats.", "zh-tw": "水結冰時會膨脹，所以冰會浮在水面上。", "zh-hk": "水結冰嗰陣會脹大，所以冰會浮喺水面。", "zh-cn": "水结冰时会膨胀，所以冰会浮在水面上。" },
        { en: "Water is at its densest at about 4°C, not at its freezing point.", "zh-tw": "水在大約攝氏四度時密度最大，而不是在結冰點。", "zh-hk": "水喺大概攝氏四度嗰陣密度最大，唔係喺結冰嗰點。", "zh-cn": "水在大约摄氏四度时密度最大，而不是在结冰点。" },
        { en: "Pure, distilled water is an excellent conductor of electricity.", "zh-tw": "純淨的蒸餾水是很好的導電體。", "zh-hk": "純淨嘅蒸餾水係好好嘅導電體。", "zh-cn": "纯净的蒸馏水是很好的导电体。" }
      ], lie: 2,
      why: { en: "Pure water barely conducts at all. What carries the current in tap or sea water is the dissolved salts, not the water itself.", "zh-tw": "純水幾乎不導電。自來水或海水會導電，靠的是溶在裡面的鹽類，而不是水本身。", "zh-hk": "純水幾乎唔導電。自來水或者海水會導電，係靠溶咗喺入面嘅鹽，唔係水本身。", "zh-cn": "纯水几乎不导电。自来水或海水会导电，靠的是溶在里面的盐类，而不是水本身。" } },

    { topic: { en: "Frogs", "zh-tw": "青蛙", "zh-hk": "青蛙", "zh-cn": "青蛙" },
      s: [
        { en: "A frog can take in oxygen straight through its skin.", "zh-tw": "青蛙可以直接透過皮膚吸收氧氣。", "zh-hk": "青蛙可以直接透過皮膚吸氧氣。", "zh-cn": "青蛙可以直接透过皮肤吸收氧气。" },
        { en: "A frog put in slowly heating water will sit still until it boils.", "zh-tw": "把青蛙放進慢慢加熱的水裡，牠會一動也不動，直到被煮熟。", "zh-hk": "將青蛙放入慢慢加熱嘅水入面，佢會一動都唔動，直到俾人煮熟。", "zh-cn": "把青蛙放进慢慢加热的水里，它会一动也不动，直到被煮熟。" },
        { en: "Frogs' eggs have no shell, so they must be laid in water or damp places.", "zh-tw": "青蛙的卵沒有殼，所以必須產在水裡或潮濕的地方。", "zh-hk": "青蛙嘅卵冇殼，所以要生喺水入面或者潮濕嘅地方。", "zh-cn": "青蛙的卵没有壳，所以必须产在水里或潮湿的地方。" }
      ], lie: 1,
      why: { en: "A real frog notices the heat and jumps out. The 'boiling frog' is a story about people, not a fact about frogs.", "zh-tw": "真正的青蛙一感覺到熱就會跳出來。「溫水煮青蛙」是講人的比喻，不是青蛙的實情。", "zh-hk": "真正嘅青蛙一感覺到熱就會跳返出嚟。「溫水煮青蛙」係講人嘅比喻，唔係青蛙嘅真實情況。", "zh-cn": "真正的青蛙一感觉到热就会跳出来。「温水煮青蛙」是讲人的比喻，不是青蛙的实情。" } },

    { topic: { en: "Carrots", "zh-tw": "紅蘿蔔", "zh-hk": "紅蘿蔔", "zh-cn": "胡萝卜" },
      s: [
        { en: "Eating lots of carrots gives you the power to see in the dark.", "zh-tw": "多吃紅蘿蔔就能擁有在黑暗中看東西的能力。", "zh-hk": "食多啲紅蘿蔔就會識喺黑暗入面睇到嘢。", "zh-cn": "多吃胡萝卜就能拥有在黑暗中看东西的能力。" },
        { en: "Carrots were once mostly purple or yellow, long before the orange kind.", "zh-tw": "在橙色品種出現以前，紅蘿蔔大多是紫色或黃色的。", "zh-hk": "喺橙色品種出現之前，紅蘿蔔大多數係紫色或者黃色。", "zh-cn": "在橙色品种出现以前，胡萝卜大多是紫色或黄色的。" },
        { en: "The body turns the orange pigment in carrots into vitamin A.", "zh-tw": "人體會把紅蘿蔔裡的橙色色素轉化成維生素 A。", "zh-hk": "人體會將紅蘿蔔入面嘅橙色色素轉化做維生素 A。", "zh-cn": "人体会把胡萝卜里的橙色色素转化成维生素 A。" }
      ], lie: 0,
      why: { en: "Carrots support normal eyesight, but they do not grant night vision. The claim was British wartime propaganda to hide the use of radar.", "zh-tw": "紅蘿蔔有助於維持正常視力，但不會讓你有夜視能力。這個說法是英國戰時的宣傳，用來掩飾雷達的使用。", "zh-hk": "紅蘿蔔有助維持正常視力，但唔會俾到你夜視能力。呢個講法係英國打仗嗰陣嘅宣傳，用嚟掩飾佢哋用緊雷達。", "zh-cn": "胡萝卜有助于维持正常视力，但不会让你有夜视能力。这个说法是英国战时的宣传，用来掩饰雷达的使用。" } },

    { topic: { en: "Draining water", "zh-tw": "排水的方向", "zh-hk": "去水嘅方向", "zh-cn": "排水的方向" },
      s: [
        { en: "Large storms really do spin opposite ways in the two hemispheres.", "zh-tw": "大型風暴在南北兩個半球，確實會朝相反的方向旋轉。", "zh-hk": "大型風暴喺南北兩個半球，真係會朝相反嘅方向轉。", "zh-cn": "大型风暴在南北两个半球，确实会朝相反的方向旋转。" },
        { en: "That spin comes from the Coriolis effect, caused by the Earth's turning.", "zh-tw": "這種旋轉來自科氏力，也就是地球自轉造成的效應。", "zh-hk": "呢種轉動係嚟自科氏力，即係地球自轉造成嘅效應。", "zh-cn": "这种旋转来自科氏力，也就是地球自转造成的效应。" },
        { en: "The same effect decides which way the water spins down your sink.", "zh-tw": "同樣的效應也決定了水在你家水槽裡是往哪個方向轉著流下去的。", "zh-hk": "同一個效應都決定咗水喺你屋企個星盆度係向邊個方向轉住流落去。", "zh-cn": "同样的效应也决定了水在你家水槽里是往哪个方向转着流下去的。" }
      ], lie: 2,
      why: { en: "A sink is far too small and too brief for the Earth's spin to matter. The direction depends on the basin's shape and how the water was already moving.", "zh-tw": "水槽太小、放水的時間又太短，地球自轉根本影響不了。方向其實取決於水槽的形狀，以及水原本流動的方式。", "zh-hk": "個星盆太細、放水嘅時間又太短，地球自轉根本影響唔到。方向其實係睇個盆嘅形狀，同埋啲水本來點樣流。", "zh-cn": "水槽太小、放水的时间又太短，地球自转根本影响不了。方向其实取决于水槽的形状，以及水原本流动的方式。" } },

    { topic: { en: "Sugar", "zh-tw": "糖", "zh-hk": "糖", "zh-cn": "糖" },
      s: [
        { en: "Blood sugar that drops too low can leave you shaky and irritable.", "zh-tw": "血糖降得太低，會讓人發抖、容易煩躁。", "zh-hk": "血糖跌得太低，會令人手震、又易躁。", "zh-cn": "血糖降得太低，会让人发抖、容易烦躁。" },
        { en: "Eating sugar makes children hyperactive.", "zh-tw": "吃糖會讓小孩變得過動。", "zh-hk": "食糖會令細路變得過度活躍。", "zh-cn": "吃糖会让小孩变得多动。" },
        { en: "Table sugar is broken down in the body into glucose and fructose.", "zh-tw": "食用糖在體內會被分解成葡萄糖和果糖。", "zh-hk": "食用糖喺體內會被分解成葡萄糖同果糖。", "zh-cn": "食用糖在体内会被分解成葡萄糖和果糖。" }
      ], lie: 1,
      why: { en: "Careful trials find no link between sugar and hyperactivity. Parents who expect it simply rate the same behaviour as more wound up.", "zh-tw": "嚴謹的實驗找不到糖和過動之間的關聯。是那些預期會這樣的家長，把同樣的行為看得更浮躁而已。", "zh-hk": "認真做嘅實驗搵唔到糖同過度活躍之間有關聯。只係嗰啲預咗會噉樣嘅家長，將同樣嘅行為睇到更加坐唔定咋。", "zh-cn": "严谨的实验找不到糖和多动之间的关联。是那些预期会这样的家长，把同样的行为看得更浮躁而已。" } },

    { topic: { en: "Body heat", "zh-tw": "體溫", "zh-hk": "體溫", "zh-cn": "体温" },
      s: [
        { en: "Shivering warms you up, because fast-twitching muscles give off heat.", "zh-tw": "發抖能讓身體變暖，因為快速抖動的肌肉會產生熱量。", "zh-hk": "打冷震會令身體暖返，因為肌肉快速郁動會生熱。", "zh-cn": "发抖能让身体变暖，因为快速抖动的肌肉会产生热量。" },
        { en: "Most of your body heat escapes through your head.", "zh-tw": "身體大部分的熱量都是從頭部散失的。", "zh-hk": "身體大部分嘅熱量都係由個頭散走嘅。", "zh-cn": "身体大部分的热量都是从头部散失的。" },
        { en: "In the cold, blood vessels in the skin narrow to keep heat in the core.", "zh-tw": "天冷時，皮膚的血管會收縮，把熱量留在身體核心。", "zh-hk": "天氣凍嗰陣，皮膚嘅血管會收窄，將熱量留喺身體核心。", "zh-cn": "天冷时，皮肤的血管会收缩，把热量留在身体核心。" }
      ], lie: 1,
      why: { en: "The head loses heat in step with its share of skin — about a tenth. The myth came from an army test where only the head was left uncovered.", "zh-tw": "頭部散熱的比例，跟它佔的皮膚面積差不多，大約十分之一。這個迷思源自一場軍方實驗，當時只有頭部沒有包起來。", "zh-hk": "個頭散熱嘅比例，同佢佔嘅皮膚面積差唔多，大概十分之一。呢個講法係嚟自一場軍方實驗，當時淨係得個頭冇包住。", "zh-cn": "头部散热的比例，跟它占的皮肤面积差不多，大约十分之一。这个说法源自一场军方实验，当时只有头部没有包起来。" } },

    { topic: { en: "Pluto", "zh-tw": "冥王星", "zh-hk": "冥王星", "zh-cn": "冥王星" },
      s: [
        { en: "Pluto is the ninth and outermost planet of the Solar System.", "zh-tw": "冥王星是太陽系的第九顆、也是最外側的行星。", "zh-hk": "冥王星係太陽系第九粒、亦係最外面嗰粒行星。", "zh-cn": "冥王星是太阳系的第九颗、也是最外侧的行星。" },
        { en: "Pluto is smaller than the Earth's Moon.", "zh-tw": "冥王星比地球的月球還要小。", "zh-hk": "冥王星仲細過地球嘅月球。", "zh-cn": "冥王星比地球的月球还要小。" },
        { en: "One year on Pluto lasts about 248 Earth years.", "zh-tw": "冥王星上的一年，大約等於地球的兩百四十八年。", "zh-hk": "冥王星上面嘅一年，大概等於地球嘅二百四十八年。", "zh-cn": "冥王星上的一年，大约等于地球的两百四十八年。" }
      ], lie: 0,
      why: { en: "Astronomers reclassified Pluto as a 'dwarf planet' in 2006, when many similar worlds were found out beyond it.", "zh-tw": "天文學家在 2006 年把冥王星重新歸類為「矮行星」，因為在它之外又發現了許多類似的天體。", "zh-hk": "天文學家喺 2006 年將冥王星重新歸類做「矮行星」，因為喺佢之外又發現咗好多類似嘅天體。", "zh-cn": "天文学家在 2006 年把冥王星重新归类为「矮行星」，因为在它之外又发现了许多类似的天体。" } },

    { topic: { en: "The brain", "zh-tw": "大腦", "zh-hk": "大腦", "zh-cn": "大脑" },
      s: [
        { en: "The brain uses about a fifth of the body's energy, though it weighs only about 2%.", "zh-tw": "大腦只佔體重的百分之二左右，卻用掉身體大約五分之一的能量。", "zh-hk": "個腦淨係佔體重百分之二左右，但係用咗身體大概五分之一嘅能量。", "zh-cn": "大脑只占体重的百分之二左右，却用掉身体大约五分之一的能量。" },
        { en: "The brain itself has no pain receptors, so surgeons can operate on it while you are awake.", "zh-tw": "大腦本身沒有痛覺受器，所以外科醫生可以在你清醒時為它動手術。", "zh-hk": "個腦本身冇痛覺受器，所以外科醫生可以喺你醒住嘅時候幫佢做手術。", "zh-cn": "大脑本身没有痛觉受器，所以外科医生可以在你清醒时给它动手术。" },
        { en: "People are either 'left-brained' and logical or 'right-brained' and creative.", "zh-tw": "人不是「左腦人」偏理性，就是「右腦人」偏創意。", "zh-hk": "人唔係「左腦人」偏理性，就係「右腦人」偏創意。", "zh-cn": "人不是「左脑人」偏理性，就是「右脑人」偏创意。" }
      ], lie: 2,
      why: { en: "Brain scans show both hemispheres work together on nearly every task. No one 'side' rules a personality.", "zh-tw": "腦部掃描顯示，幾乎每一件事都是兩邊大腦一起完成的。沒有哪一「邊」能決定一個人的性格。", "zh-hk": "腦掃描顯示，差唔多每件事都係兩邊腦一齊做嘅。冇邊「一邊」可以決定一個人嘅性格。", "zh-cn": "脑部扫描显示，几乎每一件事都是两边大脑一起完成的。没有哪一「边」能决定一个人的性格。" } },

    { topic: { en: "Salt", "zh-tw": "鹽", "zh-hk": "鹽", "zh-cn": "盐" },
      s: [
        { en: "Salt lowers the freezing point of water, which is why it is scattered on icy roads.", "zh-tw": "鹽會降低水的凝固點，所以人們會把它撒在結冰的路面上。", "zh-hk": "鹽會降低水嘅凝固點，所以啲人會將佢撒喺結咗冰嘅路面度。", "zh-cn": "盐会降低水的凝固点，所以人们会把它撒在结冰的路面上。" },
        { en: "Table salt is about 40% sodium by weight, the rest being chloride.", "zh-tw": "食鹽以重量計，鈉大約佔四成，其餘的是氯。", "zh-hk": "食鹽以重量計，鈉大概佔四成，其餘嘅係氯。", "zh-cn": "食盐以重量计，钠大约占四成，其余的是氯。" },
        { en: "A pinch of salt makes a pot of water boil noticeably faster.", "zh-tw": "加一撮鹽，能讓一鍋水明顯更快煮滾。", "zh-hk": "落一撮鹽，可以令一鑊水明顯快啲滾。", "zh-cn": "加一撮盐，能让一锅水明显更快煮开。" }
      ], lie: 2,
      why: { en: "Salt slightly raises water's boiling point, so if anything it boils a touch slower — and the amount you cook with barely moves it.", "zh-tw": "鹽反而會稍微提高水的沸點，所以真要說的話是煮得慢一點點，而且平常煮菜的用量幾乎沒有影響。", "zh-hk": "鹽反而會令水嘅沸點高少少，所以真係要講嘅話係滾得慢少少，而且平時煮嘢用嗰個份量幾乎冇影響。", "zh-cn": "盐反而会稍微提高水的沸点，所以真要说的话是煮得慢一点点，而且平常做菜的用量几乎没有影响。" } },

    { topic: { en: "The Amazon rainforest", "zh-tw": "亞馬遜雨林", "zh-hk": "亞馬遜雨林", "zh-cn": "亚马逊雨林" },
      s: [
        { en: "The Amazon produces about 20% of the world's oxygen.", "zh-tw": "亞馬遜雨林製造了全世界大約百分之二十的氧氣。", "zh-hk": "亞馬遜雨林製造咗全世界大概百分之二十嘅氧氣。", "zh-cn": "亚马逊雨林制造了全世界大约百分之二十的氧气。" },
        { en: "The Amazon is the largest tropical rainforest on Earth.", "zh-tw": "亞馬遜是地球上最大的熱帶雨林。", "zh-hk": "亞馬遜係地球上最大嘅熱帶雨林。", "zh-cn": "亚马逊是地球上最大的热带雨林。" },
        { en: "The Amazon River pours more water into the sea than the next several biggest rivers combined.", "zh-tw": "亞馬遜河注入海洋的水量，比接下來好幾條最大的河加起來還多。", "zh-hk": "亞馬遜河流入海嘅水量，多過跟住嗰幾條最大嘅河加埋。", "zh-cn": "亚马逊河注入海洋的水量，比接下来好几条最大的河加起来还多。" }
      ], lie: 0,
      why: { en: "The rainforest uses up almost as much oxygen as it makes, through the breathing of its own plants and animals. Its net gift to the air is close to zero.", "zh-tw": "雨林靠自己動植物的呼吸，消耗掉的氧氣幾乎跟它製造的一樣多。它對大氣的淨貢獻接近於零。", "zh-hk": "雨林靠自己啲動植物呼吸，用返嘅氧氣差唔多同佢製造嘅一樣咁多。佢對大氣嘅淨貢獻接近零。", "zh-cn": "雨林靠自己动植物的呼吸，消耗掉的氧气几乎跟它制造的一样多。它对大气的净贡献接近于零。" } },

    { topic: { en: "Rainbows", "zh-tw": "彩虹", "zh-hk": "彩虹", "zh-cn": "彩虹" },
      s: [
        { en: "A rainbow is really a full circle; the ground usually hides its lower half.", "zh-tw": "彩虹其實是一個完整的圓，只是下半部通常被地面擋住了。", "zh-hk": "彩虹其實係一個完整嘅圓，只不過下半部通常俾地面擋住咗。", "zh-cn": "彩虹其实是一个完整的圆，只是下半部通常被地面挡住了。" },
        { en: "A rainbow is made of exactly seven separate colours.", "zh-tw": "彩虹是由剛好七種分開的顏色組成的。", "zh-hk": "彩虹係由啱啱好七種分開嘅顏色組成嘅。", "zh-cn": "彩虹是由刚好七种分开的颜色组成的。" },
        { en: "You can never reach the end of a rainbow, because it shifts as you move.", "zh-tw": "你永遠走不到彩虹的盡頭，因為它會隨著你移動而移動。", "zh-hk": "你永遠都行唔到彩虹嘅盡頭，因為佢會隨住你郁而郁。", "zh-cn": "你永远走不到彩虹的尽头，因为它会随着你移动而移动。" }
      ], lie: 1,
      why: { en: "A rainbow is a smooth, continuous spread of colour. Newton named seven bands to match the notes of a musical scale — the eye sees no clean lines.", "zh-tw": "彩虹是一段平滑、連續的色帶。牛頓分成七種，是為了對應音階上的七個音，肉眼其實看不到清楚的分界。", "zh-hk": "彩虹係一段平滑、連續嘅色帶。牛頓分做七種，係為咗夾音階上面嗰七個音，對眼其實睇唔到清楚嘅界線。", "zh-cn": "彩虹是一段平滑、连续的色带。牛顿分成七种，是为了对应音阶上的七个音，肉眼其实看不到清楚的分界。" } },

    { topic: { en: "The Leaning Tower of Pisa", "zh-tw": "比薩斜塔", "zh-hk": "比薩斜塔", "zh-cn": "比萨斜塔" },
      s: [
        { en: "The tower was deliberately built to lean, as an attraction.", "zh-tw": "這座塔是為了吸引人，刻意蓋成傾斜的。", "zh-hk": "呢座塔係為咗吸引人，故意起到斜斜哋嘅。", "zh-cn": "这座塔是为了吸引人，故意盖成倾斜的。" },
        { en: "The tower began to tilt during construction, because the soft ground gave way on one side.", "zh-tw": "這座塔在興建期間就開始傾斜，因為一側的軟弱地基下陷了。", "zh-hk": "呢座塔喺起緊嗰陣就開始傾斜，因為一邊嘅鬆軟地基沉咗落去。", "zh-cn": "这座塔在修建期间就开始倾斜，因为一侧的软弱地基下陷了。" },
        { en: "Engineers spent years removing soil from the high side to slow the lean and steady it.", "zh-tw": "工程師花了好幾年，從較高的一側抽走泥土，好減緩傾斜、把塔穩住。", "zh-hk": "工程師花咗好幾年，喺較高嗰邊抽走啲泥，等傾斜慢返、將座塔穩住。", "zh-cn": "工程师花了好几年，从较高的一侧抽走泥土，以减缓倾斜、把塔稳住。" }
      ], lie: 0,
      why: { en: "The tilt was an accident of soft, uneven ground. Builders even tried to correct it midway, which is why the tower is slightly curved.", "zh-tw": "傾斜是鬆軟不均的地基造成的意外。工匠中途還試著把它扳正，所以塔身其實略帶彎曲。", "zh-hk": "傾斜係鬆軟又唔平均嘅地基整成嘅意外。工匠中途仲試過想扳返正，所以座塔其實有少少彎。", "zh-cn": "倾斜是松软不均的地基造成的意外。工匠中途还试着把它扳正，所以塔身其实略带弯曲。" } },

    { topic: { en: "Mice", "zh-tw": "老鼠", "zh-hk": "老鼠", "zh-cn": "老鼠" },
      s: [
        { en: "A mouse can squeeze through a gap about the width of a pencil.", "zh-tw": "老鼠能鑽過大約一枝鉛筆寬的縫隙。", "zh-hk": "老鼠可以窿過大約一枝鉛筆咁闊嘅罅。", "zh-cn": "老鼠能钻过大约一支铅笔宽的缝隙。" },
        { en: "Cheese is a mouse's favourite food.", "zh-tw": "起司是老鼠最愛吃的食物。", "zh-hk": "芝士係老鼠最鍾意食嘅嘢。", "zh-cn": "奶酪是老鼠最爱吃的食物。" },
        { en: "A mouse's front teeth never stop growing, so it must keep gnawing to wear them down.", "zh-tw": "老鼠的門牙會不停生長，所以牠必須一直啃東西來磨短它們。", "zh-hk": "老鼠嘅門牙會不停咁生，所以佢要成日咬嘢嚟磨短啲牙。", "zh-cn": "老鼠的门牙会不停生长，所以它必须一直啃东西来磨短它们。" }
      ], lie: 1,
      why: { en: "Mice actually go for grains, seeds and sweet things. The cheese-loving mouse is a cartoon habit, not a real appetite.", "zh-tw": "老鼠其實偏好穀物、種子和甜食。愛吃起司的老鼠是卡通養成的印象，不是牠真正的口味。", "zh-hk": "老鼠其實鍾意穀物、種子同甜嘢。愛食芝士嗰隻老鼠係卡通整出嚟嘅印象，唔係佢真正嘅口味。", "zh-cn": "老鼠其实偏好谷物、种子和甜食。爱吃奶酪的老鼠是卡通养成的印象，不是它真正的口味。" } },

    { topic: { en: "Turkey", "zh-tw": "火雞", "zh-hk": "火雞", "zh-cn": "火鸡" },
      s: [
        { en: "The tryptophan in turkey is what makes you sleepy after the meal.", "zh-tw": "火雞裡的色胺酸，就是讓你餐後想睡的原因。", "zh-hk": "火雞入面嘅色胺酸，就係令你食完餐之後眼瞓嘅原因。", "zh-cn": "火鸡里的色氨酸，就是让你餐后犯困的原因。" },
        { en: "Turkey holds about as much tryptophan as chicken or beef.", "zh-tw": "火雞所含的色胺酸，跟雞肉或牛肉差不多。", "zh-hk": "火雞含嘅色胺酸，同雞肉或者牛肉差唔多。", "zh-cn": "火鸡所含的色氨酸，跟鸡肉或牛肉差不多。" },
        { en: "Wild turkeys can fly, and roost in trees at night.", "zh-tw": "野生火雞會飛，晚上還會棲息在樹上。", "zh-hk": "野生火雞識飛，夜晚仲會棲喺樹上面。", "zh-cn": "野生火鸡会飞，晚上还会栖息在树上。" }
      ], lie: 0,
      why: { en: "The drowsiness comes mostly from a large, carb-heavy meal, not from turkey — its tryptophan is nothing special.", "zh-tw": "餐後想睡主要是因為吃了一頓份量大、澱粉多的飯，不是因為火雞，它的色胺酸並不特別。", "zh-hk": "食完想瞓主要係因為食咗一餐份量大、澱粉多嘅飯，唔係因為火雞，佢嘅色胺酸冇乜特別。", "zh-cn": "餐后犯困主要是因为吃了一顿份量大、淀粉多的饭，不是因为火鸡，它的色氨酸并不特别。" } },

    { topic: { en: "A dropped coin", "zh-tw": "掉下的硬幣", "zh-hk": "跌落嘅硬幣", "zh-cn": "掉下的硬币" },
      s: [
        { en: "A coin tumbles as it falls, which keeps its speed low.", "zh-tw": "硬幣下墜時會翻滾，這讓它的速度保持得很低。", "zh-hk": "硬幣跌嘅時候會打筋斗噉轉，令佢嘅速度維持得好低。", "zh-cn": "硬币下坠时会翻滚，这让它的速度保持得很低。" },
        { en: "Air resistance sets a top speed, called terminal velocity, that a falling object cannot pass.", "zh-tw": "空氣阻力會設下一個上限速度，叫終端速度，下墜的物體無法超過它。", "zh-hk": "空氣阻力會定咗一個上限速度，叫終端速度，跌緊嘅物體超唔過佢。", "zh-cn": "空气阻力会设下一个上限速度，叫终端速度，下坠的物体无法超过它。" },
        { en: "A coin dropped from a skyscraper would hit the ground hard enough to kill a passer-by.", "zh-tw": "從摩天大樓上掉下一枚硬幣，落地時的力道足以砸死路人。", "zh-hk": "喺摩天大樓上面跌一個硬幣落嚟，落地嗰陣嘅力足以砸死路人。", "zh-cn": "从摩天大楼上掉下一枚硬币，落地时的力道足以砸死路人。" }
      ], lie: 2,
      why: { en: "A coin's flat, tumbling shape holds its terminal speed to roughly that of a thrown pebble. It would sting, but not kill.", "zh-tw": "硬幣又扁又會翻滾，終端速度大約只跟丟出去的小石子差不多。砸到會痛，但不會致命。", "zh-hk": "硬幣又扁又會翻滾，終端速度大約只係同掟出去嘅小石仔差唔多。砸到會痛，但唔會死人。", "zh-cn": "硬币又扁又会翻滚，终端速度大约只跟扔出去的小石子差不多。砸到会痛，但不会致命。" } },

    { topic: { en: "Microwave ovens", "zh-tw": "微波爐", "zh-hk": "微波爐", "zh-cn": "微波炉" },
      s: [
        { en: "A microwave heats food mainly by making its water molecules vibrate.", "zh-tw": "微波爐主要是讓食物裡的水分子振動來加熱的。", "zh-hk": "微波爐主要係令食物入面嘅水分子震動嚟加熱。", "zh-cn": "微波炉主要是让食物里的水分子振动来加热的。" },
        { en: "A microwave cooks food from the inside out.", "zh-tw": "微波爐是從食物內部往外加熱的。", "zh-hk": "微波爐係由食物入面向外加熱嘅。", "zh-cn": "微波炉是从食物内部往外加热的。" },
        { en: "Metal can spark in a microwave, so dishes go in without a metal rim.", "zh-tw": "金屬在微波爐裡可能會產生火花，所以碗盤不能有金屬邊。", "zh-hk": "金屬喺微波爐入面可能會爆火花，所以啲碗碟唔可以有金屬邊。", "zh-cn": "金属在微波炉里可能会产生火花，所以碗盘不能有金属边。" }
      ], lie: 1,
      why: { en: "The waves only reach a few centimetres in, so the outer layers heat first and warmth spreads inward — just like a normal oven.", "zh-tw": "微波只能穿進去幾公分，所以外層先熱，熱量再往內傳，跟一般烤箱一樣。", "zh-hk": "微波只可以穿入去幾厘米，所以外層先熱，啲熱再向入面傳，同普通焗爐一樣。", "zh-cn": "微波只能穿进去几厘米，所以外层先热，热量再往里传，跟普通烤箱一样。" } },

    { topic: { en: "The North Star", "zh-tw": "北極星", "zh-hk": "北極星", "zh-cn": "北极星" },
      s: [
        { en: "The North Star is the brightest star in the night sky.", "zh-tw": "北極星是夜空中最亮的星。", "zh-hk": "北極星係夜空入面最光嗰粒星。", "zh-cn": "北极星是夜空中最亮的星。" },
        { en: "The North Star sits almost directly above the North Pole, so it barely moves in the sky.", "zh-tw": "北極星幾乎正對著北極上方，所以它在天上幾乎不動。", "zh-hk": "北極星差唔多啱啱喺北極正上方，所以佢喺天上面幾乎唔郁。", "zh-cn": "北极星几乎正对着北极上方，所以它在天上几乎不动。" },
        { en: "Because Earth wobbles slowly, a different star will be the pole star thousands of years from now.", "zh-tw": "由於地球會緩慢晃動，幾千年後會換成另一顆星當北極星。", "zh-hk": "因為地球會慢慢噉擺動，幾千年之後會換第二粒星做北極星。", "zh-cn": "由于地球会缓慢晃动，几千年后会换成另一颗星当北极星。" }
      ], lie: 0,
      why: { en: "Sirius is far brighter, and dozens of stars outshine Polaris. It is useful for its steady position, not its brightness.", "zh-tw": "天狼星比它亮得多，還有幾十顆星都比北極星亮。它有用是因為位置固定，不是因為亮。", "zh-hk": "天狼星光過佢好多，仲有幾十粒星都光過北極星。佢有用係因為位置固定，唔係因為光。", "zh-cn": "天狼星比它亮得多，还有几十颗星都比北极星亮。它有用是因为位置固定，不是因为亮。" } },


    { topic: { en: "Peanuts", "zh-tw": "花生", "zh-hk": "花生", "zh-cn": "花生" },
      s: [
        { en: "Some people are so allergic to peanuts that even a trace can be dangerous.", "zh-tw": "有些人對花生過敏到，連一點點都可能有危險。", "zh-hk": "有啲人對花生敏感到，就算得一啲啲都可能好危險。", "zh-cn": "有些人对花生过敏到，连一点点都可能有危险。" },
        { en: "Peanuts are a type of tree nut, like almonds and walnuts.", "zh-tw": "花生是一種堅果，跟杏仁、核桃一樣長在樹上。", "zh-hk": "花生係一種堅果，同杏仁、合桃一樣係生喺樹上面。", "zh-cn": "花生是一种坚果，跟杏仁、核桃一样长在树上。" },
        { en: "Peanuts are a key ingredient in many satay sauces.", "zh-tw": "花生是許多沙嗲醬的主要材料。", "zh-hk": "花生係好多沙嗲醬嘅主要材料。", "zh-cn": "花生是许多沙嗲酱的主要材料。" }
      ], lie: 1,
      why: { en: "Peanuts are legumes, related to peas and beans — not tree nuts. They ripen in pods underground.", "zh-tw": "花生是豆科植物，跟豌豆、蠶豆是親戚，不是堅果。它的豆莢是在地底下成熟的。", "zh-hk": "花生係豆科植物，同豌豆、蠶豆係親戚，唔係堅果。佢啲豆莢係喺泥底下面成熟嘅。", "zh-cn": "花生是豆科植物，跟豌豆、蚕豆是亲戚，不是坚果。它的豆荚是在地底下成熟的。" } },

    { topic: { en: "Fortune cookies", "zh-tw": "幸運餅乾", "zh-hk": "幸運曲奇", "zh-cn": "幸运饼干" },
      s: [
        { en: "Fortune cookies are an ancient Chinese tradition, served in China for centuries.", "zh-tw": "幸運餅乾是中國的古老傳統，在中國已經吃了好幾百年。", "zh-hk": "幸運曲奇係中國嘅古老傳統，喺中國食咗成幾百年。", "zh-cn": "幸运饼干是中国的古老传统，在中国已经吃了好几百年。" },
        { en: "Today most fortune cookies are folded into shape by machine.", "zh-tw": "現在大部分的幸運餅乾都是用機器折成形狀的。", "zh-hk": "而家大部分幸運曲奇都係用機器摺成個形嘅。", "zh-cn": "现在大部分的幸运饼干都是用机器折成形状的。" },
        { en: "Their flavour usually comes from vanilla, and sometimes sesame.", "zh-tw": "它們的味道通常來自香草，有時候還會加芝麻。", "zh-hk": "佢哋嘅味道通常係嚟自雲呢拿，有時仲會加芝麻。", "zh-cn": "它们的味道通常来自香草，有时候还会加芝麻。" }
      ], lie: 0,
      why: { en: "Fortune cookies are not Chinese. They were popularized in early-1900s California and likely trace back to Japanese cracker makers.", "zh-tw": "幸運餅乾其實不是中國的。它是二十世紀初在加州流行起來的，源頭很可能是日本的仙貝師傅。", "zh-hk": "幸運曲奇其實唔係中國嘅。佢係二十世紀初喺加州興起，源頭好可能係日本啲仙貝師傅。", "zh-cn": "幸运饼干其实不是中国的。它是二十世纪初在加州流行起来的，源头很可能是日本的仙贝师傅。" } },

    { topic: { en: "Houseflies", "zh-tw": "蒼蠅", "zh-hk": "烏蠅", "zh-cn": "苍蝇" },
      s: [
        { en: "A housefly tastes with receptors on its feet.", "zh-tw": "蒼蠅是用腳上的感受器來嚐味道的。", "zh-hk": "烏蠅係用腳上面嘅感受器嚟試味嘅。", "zh-cn": "苍蝇是用脚上的感受器来尝味道的。" },
        { en: "A housefly beats its wings around 200 times a second.", "zh-tw": "蒼蠅每秒大約拍動翅膀 200 下。", "zh-hk": "烏蠅每秒大概拍翼 200 下。", "zh-cn": "苍蝇每秒大约拍动翅膀 200 下。" },
        { en: "A housefly lives for only about 24 hours.", "zh-tw": "蒼蠅一生只能活大約 24 小時。", "zh-hk": "烏蠅一世人只可以活大概 24 個鐘。", "zh-cn": "苍蝇一生只能活大约 24 小时。" }
      ], lie: 2,
      why: { en: "A housefly usually lives about a month — roughly 28 days — not a single day.", "zh-tw": "蒼蠅通常能活大約一個月，差不多 28 天，不是只有一天。", "zh-hk": "烏蠅通常可以活大概一個月，差唔多 28 日，唔係得一日。", "zh-cn": "苍蝇通常能活大约一个月，差不多 28 天，不是只有一天。" } },

    { topic: { en: "The five-second rule", "zh-tw": "五秒規則", "zh-hk": "五秒定律", "zh-cn": "五秒规则" },
      s: [
        { en: "Bacteria such as Salmonella can survive on a dry floor for weeks.", "zh-tw": "像沙門氏菌這類細菌，可以在乾燥的地板上存活好幾週。", "zh-hk": "好似沙門氏菌呢類細菌，可以喺乾嘅地板上面生存幾個禮拜。", "zh-cn": "像沙门氏菌这类细菌，可以在干燥的地板上存活好几周。" },
        { en: "Food is safe to eat if you pick it up within five seconds of dropping it.", "zh-tw": "食物掉到地上，只要在五秒內撿起來就還能安全吃。", "zh-hk": "食物跌咗落地，只要五秒內執返起就仲可以安全食。", "zh-cn": "食物掉到地上，只要在五秒内捡起来就还能安全吃。" },
        { en: "A carpet can transfer fewer bacteria to dropped food than a smooth tile floor.", "zh-tw": "掉在地毯上的食物，沾到的細菌可能比掉在光滑磁磚上還少。", "zh-hk": "跌喺地氈上面嘅食物，黐到嘅細菌可能仲少過跌喺光滑瓷磚上面。", "zh-cn": "掉在地毯上的食物，沾到的细菌可能比掉在光滑瓷砖上还少。" }
      ], lie: 1,
      why: { en: "Time is not the deciding factor — bacteria transfer to food almost instantly. The surface and moisture matter far more than five seconds.", "zh-tw": "時間不是關鍵，細菌幾乎一碰到就沾上去了。地面材質和濕度，比那五秒重要得多。", "zh-hk": "時間唔係重點，細菌幾乎一掂到就黐上去。地面係咩質料同濕唔濕，重要過嗰五秒好多。", "zh-cn": "时间不是关键，细菌几乎一碰到就沾上去了。地面材质和湿度，比那五秒重要得多。" } },

    { topic: { en: "Sunflowers", "zh-tw": "向日葵", "zh-hk": "向日葵", "zh-cn": "向日葵" },
      s: [
        { en: "A sunflower head is actually made of hundreds of tiny flowers.", "zh-tw": "一朵向日葵其實是由好幾百朵小花組成的。", "zh-hk": "一朵向日葵其實係由好幾百朵細花組成嘅。", "zh-cn": "一朵向日葵其实是由好几百朵小花组成的。" },
        { en: "A sunflower can grow taller than a person in a single summer.", "zh-tw": "向日葵在一個夏天裡就能長得比人還高。", "zh-hk": "向日葵一個夏天就可以生到高過人。", "zh-cn": "向日葵在一个夏天里就能长得比人还高。" },
        { en: "A fully grown sunflower turns to follow the Sun across the sky all day long.", "zh-tw": "長大成熟的向日葵，一整天都會轉頭跟著太陽走。", "zh-hk": "生到成熟嘅向日葵，成日都會轉頭跟住個太陽行。", "zh-cn": "长大成熟的向日葵，一整天都会转头跟着太阳走。" }
      ], lie: 2,
      why: { en: "Only young sunflowers track the Sun. Once mature, the flower stops moving and settles facing east.", "zh-tw": "只有年輕的向日葵會追著太陽轉。一旦長成熟，花就不再動，固定朝向東方。", "zh-hk": "只有後生嘅向日葵先會追住個太陽轉。一長成熟，朵花就唔再郁，固定朝東。", "zh-cn": "只有年轻的向日葵会追着太阳转。一旦长成熟，花就不再动，固定朝向东方。" } },

    { topic: { en: "Ducks", "zh-tw": "鴨子", "zh-hk": "鴨仔", "zh-cn": "鸭子" },
      s: [
        { en: "A duck's quack does not echo, and no one knows why.", "zh-tw": "鴨子的叫聲不會有回音，而且沒人知道為什麼。", "zh-hk": "鴨仔嘅叫聲唔會有回音，而且冇人知點解。", "zh-cn": "鸭子的叫声不会有回音，而且没人知道为什么。" },
        { en: "Ducks stay waterproof thanks to oil they spread while preening.", "zh-tw": "鴨子能防水，是因為牠們整理羽毛時會抹上一層油。", "zh-hk": "鴨仔可以防水，係因為佢哋執毛嗰陣會搽一層油。", "zh-cn": "鸭子能防水，是因为它们整理羽毛时会抹上一层油。" },
        { en: "A duck can sleep with one eye open and half its brain awake.", "zh-tw": "鴨子可以睜著一隻眼睛睡覺，讓半邊大腦保持清醒。", "zh-hk": "鴨仔可以擘開一隻眼瞓覺，等半邊腦仲醒住。", "zh-cn": "鸭子可以睁着一只眼睛睡觉，让半边大脑保持清醒。" }
      ], lie: 0,
      why: { en: "A duck's quack does echo — it just sounds soft and gradual, so the echo is easy to miss.", "zh-tw": "鴨子的叫聲其實會有回音，只是聲音又軟又拖，回音很難聽出來而已。", "zh-hk": "鴨仔嘅叫聲其實會有回音，只不過把聲又軟又拖，個回音好難聽得出啫。", "zh-cn": "鸭子的叫声其实会有回音，只是声音又软又拖，回音很难听出来而已。" } },

    { topic: { en: "Vitamin C", "zh-tw": "維他命 C", "zh-hk": "維他命 C", "zh-cn": "维生素 C" },
      s: [
        { en: "The human body cannot make vitamin C, so it has to come from food.", "zh-tw": "人體沒辦法自己製造維他命 C，所以必須從食物攝取。", "zh-hk": "人體冇辦法自己整維他命 C，所以一定要靠食物攝取。", "zh-cn": "人体没办法自己制造维生素 C，所以必须从食物摄取。" },
        { en: "A serious lack of vitamin C causes a disease called scurvy.", "zh-tw": "嚴重缺乏維他命 C 會引起一種叫壞血病的疾病。", "zh-hk": "嚴重缺乏維他命 C 會引起一種叫壞血病嘅病。", "zh-cn": "严重缺乏维生素 C 会引起一种叫坏血病的疾病。" },
        { en: "Taking vitamin C cures the common cold.", "zh-tw": "吃維他命 C 可以治好感冒。", "zh-hk": "食維他命 C 可以醫好感冒。", "zh-cn": "吃维生素 C 可以治好感冒。" }
      ], lie: 2,
      why: { en: "For most people vitamin C does not prevent or cure a cold. At best it may shorten one very slightly.", "zh-tw": "對大多數人來說，維他命 C 既不能預防也不能治好感冒。頂多讓病程稍微短一點點。", "zh-hk": "對大部分人嚟講，維他命 C 既唔預防到又醫唔好感冒。最多令病程短少少啫。", "zh-cn": "对大多数人来说，维生素 C 既不能预防也不能治好感冒。顶多让病程稍微短一点点。" } },

    { topic: { en: "Sleepwalking", "zh-tw": "夢遊", "zh-hk": "夢遊", "zh-cn": "梦游" },
      s: [
        { en: "Sleepwalkers usually have no memory of it the next morning.", "zh-tw": "夢遊的人通常隔天早上完全不記得這回事。", "zh-hk": "夢遊嘅人通常第二朝完全唔記得件事。", "zh-cn": "梦游的人通常隔天早上完全不记得这回事。" },
        { en: "Waking a sleepwalker can shock them into a heart attack or brain damage.", "zh-tw": "叫醒夢遊的人，可能會嚇到他們心臟病發或腦部受損。", "zh-hk": "嗌醒夢遊嘅人，可能會嚇到佢哋心臟病發或者傷到個腦。", "zh-cn": "叫醒梦游的人，可能会吓到他们心脏病发或脑部受损。" },
        { en: "Sleepwalking is more common in children than in adults.", "zh-tw": "夢遊在小孩身上比在大人身上更常見。", "zh-hk": "夢遊喺細路身上比喺大人身上更常見。", "zh-cn": "梦游在小孩身上比在大人身上更常见。" }
      ], lie: 1,
      why: { en: "Waking a sleepwalker is not dangerous. They may be confused or startled, but no harm comes from it.", "zh-tw": "叫醒夢遊的人並不危險。他們可能會迷糊或嚇一跳，但不會有什麼傷害。", "zh-hk": "嗌醒夢遊嘅人其實唔危險。佢哋可能會蒙查查或者嚇一嚇，但係唔會有咩傷害。", "zh-cn": "叫醒梦游的人并不危险。他们可能会迷糊或吓一跳，但不会有什么伤害。" } },

    { topic: { en: "The Bermuda Triangle", "zh-tw": "百慕達三角", "zh-hk": "百慕達三角", "zh-cn": "百慕大三角" },
      s: [
        { en: "The Bermuda Triangle lies between Florida, Puerto Rico and the island of Bermuda.", "zh-tw": "百慕達三角位於佛羅里達、波多黎各和百慕達島之間。", "zh-hk": "百慕達三角喺佛羅里達、波多黎各同百慕達島之間。", "zh-cn": "百慕大三角位于佛罗里达、波多黎各和百慕大岛之间。" },
        { en: "It is one of the busiest shipping and flight regions in the world.", "zh-tw": "那裡是世界上船隻和航班最繁忙的海域之一。", "zh-hk": "嗰度係全世界船同航班最繁忙嘅海域之一。", "zh-cn": "那里是世界上船只和航班最繁忙的海域之一。" },
        { en: "Ships and planes vanish in the Bermuda Triangle far more often than anywhere else.", "zh-tw": "在百慕達三角，船和飛機失蹤的機率遠遠高過其他地方。", "zh-hk": "喺百慕達三角，船同飛機失蹤嘅機會遠遠高過其他地方。", "zh-cn": "在百慕大三角，船和飞机失踪的机率远远高过其他地方。" }
      ], lie: 2,
      why: { en: "Insurers and coast guards find no unusual loss rate there. With so much traffic, ordinary accidents just draw more attention.", "zh-tw": "保險公司和海岸防衛隊都發現，那裡的事故率並沒有特別高。只是流量大，普通意外才顯得特別引人注意。", "zh-hk": "保險公司同海岸防衛隊都發現，嗰度嘅事故率其實冇特別高。只不過流量大，普通意外先顯得咁引人注意。", "zh-cn": "保险公司和海岸警卫队都发现，那里的事故率并没有特别高。只是流量大，普通意外才显得特别引人注意。" } },

    { topic: { en: "Alcohol", "zh-tw": "酒精", "zh-hk": "酒精", "zh-cn": "酒精" },
      s: [
        { en: "Alcohol widens the blood vessels near the skin, which is why the face can flush.", "zh-tw": "酒精會讓皮膚附近的血管擴張，所以臉會變紅。", "zh-hk": "酒精會令皮膚附近嘅血管擴張，所以塊面會變紅。", "zh-cn": "酒精会让皮肤附近的血管扩张，所以脸会变红。" },
        { en: "A strong drink warms you up and helps you survive the cold.", "zh-tw": "喝一杯烈酒能讓身體暖起來，幫你熬過寒冷。", "zh-hk": "飲一杯烈酒可以令身體暖返，幫你捱過寒冷。", "zh-cn": "喝一杯烈酒能让身体暖起来，帮你熬过寒冷。" },
        { en: "Alcohol is a depressant, so it slows the nervous system down.", "zh-tw": "酒精是一種抑制劑，會讓神經系統變慢。", "zh-hk": "酒精係一種抑制劑，會令神經系統慢落嚟。", "zh-cn": "酒精是一种抑制剂，会让神经系统变慢。" }
      ], lie: 1,
      why: { en: "Alcohol only feels warming — it moves blood to the skin and bleeds core heat away, making cold more dangerous, not less.", "zh-tw": "酒精只是讓你「感覺」暖，它把血液帶到皮膚表面，反而流失掉核心體溫，讓寒冷更危險，不是更安全。", "zh-hk": "酒精只不過令你「覺得」暖，佢將血帶去皮膚表面，反而流失咗身體核心嘅溫度，令寒冷更危險，唔係更安全。", "zh-cn": "酒精只是让你「感觉」暖，它把血液带到皮肤表面，反而流失掉核心体温，让寒冷更危险，不是更安全。" } },


    { topic: { en: "Spiders", "zh-tw": "蜘蛛", "zh-hk": "蜘蛛", "zh-cn": "蜘蛛" },
      s: [
        { en: "The average person swallows several spiders a year while asleep.", "zh-tw": "一般人每年睡覺時會不小心吞下好幾隻蜘蛛。", "zh-hk": "一般人每年瞓覺嗰陣會唔覺意吞咗幾隻蜘蛛。", "zh-cn": "一般人每年睡觉时会不小心吞下好几只蜘蛛。" },
        { en: "A spider is not an insect: it has eight legs and two body sections, not six and three.", "zh-tw": "蜘蛛不是昆蟲，牠有八隻腳、兩個身體部分，而不是六隻腳、三個部分。", "zh-hk": "蜘蛛唔係昆蟲，佢有八隻腳、兩個身體部分，而唔係六隻腳、三個部分。", "zh-cn": "蜘蛛不是昆虫，它有八只脚、两个身体部分，而不是六只脚、三个部分。" },
        { en: "Weight for weight, spider silk is stronger than steel.", "zh-tw": "以相同重量來比，蜘蛛絲比鋼還要堅韌。", "zh-hk": "以相同重量嚟比，蜘蛛絲仲堅韌過鋼。", "zh-cn": "以相同重量来比，蜘蛛丝比钢还要坚韧。" }
      ], lie: 0,
      why: { en: "There is no evidence for this. Sleeping people breathe, snore and shift, and spiders avoid all of that.", "zh-tw": "這件事毫無根據。睡著的人會呼吸、打鼾、翻身，蜘蛛只會避開這些。", "zh-hk": "呢件事完全冇根據。瞓著咗嘅人會呼吸、打鼻鼾、轉身，蜘蛛淨係會避開晒呢啲嘢。", "zh-cn": "这件事毫无根据。睡着的人会呼吸、打鼾、翻身，蜘蛛只会避开这些。" } },

    { topic: { en: "Earthworms", "zh-tw": "蚯蚓", "zh-hk": "蚯蚓", "zh-cn": "蚯蚓" },
      s: [
        { en: "An earthworm breathes through its skin, which has to stay moist.", "zh-tw": "蚯蚓靠皮膚呼吸，所以皮膚必須保持濕潤。", "zh-hk": "蚯蚓靠皮膚呼吸，所以皮膚一定要保持濕潤。", "zh-cn": "蚯蚓靠皮肤呼吸，所以皮肤必须保持湿润。" },
        { en: "An earthworm is a hermaphrodite, carrying both male and female organs.", "zh-tw": "蚯蚓是雌雄同體，同時擁有雄性和雌性的器官。", "zh-hk": "蚯蚓係雌雄同體，同時有雄性同雌性嘅器官。", "zh-cn": "蚯蚓是雌雄同体，同时拥有雄性和雌性的器官。" },
        { en: "Cut an earthworm in half and each half grows into a whole new worm.", "zh-tw": "把蚯蚓切成兩半，每一半都會長成一條全新的蚯蚓。", "zh-hk": "將蚯蚓切開兩橛，每一橛都會生成一條全新嘅蚯蚓。", "zh-cn": "把蚯蚓切成两半，每一半都会长成一条全新的蚯蚓。" }
      ], lie: 2,
      why: { en: "The head end can sometimes survive and regrow a few segments. The tail end just dies. You do not get two worms.", "zh-tw": "有頭的那一半有時能活下來，長回幾節，尾巴那一半則會死掉。你不會得到兩條蚯蚓。", "zh-hk": "有頭嗰半有時可以生返幾節、活得返，尾巴嗰半就會死。你唔會得到兩條蚯蚓。", "zh-cn": "有头的那一半有时能活下来，长回几节，尾巴那一半则会死掉。你不会得到两条蚯蚓。" } },

    { topic: { en: "Toads", "zh-tw": "蟾蜍", "zh-hk": "蟾蜍", "zh-cn": "蟾蜍" },
      s: [
        { en: "A toad's dry, bumpy skin has glands that can release toxins.", "zh-tw": "蟾蜍乾燥、凹凸不平的皮膚上有腺體，可以分泌毒素。", "zh-hk": "蟾蜍乾爭爭、凹凹凸凸嘅皮膚有腺體，可以分泌毒素。", "zh-cn": "蟾蜍干燥、凹凸不平的皮肤上有腺体，可以分泌毒素。" },
        { en: "Handling a toad gives you warts.", "zh-tw": "手摸蟾蜍會讓你長疣。", "zh-hk": "用手摸蟾蜍會令你生疣。", "zh-cn": "手摸蟾蜍会让你长疣。" },
        { en: "A toad spends much of its life on land and returns to water mainly to breed.", "zh-tw": "蟾蜍一生大部分時間待在陸地上，主要是為了繁殖才回到水裡。", "zh-hk": "蟾蜍一世人大部分時間都喺陸地度，主要係為咗繁殖先返去水入面。", "zh-cn": "蟾蜍一生大部分时间待在陆地上，主要是为了繁殖才回到水里。" }
      ], lie: 1,
      why: { en: "Warts are caused by a human virus (HPV). The bumps on a toad are its own glands and cannot pass warts to you.", "zh-tw": "疣是由一種人類病毒（HPV）引起的。蟾蜍身上的凸起是牠自己的腺體，不會把疣傳給你。", "zh-hk": "疣係由一種人類病毒（HPV）引起。蟾蜍身上啲凸起係佢自己嘅腺體，唔會將疣傳俾你。", "zh-cn": "疣是由一种人类病毒（HPV）引起的。蟾蜍身上的凸起是它自己的腺体，不会把疣传给你。" } },

    { topic: { en: "Tomatoes", "zh-tw": "番茄", "zh-hk": "番茄", "zh-cn": "西红柿" },
      s: [
        { en: "Botanically, a tomato is a vegetable, not a fruit.", "zh-tw": "從植物學來看，番茄是蔬菜，不是水果。", "zh-hk": "以植物學嚟講，番茄係蔬菜，唔係生果。", "zh-cn": "从植物学来看，西红柿是蔬菜，不是水果。" },
        { en: "Tomatoes belong to the nightshade family, alongside potatoes and peppers.", "zh-tw": "番茄屬於茄科，和馬鈴薯、辣椒是一家。", "zh-hk": "番茄屬於茄科，同薯仔、辣椒係一家人。", "zh-cn": "西红柿属于茄科，和土豆、辣椒是一家。" },
        { en: "In an 1893 case, the US Supreme Court ruled that tomatoes should be taxed as vegetables.", "zh-tw": "在 1893 年的一宗案件裡，美國最高法院裁定番茄應該當作蔬菜來課稅。", "zh-hk": "喺 1893 年一宗案件入面，美國最高法院裁定番茄應該當蔬菜嚟收稅。", "zh-cn": "在 1893 年的一宗案件里，美国最高法院裁定西红柿应该当作蔬菜来纳税。" }
      ], lie: 0,
      why: { en: "Botanically a tomato is a fruit: it grows from a flower and holds seeds. 'Vegetable' is a kitchen and legal label, not a botanical one.", "zh-tw": "從植物學看，番茄是水果，因為它由花長成、裡面有種子。「蔬菜」是廚房和法律上的說法，不是植物學的分類。", "zh-hk": "以植物學嚟講，番茄係生果，因為佢由花生成、入面有種子。「蔬菜」係廚房同法律上嘅講法，唔係植物學嘅分類。", "zh-cn": "从植物学看，西红柿是水果，因为它由花长成、里面有种子。「蔬菜」是厨房和法律上的说法，不是植物学的分类。" } },

    { topic: { en: "The Statue of Liberty", "zh-tw": "自由女神像", "zh-hk": "自由女神像", "zh-cn": "自由女神像" },
      s: [
        { en: "The Statue of Liberty was a gift from France to the United States.", "zh-tw": "自由女神像是法國送給美國的禮物。", "zh-hk": "自由女神像係法國送俾美國嘅禮物。", "zh-cn": "自由女神像是法国送给美国的礼物。" },
        { en: "Its outer skin is copper, only about as thick as two stacked coins.", "zh-tw": "它的外層是銅，厚度大約只有兩枚硬幣疊起來那麼厚。", "zh-hk": "佢嘅外層係銅，厚度大約只係兩枚硬幣疊埋咁厚。", "zh-cn": "它的外层是铜，厚度大约只有两枚硬币叠起来那么厚。" },
        { en: "The statue has been green ever since the day it was unveiled.", "zh-tw": "這座雕像從揭幕那天起就一直是綠色的。", "zh-hk": "呢座雕像由揭幕嗰日起就一直係綠色。", "zh-cn": "这座雕像从揭幕那天起就一直是绿色的。" }
      ], lie: 2,
      why: { en: "It started out the shiny brown of new copper. Decades of weather turned the copper surface green with patina.", "zh-tw": "它一開始是新銅那種亮亮的棕色。經過數十年的風吹雨打，銅的表面才長出綠色的銅綠。", "zh-hk": "佢一開始係新銅嗰種光亮嘅啡色。經過幾十年風吹雨打，銅嘅表面先形成綠色嘅銅綠。", "zh-cn": "它一开始是新铜那种亮亮的棕色。经过数十年的风吹雨打，铜的表面才长出绿色的铜绿。" } },

    { topic: { en: "Red hair", "zh-tw": "紅髮", "zh-hk": "紅頭髮", "zh-cn": "红头发" },
      s: [
        { en: "Red hair comes from a variation in a gene called MC1R.", "zh-tw": "紅髮源自一個叫 MC1R 的基因的變異。", "zh-hk": "紅頭髮源自一個叫 MC1R 嘅基因嘅變異。", "zh-cn": "红头发源自一个叫 MC1R 的基因的变异。" },
        { en: "Redheads are dying out and will disappear within a few generations.", "zh-tw": "紅髮的人正在消失，再過幾代就會完全絕跡。", "zh-hk": "紅頭髮嘅人正喺度消失，再過幾代就會完全絕跡。", "zh-cn": "红头发的人正在消失，再过几代就会完全绝迹。" },
        { en: "Red is the rarest natural hair colour, in only a small percentage of people.", "zh-tw": "紅色是最罕見的天然髮色，只出現在一小部分人身上。", "zh-hk": "紅色係最罕見嘅天然髮色，淨係出現喺一小部分人身上。", "zh-cn": "红色是最罕见的天然发色，只出现在一小部分人身上。" }
      ], lie: 1,
      why: { en: "The red-hair gene is recessive, so it can skip generations, but it keeps getting passed along. It is not vanishing.", "zh-tw": "紅髮基因是隱性的，所以可能隔代出現，但它會一直傳下去，並不會消失。", "zh-hk": "紅頭髮嘅基因係隱性，所以可能隔代先出現，但佢會一直傳落去，唔會消失。", "zh-cn": "红头发的基因是隐性的，所以可能隔代出现，但它会一直传下去，并不会消失。" } },

    { topic: { en: "The full moon", "zh-tw": "滿月", "zh-hk": "滿月", "zh-cn": "满月" },
      s: [
        { en: "Hospitals and police see a real surge in crime and chaos on a full-moon night.", "zh-tw": "在滿月的夜晚，醫院和警察真的會遇到犯罪和混亂的高峰。", "zh-hk": "喺滿月嘅夜晚，醫院同警察真係會遇到犯罪同混亂嘅高峰。", "zh-cn": "在满月的夜晚，医院和警察真的会遇到犯罪和混乱的高峰。" },
        { en: "The Moon always shows us the same face, because it turns once for every orbit.", "zh-tw": "月球永遠只給我們看同一面，因為它每繞地球一圈就自轉一圈。", "zh-hk": "月球永遠只俾我哋睇同一面，因為佢每繞地球一圈就自轉一圈。", "zh-cn": "月球永远只给我们看同一面，因为它每绕地球一圈就自转一圈。" },
        { en: "A full moon happens when Earth sits between the Sun and the Moon.", "zh-tw": "滿月發生在地球剛好處於太陽和月球之間的時候。", "zh-hk": "滿月發生喺地球啱啱喺太陽同月球中間嗰陣。", "zh-cn": "满月发生在地球刚好处于太阳和月球之间的时候。" }
      ], lie: 0,
      why: { en: "Big studies find no link between the full moon and crime, births or emergency visits. We remember the wild nights and forget the quiet ones.", "zh-tw": "大型研究都找不到滿月與犯罪、生產或急診之間的關聯。我們只是記得那些瘋狂的夜晚，忘了平靜的。", "zh-hk": "大型研究都搵唔到滿月同犯罪、生仔或者急症之間有關聯。我哋只係記得嗰啲癲狂嘅夜晚，唔記得平靜嗰啲。", "zh-cn": "大型研究都找不到满月与犯罪、生产或急诊之间的关联。我们只是记得那些疯狂的夜晚，忘了平静的。" } },

    { topic: { en: "The vacuum of space", "zh-tw": "太空真空", "zh-hk": "太空真空", "zh-cn": "太空真空" },
      s: [
        { en: "There is no sound in the vacuum of space, because sound needs a medium to travel through.", "zh-tw": "太空的真空裡沒有聲音，因為聲音需要介質才能傳播。", "zh-hk": "太空嘅真空入面冇聲，因為聲音要有介質先傳得到。", "zh-cn": "太空的真空里没有声音，因为声音需要介质才能传播。" },
        { en: "Space is not perfectly empty: it holds a thin scattering of gas and dust.", "zh-tw": "太空並不是完全空無一物，裡面有稀薄的氣體和塵埃。", "zh-hk": "太空唔係完全乜都冇，入面有稀薄嘅氣體同塵埃。", "zh-cn": "太空并不是完全空无一物，里面有稀薄的气体和尘埃。" },
        { en: "A person exposed to space with no suit would instantly freeze solid and explode.", "zh-tw": "沒有穿太空衣就暴露在太空中的人，會瞬間凍成冰塊並爆炸。", "zh-hk": "冇著太空衣就暴露喺太空嘅人，會瞬間凍成冰再爆炸。", "zh-cn": "没有穿宇航服就暴露在太空中的人，会瞬间冻成冰块并爆炸。" }
      ], lie: 2,
      why: { en: "With no air to carry heat off, you would not freeze quickly, and your skin holds you together, so no exploding. Passing out from lack of oxygen in seconds is the real danger.", "zh-tw": "因為沒有空氣帶走熱量，人不會很快結凍；皮膚也會把身體固定住，不會爆炸。真正的危險是幾秒內就會因缺氧而昏迷。", "zh-hk": "因為冇空氣帶走熱量，人唔會好快結冰；皮膚亦會將身體固定住，唔會爆。真正嘅危險係幾秒內就會因為缺氧而暈低。", "zh-cn": "因为没有空气带走热量，人不会很快结冰；皮肤也会把身体固定住，不会爆炸。真正的危险是几秒内就会因缺氧而昏迷。" } },

    { topic: { en: "Twinkies", "zh-tw": "Twinkie 蛋糕", "zh-hk": "Twinkie 蛋糕", "zh-cn": "Twinkie 蛋糕" },
      s: [
        { en: "A Twinkie never goes stale and can sit on a shelf for decades.", "zh-tw": "Twinkie 永遠不會壞，可以在架上放幾十年。", "zh-hk": "Twinkie 永遠都唔會壞，可以喺架上面擺幾十年。", "zh-cn": "Twinkie 永远不会坏，可以在货架上放几十年。" },
        { en: "The Twinkie was invented in Illinois in the 1930s.", "zh-tw": "Twinkie 是 1930 年代在美國伊利諾州發明的。", "zh-hk": "Twinkie 係 1930 年代喺美國伊利諾州發明嘅。", "zh-cn": "Twinkie 是 1930 年代在美国伊利诺伊州发明的。" },
        { en: "The original Twinkie filling was banana-flavoured, not vanilla.", "zh-tw": "最早的 Twinkie 夾心是香蕉味的，不是香草味。", "zh-hk": "最早嘅 Twinkie 夾心係香蕉味，唔係雲呢拿味。", "zh-cn": "最早的 Twinkie 夹心是香蕉味的，不是香草味。" }
      ], lie: 0,
      why: { en: "A Twinkie's real shelf life is around 45 days. The 'lasts forever' idea is a joke that people took literally.", "zh-tw": "Twinkie 真正的保存期限大約只有 45 天。「放不壞」是個玩笑，卻被人當真了。", "zh-hk": "Twinkie 真正嘅保存期限大約只有 45 日。「放唔壞」係個玩笑，但俾人當咗真。", "zh-cn": "Twinkie 真正的保质期大约只有 45 天。「放不坏」是个玩笑，却被人当真了。" } },

    { topic: { en: "Bee stings", "zh-tw": "蜜蜂螫人", "zh-hk": "蜜蜂針人", "zh-cn": "蜜蜂蜇人" },
      s: [
        { en: "A honeybee that stings a person usually dies, because its barbed stinger tears loose.", "zh-tw": "螫了人的蜜蜂通常會死，因為牠帶倒鉤的螫針會被扯下來。", "zh-hk": "針咗人嘅蜜蜂通常會死，因為佢帶倒鉤嘅針會俾扯甩。", "zh-cn": "蜇了人的蜜蜂通常会死，因为它带倒钩的蜇针会被扯下来。" },
        { en: "Every kind of bee dies after it uses its sting.", "zh-tw": "每一種蜜蜂用了螫針之後都會死。", "zh-hk": "每一種蜜蜂用咗針之後都會死。", "zh-cn": "每一种蜜蜂用了蜇针之后都会死。" },
        { en: "Only female bees can sting, because the stinger evolved from an egg-laying organ.", "zh-tw": "只有雌蜂會螫人，因為螫針是從產卵的器官演化來的。", "zh-hk": "只有雌蜂會針人，因為針係由產卵嘅器官演化出嚟嘅。", "zh-cn": "只有雌蜂会蜇人，因为蜇针是从产卵的器官演化来的。" }
      ], lie: 1,
      why: { en: "Honeybees die because their barbed sting stays stuck in skin. Bumblebees and most other bees have smooth stings and can sting again and again.", "zh-tw": "蜜蜂會死，是因為牠帶倒鉤的螫針會卡在皮膚裡。大黃蜂和大多數其他蜂類的螫針很光滑，可以一再螫人。", "zh-hk": "蜜蜂會死，係因為佢帶倒鉤嘅針會卡喺皮膚度。大黃蜂同大多數其他蜂嘅針好滑，可以針完又針。", "zh-cn": "蜜蜂会死，是因为它带倒钩的蜇针会卡在皮肤里。大黄蜂和大多数其他蜂类的蜇针很光滑，可以一再蜇人。" } },

    { topic: { en: "Lobsters", "zh-tw": "龍蝦", "zh-hk": "龍蝦", "zh-cn": "龙虾" },
      s: [
        { en: "A lobster can regrow a claw it has lost, over several molts.", "zh-tw": "龍蝦失去的螯可以在幾次脫殼後長回來。", "zh-hk": "龍蝦甩咗嘅螯，可以喺甩幾次殼之後生返。", "zh-cn": "龙虾失去的螯可以在几次蜕壳后长回来。" },
        { en: "To grow bigger, a lobster must shed its shell and build a new one.", "zh-tw": "龍蝦要長大，就得脫掉舊殼再長出新的一層。", "zh-hk": "龍蝦想大隻啲，就要甩咗個舊殼再生個新嘅。", "zh-cn": "龙虾要长大，就得蜕掉旧壳再长出新的一层。" },
        { en: "Lobsters are biologically immortal and never die of old age.", "zh-tw": "龍蝦是生物學上不死的，永遠不會老死。", "zh-hk": "龍蝦喺生物學上係唔死嘅，永遠都唔會老死。", "zh-cn": "龙虾在生物学上是不死的，永远不会老死。" }
      ], lie: 2,
      why: { en: "Lobsters keep growing for life, but they do age. Molting gets harder as they get bigger, and in the end it kills them.", "zh-tw": "龍蝦一輩子都在長大，但牠們確實會老。體型越大，脫殼越吃力，最後脫殼會要了牠們的命。", "zh-hk": "龍蝦一世都喺度大，但佢哋真係會老。越大隻，甩殼越辛苦，最後甩殼會攞咗佢哋條命。", "zh-cn": "龙虾一辈子都在长大，但它们确实会老。体型越大，蜕壳越吃力，最后蜕壳会要了它们的命。" } },

    { topic: { en: "Mercury", "zh-tw": "水星", "zh-hk": "水星", "zh-cn": "水星" },
      s: [
        { en: "Mercury is the hottest planet, because it orbits closest to the Sun.", "zh-tw": "水星是最熱的行星，因為它繞太陽繞得最近。", "zh-hk": "水星係最熱嘅行星，因為佢繞太陽繞得最近。", "zh-cn": "水星是最热的行星，因为它绕太阳绕得最近。" },
        { en: "Mercury is the smallest planet in the Solar System.", "zh-tw": "水星是太陽系裡最小的行星。", "zh-hk": "水星係太陽系入面最細嘅行星。", "zh-cn": "水星是太阳系里最小的行星。" },
        { en: "A year on Mercury lasts only 88 Earth days.", "zh-tw": "水星上的一年只有 88 個地球日。", "zh-hk": "水星上嘅一年只係得 88 個地球日。", "zh-cn": "水星上的一年只有 88 个地球日。" }
      ], lie: 0,
      why: { en: "Venus is hotter. Its thick atmosphere traps heat like a blanket, holding it near 460°C — hotter than Mercury, even though Venus is farther from the Sun.", "zh-tw": "金星更熱。它厚厚的大氣層像棉被一樣把熱鎖住，讓表面維持在攝氏 460 度左右，即使離太陽比較遠，還是比水星熱。", "zh-hk": "金星仲熱。佢厚厚嘅大氣層好似張棉胎咁把熱鎖住，令表面維持喺攝氏 460 度左右，就算離太陽遠啲，都仲熱過水星。", "zh-cn": "金星更热。它厚厚的大气层像棉被一样把热锁住，让表面维持在摄氏 460 度左右，即使离太阳比较远，还是比水星热。" } },

    { topic: { en: "Snakes", "zh-tw": "蛇", "zh-hk": "蛇", "zh-cn": "蛇" },
      s: [
        { en: "A snake 'smells' its surroundings by flicking its tongue to catch scent particles.", "zh-tw": "蛇會吐信，用舌頭去捕捉氣味分子，藉此「聞」周遭的環境。", "zh-hk": "蛇會伸條脷出嚟捉住啲氣味分子，用嚟「聞」周圍嘅環境。", "zh-cn": "蛇会吐信，用舌头去捕捉气味分子，借此「闻」周围的环境。" },
        { en: "Snakes have no eyelids, so they never blink.", "zh-tw": "蛇沒有眼皮，所以牠們不會眨眼。", "zh-hk": "蛇冇眼皮，所以佢哋唔會眨眼。", "zh-cn": "蛇没有眼皮，所以它们不会眨眼。" },
        { en: "A snake dislocates its jaw to swallow prey wider than its own head.", "zh-tw": "蛇會把下顎脫臼，才能吞下比自己頭還寬的獵物。", "zh-hk": "蛇會將下顎甩骹，先至吞得落比自己個頭仲闊嘅獵物。", "zh-cn": "蛇会把下颚脱臼，才能吞下比自己头还宽的猎物。" }
      ], lie: 2,
      why: { en: "The jaw never dislocates. The two halves of the lower jaw are joined by a stretchy ligament that lets them spread apart and then close up again.", "zh-tw": "下顎根本不會脫臼。下顎的左右兩半是由一條有彈性的韌帶連著，可以撐開再合回去。", "zh-hk": "個下顎根本唔會甩骹。下顎左右兩邊係由一條有彈性嘅韌帶連住，可以撐開咗再合返埋。", "zh-cn": "下颚根本不会脱臼。下颚的左右两半是由一条有弹性的韧带连着，可以撑开再合回去。" } },

    { topic: { en: "Quicksand", "zh-tw": "流沙", "zh-hk": "流沙", "zh-cn": "流沙" },
      s: [
        { en: "Quicksand is ordinary sand so full of water that it can no longer hold up weight.", "zh-tw": "流沙其實是被水浸透的普通沙子，飽含水分後就撐不住重量了。", "zh-hk": "流沙其實係俾水浸透咗嘅普通沙，吸滿水之後就撐唔起重量。", "zh-cn": "流沙其实是被水浸透的普通沙子，饱含水分后就撑不住重量了。" },
        { en: "Quicksand can look completely solid until you step onto it.", "zh-tw": "流沙在你踩上去之前，看起來可以像堅實的地面一樣。", "zh-hk": "流沙喺你踩落去之前，睇落去可以好似實淨嘅地面咁。", "zh-cn": "流沙在你踩上去之前，看起来可以像坚实的地面一样。" },
        { en: "Quicksand drags a person all the way under and drowns them.", "zh-tw": "流沙會把人整個往下拉，把人淹死。", "zh-hk": "流沙會將人成個扯落去，浸死佢。", "zh-cn": "流沙会把人整个往下拉，把人淹死。" }
      ], lie: 2,
      why: { en: "A human body is less dense than quicksand, so you float and cannot sink past your waist. The real danger is being stuck there when the tide or weather turns — not going under.", "zh-tw": "人體的密度比流沙低，所以人會浮起來，頂多陷到腰部，不會整個沉下去。真正的危險是被困住後遇上漲潮或變天，而不是沉下去。", "zh-hk": "人體嘅密度比流沙低，所以人會浮起，最多陷到腰度，唔會成個沉落去。真正嘅危險係俾困住之後撞正漲潮或者變天，而唔係沉落去。", "zh-cn": "人体的密度比流沙低，所以人会浮起来，顶多陷到腰部，不会整个沉下去。真正的危险是被困住后遇上涨潮或变天，而不是沉下去。" } },

    { topic: { en: "Thomas Edison", "zh-tw": "愛迪生", "zh-hk": "愛迪生", "zh-cn": "爱迪生" },
      s: [
        { en: "Thomas Edison invented the very first electric light bulb.", "zh-tw": "愛迪生發明了世界上第一顆電燈泡。", "zh-hk": "愛迪生發明咗全世界第一個電燈膽。", "zh-cn": "爱迪生发明了世界上第一颗电灯泡。" },
        { en: "Edison held more than a thousand US patents in his name.", "zh-tw": "愛迪生名下擁有超過一千項美國專利。", "zh-hk": "愛迪生名下有超過一千項美國專利。", "zh-cn": "爱迪生名下拥有超过一千项美国专利。" },
        { en: "Edison built one of the world's first industrial research labs, at Menlo Park.", "zh-tw": "愛迪生在門洛帕克建立了世界上最早的工業研究實驗室之一。", "zh-hk": "愛迪生喺門洛帕克起咗全世界最早嘅工業研究實驗室之一。", "zh-cn": "爱迪生在门洛帕克建立了世界上最早的工业研究实验室之一。" }
      ], lie: 0,
      why: { en: "Working bulbs existed decades before him. Edison's team made one that lasted long enough to sell — an improvement, not the invention.", "zh-tw": "在他之前幾十年就已經有能用的燈泡。愛迪生的團隊做出的是一顆夠耐用、能拿來賣的燈泡，那是改良，不是最早的發明。", "zh-hk": "喺佢之前幾十年就已經有得用嘅燈膽。愛迪生嘅團隊整出嚟嘅，係一個夠耐用、賣得出嘅燈膽，嗰個係改良，唔係最早嘅發明。", "zh-cn": "在他之前几十年就已经有能用的灯泡。爱迪生的团队做出的是一颗够耐用、能拿来卖的灯泡，那是改良，不是最早的发明。" } },

    { topic: { en: "Mosquitoes", "zh-tw": "蚊子", "zh-hk": "蚊", "zh-cn": "蚊子" },
      s: [
        { en: "Only female mosquitoes bite, because they need blood to make their eggs.", "zh-tw": "只有母蚊會叮人，因為牠們需要血液才能產卵。", "zh-hk": "只有乸蚊先會叮人，因為佢哋要有血先生到卵。", "zh-cn": "只有母蚊会叮人，因为它们需要血液才能产卵。" },
        { en: "Mosquitoes go for people whose blood is 'sweeter'.", "zh-tw": "蚊子專挑血比較「甜」的人叮。", "zh-hk": "蚊專揀啲血比較「甜」嘅人嚟叮。", "zh-cn": "蚊子专挑血比较「甜」的人叮。" },
        { en: "Mosquitoes kill more people each year than any other animal.", "zh-tw": "蚊子每年害死的人，比任何其他動物都多。", "zh-hk": "蚊每年整死嘅人，多過任何其他動物。", "zh-cn": "蚊子每年害死的人，比任何其他动物都多。" }
      ], lie: 1,
      why: { en: "There is no such thing as 'sweet blood'. Mosquitoes track carbon dioxide, body heat and skin chemistry — not sugar in your blood.", "zh-tw": "根本沒有「血比較甜」這回事。蚊子是靠二氧化碳、體溫和皮膚上的氣味找人，不是靠血裡的糖分。", "zh-hk": "根本冇「血甜啲」呢回事。蚊係靠二氧化碳、體溫同皮膚上面嘅氣味搵人，唔係靠血入面嘅糖。", "zh-cn": "根本没有「血比较甜」这回事。蚊子是靠二氧化碳、体温和皮肤上的气味找人，不是靠血里的糖分。" } },

    { topic: { en: "The Nobel Prize", "zh-tw": "諾貝爾獎", "zh-hk": "諾貝爾獎", "zh-cn": "诺贝尔奖" },
      s: [
        { en: "Alfred Nobel made his fortune inventing dynamite.", "zh-tw": "諾貝爾是靠發明炸藥致富的。", "zh-hk": "諾貝爾係靠發明炸藥發達嘅。", "zh-cn": "诺贝尔是靠发明炸药致富的。" },
        { en: "There is no Nobel Prize in mathematics because a mathematician once had an affair with Nobel's wife.", "zh-tw": "諾貝爾獎沒有數學獎，是因為當年有個數學家和諾貝爾的太太有染。", "zh-hk": "諾貝爾獎冇數學獎，係因為當年有個數學家同諾貝爾個老婆有路。", "zh-cn": "诺贝尔奖没有数学奖，是因为当年有个数学家和诺贝尔的太太有染。" },
        { en: "The first Nobel Prizes were handed out in 1901.", "zh-tw": "第一屆諾貝爾獎是在 1901 年頒發的。", "zh-hk": "第一屆諾貝爾獎係喺 1901 年頒嘅。", "zh-cn": "第一届诺贝尔奖是在 1901 年颁发的。" }
      ], lie: 1,
      why: { en: "Nobel never married, so there was no wife and no affair. He simply picked the fields he cared about, and mathematics was not one of them.", "zh-tw": "諾貝爾一生從未結婚，根本沒有太太，也就沒有什麼外遇。他只是選了自己看重的幾個領域，而數學不在其中。", "zh-hk": "諾貝爾一世都冇結過婚，根本冇老婆，亦都冇咩外遇。佢只係揀咗自己睇重嘅幾個範疇，而數學唔喺入面。", "zh-cn": "诺贝尔一生从未结婚，根本没有太太，也就没有什么外遇。他只是选了自己看重的几个领域，而数学不在其中。" } },

    { topic: { en: "Roman feasts", "zh-tw": "羅馬人的宴會", "zh-hk": "羅馬人嘅宴會", "zh-cn": "罗马人的宴会" },
      s: [
        { en: "Rich Romans built special rooms called 'vomitoria', where they threw up so they could go back and keep eating.", "zh-tw": "有錢的羅馬人蓋了叫「嘔吐室」（vomitorium）的專用房間，讓他們吐完可以再回去繼續吃。", "zh-hk": "有錢嘅羅馬人起咗啲叫「嘔吐室」（vomitorium）嘅專用房，等佢哋嘔完可以返去繼續食。", "zh-cn": "有钱的罗马人盖了叫「呕吐室」（vomitorium）的专用房间，让他们吐完可以再回去继续吃。" },
        { en: "At a formal Roman dinner, guests ate lying down on couches, propped up on one elbow.", "zh-tw": "在正式的羅馬晚宴上，賓客是躺在臥榻上、用一隻手肘撐著身子進食的。", "zh-hk": "喺正式嘅羅馬晚宴，賓客係瞓喺臥榻上面、用一隻手踭撐住身體嚟食嘢嘅。", "zh-cn": "在正式的罗马晚宴上，宾客是躺在卧榻上、用一只手肘撑着身子进食的。" },
        { en: "A lavish Roman banquet might serve dishes such as dormice and flamingo.", "zh-tw": "奢華的羅馬宴席上，可能會端出睡鼠和紅鶴之類的菜色。", "zh-hk": "豪華嘅羅馬宴席，可能會上到睡鼠同紅鶴之類嘅菜。", "zh-cn": "奢华的罗马宴席上，可能会端出睡鼠和火烈鸟之类的菜色。" }
      ], lie: 0,
      why: { en: "A 'vomitorium' was actually a passage that let a crowd spew out of an amphitheatre — from the Latin for 'to spew out'. It never meant a room for being sick.", "zh-tw": "vomitorium 其實是圓形劇場裡讓人群「湧出」的通道，字源是拉丁文的「噴出」，從來不是嘔吐用的房間。", "zh-hk": "vomitorium 其實係圓形劇場入面畀人群「湧出」嘅通道，個字源自拉丁文嘅「噴出」，從來都唔係嘔吐用嘅房。", "zh-cn": "vomitorium 其实是圆形剧场里让人群「涌出」的通道，字源是拉丁文的「喷出」，从来不是呕吐用的房间。" } },

    { topic: { en: "Reading in dim light", "zh-tw": "在昏暗光線下看書", "zh-hk": "喺暗燈下睇書", "zh-cn": "在昏暗光线下看书" },
      s: [
        { en: "Reading in dim light can tire your eyes and bring on a headache.", "zh-tw": "在昏暗的光線下看書，可能會讓眼睛疲勞，甚至引發頭痛。", "zh-hk": "喺暗燈下睇書，可能會令眼攰，甚至頭痛。", "zh-cn": "在昏暗的光线下看书，可能会让眼睛疲劳，甚至引发头痛。" },
        { en: "Reading in dim light does permanent harm to your eyesight.", "zh-tw": "在昏暗光線下看書，會對視力造成永久的傷害。", "zh-hk": "喺暗燈下睇書，會對視力造成永久嘅傷害。", "zh-cn": "在昏暗光线下看书，会对视力造成永久的伤害。" },
        { en: "In low light, your pupils grow wider to let more light in.", "zh-tw": "光線不足時，瞳孔會放大，好讓更多光線進入。", "zh-hk": "光線唔夠嗰陣，瞳孔會擴大，等多啲光射入嚟。", "zh-cn": "光线不足时，瞳孔会放大，好让更多光线进入。" }
      ], lie: 1,
      why: { en: "Dim light strains and tires the eyes, but the effect wears off. It leaves no lasting damage to your vision.", "zh-tw": "昏暗的光線會讓眼睛吃力、疲勞，但這種感覺會過去，並不會對視力留下長久的傷害。", "zh-hk": "暗燈會令眼睛辛苦、攰，但呢種感覺會過去，唔會對視力留低長久嘅傷害。", "zh-cn": "昏暗的光线会让眼睛吃力、疲劳，但这种感觉会过去，并不会对视力留下长久的伤害。" } },

    { topic: { en: "Watermelon", "zh-tw": "西瓜", "zh-hk": "西瓜", "zh-cn": "西瓜" },
      s: [
        { en: "A watermelon is more than nine-tenths water.", "zh-tw": "西瓜有超過九成是水分。", "zh-hk": "西瓜有超過九成都係水。", "zh-cn": "西瓜有超过九成是水分。" },
        { en: "Watermelon is a cousin of the cucumber and the pumpkin.", "zh-tw": "西瓜和小黃瓜、南瓜是親戚。", "zh-hk": "西瓜同青瓜、南瓜係親戚。", "zh-cn": "西瓜和黄瓜、南瓜是亲戚。" },
        { en: "If you swallow a watermelon seed, a watermelon can grow inside your stomach.", "zh-tw": "如果吞下西瓜籽，肚子裡就會長出一顆西瓜。", "zh-hk": "如果吞咗粒西瓜籽落肚，個胃裡面就會生出一個西瓜。", "zh-cn": "如果吞下西瓜籽，肚子里就会长出一颗西瓜。" }
      ], lie: 2,
      why: { en: "A seed needs soil, light and time to grow. Your stomach offers none of these, and its acid breaks the seed down instead.", "zh-tw": "種子要發芽，需要泥土、光線和時間。胃裡這些一樣都沒有，胃酸反而會把種子分解掉。", "zh-hk": "種子要發芽，需要泥土、光同時間。個胃裡面呢啲一樣都冇，胃酸反而會將粒籽分解咗。", "zh-cn": "种子要发芽，需要泥土、光线和时间。胃里这些一样都没有，胃酸反而会把种子分解掉。" } },


  ];
})();
