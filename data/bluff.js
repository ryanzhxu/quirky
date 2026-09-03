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

    { topic: { en: "The Great Wall of China", "zh-tw": "萬里長城", "zh-hk": "萬里長城", "zh-cn": "万里长城" },
      s: [
        { en: "The Wall was built and rebuilt over many centuries by different dynasties.", "zh-tw": "長城是由不同朝代花了好幾百年一段一段修築、重建而成的。", "zh-hk": "長城係由唔同朝代花咗好幾百年一段一段噉起同重建出嚟嘅。", "zh-cn": "长城是由不同朝代花了好几百年一段一段修筑、重建而成的。" },
        { en: "It is not one single wall, but many separate sections that do not all join up.", "zh-tw": "它不是一道連續的牆，而是許多互不相連的獨立段落。", "zh-hk": "佢唔係一道連住嘅牆，而係好多互相唔連埋嘅獨立段落。", "zh-cn": "它不是一道连续的墙，而是许多互不相连的独立段落。" },
        { en: "The Wall is the only human-made object you can see from space with the naked eye.", "zh-tw": "長城是唯一能用肉眼從太空看到的人造物。", "zh-hk": "長城係唯一可以用肉眼喺太空睇到嘅人造物。", "zh-cn": "长城是唯一能用肉眼从太空看到的人造物。" }
      ], lie: 2,
      why: { en: "You cannot pick the Wall out with the naked eye from orbit — it is long but very narrow, and astronauts confirm it just blends in.", "zh-tw": "從軌道上用肉眼根本認不出長城，它雖然長，卻非常窄，太空人也證實它就是融進了地表。", "zh-hk": "喺軌道上用肉眼根本認唔到長城，佢雖然長，但係好窄，太空人都證實佢就係融咗入地表。", "zh-cn": "从轨道上用肉眼根本认不出长城，它虽然长，却非常窄，宇航员也证实它就是融进了地表。" } },

    { topic: { en: "Lightning", "zh-tw": "閃電", "zh-hk": "閃電", "zh-cn": "闪电" },
      s: [
        { en: "Lightning never strikes the same place twice.", "zh-tw": "閃電從不會打中同一個地方兩次。", "zh-hk": "閃電從來唔會打中同一個地方兩次。", "zh-cn": "闪电从不会击中同一个地方两次。" },
        { en: "A lightning bolt is several times hotter than the surface of the Sun.", "zh-tw": "一道閃電比太陽表面還要熱上好幾倍。", "zh-hk": "一道閃電比太陽表面仲要熱幾倍。", "zh-cn": "一道闪电比太阳表面还要热上好几倍。" },
        { en: "Tall buildings like the Empire State Building are hit many times every year.", "zh-tw": "帝國大廈之類的高樓，每年都會被打中很多次。", "zh-hk": "好似帝國大廈噉嘅高樓，每年都會俾閃電打中好多次。", "zh-cn": "像帝国大厦这样的高楼，每年都会被击中很多次。" }
      ], lie: 0,
      why: { en: "Tall, pointed things get struck again and again — the Empire State Building alone is hit around 20 to 25 times a year.", "zh-tw": "又高又尖的東西會一再被打中，光是帝國大廈每年就被打中大約 20 到 25 次。", "zh-hk": "又高又尖嘅嘢會一次又一次俾閃電打中，單係帝國大廈每年就俾打中大約 20 到 25 次。", "zh-cn": "又高又尖的东西会一再被击中，光是帝国大厦每年就被击中大约 20 到 25 次。" } },

    { topic: { en: "Sharks", "zh-tw": "鯊魚", "zh-hk": "鯊魚", "zh-cn": "鲨鱼" },
      s: [
        { en: "Sharks have skeletons made of cartilage, not bone.", "zh-tw": "鯊魚的骨骼是軟骨，不是硬骨。", "zh-hk": "鯊魚嘅骨骼係軟骨，唔係硬骨。", "zh-cn": "鲨鱼的骨骼是软骨，不是硬骨。" },
        { en: "Sharks are the one animal that cannot get cancer.", "zh-tw": "鯊魚是唯一不會得癌症的動物。", "zh-hk": "鯊魚係唯一唔會生癌嘅動物。", "zh-cn": "鲨鱼是唯一不会得癌症的动物。" },
        { en: "Sharks have been around longer than trees have.", "zh-tw": "鯊魚存在的時間比樹木還要久。", "zh-hk": "鯊魚存在嘅時間比樹仲要耐。", "zh-cn": "鲨鱼存在的时间比树木还要久。" }
      ], lie: 1,
      why: { en: "Sharks do get cancer, tumours included. The myth helped sell shark-cartilage pills that never worked.", "zh-tw": "鯊魚會得癌症，也會長腫瘤。這個迷思曾被用來推銷根本沒效的鯊魚軟骨保健品。", "zh-hk": "鯊魚會生癌，一樣會生腫瘤。呢個傳言曾經俾人攞嚟賣啲根本冇用嘅鯊魚軟骨補充丸。", "zh-cn": "鲨鱼会得癌症，也会长肿瘤。这个说法曾被用来推销根本没效的鲨鱼软骨保健品。" } },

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

    { topic: { en: "Bananas", "zh-tw": "香蕉", "zh-hk": "香蕉", "zh-cn": "香蕉" },
      s: [
        { en: "Most export bananas are clones, grown from cuttings rather than seeds.", "zh-tw": "大部分外銷香蕉都是複製品，用分株而不是種子種出來的。", "zh-hk": "大部分出口香蕉都係複製品，用分株而唔係種子種出嚟嘅。", "zh-cn": "大部分出口香蕉都是克隆的，用分株而不是种子种出来的。" },
        { en: "Bananas grow on tall banana trees.", "zh-tw": "香蕉長在高大的香蕉樹上。", "zh-hk": "香蕉係長喺高大嘅香蕉樹上面。", "zh-cn": "香蕉长在高大的香蕉树上。" },
        { en: "Bananas are faintly radioactive, because of the potassium in them.", "zh-tw": "香蕉帶有微弱的放射性，因為裡面含有鉀。", "zh-hk": "香蕉帶有微弱嘅放射性，因為裡面含有鉀。", "zh-cn": "香蕉带有微弱的放射性，因为里面含有钾。" }
      ], lie: 1,
      why: { en: "The banana plant is a giant herb, not a tree. Its 'trunk' is a tightly packed bundle of leaf bases with no wood in it.", "zh-tw": "香蕉其實是一種巨大的草本植物，不是樹。它的「樹幹」是一束緊緊包在一起的葉柄，裡面沒有木質。", "zh-hk": "香蕉其實係一種巨大嘅草本植物，唔係樹。佢個「樹幹」係一紮緊緊包埋一齊嘅葉柄，裡面冇木質。", "zh-cn": "香蕉其实是一种巨大的草本植物，不是树。它的“树干”是一束紧紧包在一起的叶柄，里面没有木质。" } },

    { topic: { en: "Blood", "zh-tw": "血液", "zh-hk": "血", "zh-cn": "血液" },
      s: [
        { en: "Blood that is rich in oxygen is a brighter red than blood that is low on it.", "zh-tw": "含氧多的血，顏色比含氧少的血更鮮紅。", "zh-hk": "含氧多嘅血，顏色比含氧少嘅血更加鮮紅。", "zh-cn": "含氧多的血，颜色比含氧少的血更鲜红。" },
        { en: "Veins look blue through the skin because of the way light passes through it.", "zh-tw": "靜脈透過皮膚看起來是藍色的，是因為光線穿過皮膚的方式。", "zh-hk": "靜脈透過皮膚睇落係藍色，係因為光線穿過皮膚嘅方式。", "zh-cn": "静脉透过皮肤看起来是蓝色的，是因为光线穿过皮肤的方式。" },
        { en: "Blood is blue inside your body and only turns red when it meets the air.", "zh-tw": "血液在身體裡是藍色的，碰到空氣才變紅。", "zh-hk": "血喺身體裡面係藍色，掂到空氣先變紅。", "zh-cn": "血液在身体里是蓝色的，碰到空气才变红。" }
      ], lie: 2,
      why: { en: "Human blood is always some shade of red, even inside a vein. It is never blue at any point.", "zh-tw": "人的血液永遠都是某種紅色，就算在靜脈裡也一樣，任何時候都不會是藍色。", "zh-hk": "人嘅血永遠都係某種紅色，就算喺靜脈裡面都一樣，任何時候都唔會係藍色。", "zh-cn": "人的血液永远都是某种红色，就算在静脉里也一样，任何时候都不会是蓝色。" } },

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
      why: { en: "Lemmings do not commit suicide. The myth was cemented by a 1958 nature film that pushed the animals off a cliff for the camera.", "zh-tw": "旅鼠並不會自殺。這個迷思是被一部 1958 年的自然紀錄片坐實的，那部片為了拍攝把旅鼠推下懸崖。", "zh-hk": "旅鼠並唔會自殺。呢個傳言係俾一套 1958 年嘅自然紀錄片坐實嘅，嗰套片為咗影相將旅鼠推落懸崖。", "zh-cn": "旅鼠并不会自杀。这个说法是被一部 1958 年的自然纪录片坐实的，那部片为了拍摄把旅鼠推下悬崖。" } }


  ];
})();
