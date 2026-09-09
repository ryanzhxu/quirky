/* Quirky dataset — Almanac (a shareable historical-fact card, revealed once a
   day). No guess-and-lose mechanic: every entry cycles through this pool via
   Quirky.daily.pickDaily, the same "whole pool before any repeat" mechanism
   wyr/pricecheck/snapcaption use — so the pool size IS days-to-repeat.
   Pilot floor is 8; this pilot ships 10.

   Every `date` is the event's OWN real calendar date, verified against
   well-established historical record before being typed in here. It is NOT
   claimed to match the viewer's actual today — the app's own copy is
   explicit about that (see apps/almanac/app.js's al.dateNote string), so
   this never becomes a false "on this day" claim. Nothing here is invented;
   an entry describing a disputed or time-sensitive "fact" (a record, a
   ranking, anything that could change) does not belong in this file.

   Naming risk, handled deliberately: several entries involve a real named
   person. Where the individual is a truly household-name figure (Armstrong,
   Aldrin, Bell, Fleming, Röntgen, Hillary, Tenzing Norgay, Watson & Crick),
   every locale names them, using each locale's own standard transliteration
   (transcreated, not machine-converted — e.g. Sherpa is 雪巴 in zh-tw/zh-hk
   vs 夏尔巴 in zh-cn, a genuine regional lexical split, not an error). Where
   the individual is not a household name and getting the transliteration
   wrong would be a bigger risk than the value of naming them (Tim
   Berners-Lee, Otto Rohwedder, Arthur Wynne), the Chinese locales describe
   the person by role instead ("a British computer scientist", "a
   journalist") while the English locale still names them, since English
   carries no transliteration risk. The fact itself is identical in
   substance across all 4 locales either way.

   Transcreated like bluff.js/wyr.js, not translated. zh-hk is spoken
   Cantonese 口語，zh-tw is Taiwan Mandarin with zero Cantonese particles and
   zero HK vocabulary (軟體/網路/影片/螢幕，never 軟件/網絡/視頻/屏幕)；zh-cn
   is mainland casual Simplified. Full-width punctuation in all CJK text —
   ，。？！；never the ASCII forms.

   Every zh string in this file needs a native human read before it is
   prod-trusted, zh-tw most of all (register, not just purity, is the risk
   an automated test cannot judge — see CLAUDE.md). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.almanac = {
    categories: {
      exploration: { en: "Exploration", "zh-tw": "探索", "zh-hk": "探索", "zh-cn": "探索" },
      history: { en: "History", "zh-tw": "歷史", "zh-hk": "歷史", "zh-cn": "历史" },
      invention: { en: "Invention", "zh-tw": "發明", "zh-hk": "發明", "zh-cn": "发明" },
      science: { en: "Science", "zh-tw": "科學", "zh-hk": "科學", "zh-cn": "科学" },
      everyday: { en: "Everyday life", "zh-tw": "日常生活", "zh-hk": "日常生活", "zh-cn": "日常生活" }
    },

    list: [
      { id: "moon-landing", date: { y: 1969, m: 7, d: 20 }, category: "exploration",
        headline: {
          en: "Apollo 11's lunar module lands on the Moon, and Neil Armstrong becomes the first person to walk on its surface.",
          "zh-tw": "阿波羅11號的登月艙降落在月球表面，尼爾·阿姆斯壯成為第一個踏上月球的人。",
          "zh-hk": "阿波羅11號嘅登月艙降落喺月球表面，尼爾·阿姆斯壯成為第一個踏上月球嘅人。",
          "zh-cn": "阿波罗11号的登月舱降落在月球表面，尼尔·阿姆斯特朗成为第一个踏上月球的人。"
        },
        detail: {
          en: "Buzz Aldrin joins him about twenty minutes later; together they spend roughly two and a half hours outside the spacecraft.",
          "zh-tw": "大約二十分鐘後，伯茲·艾德林也跟著出艙，兩人在月球表面停留了大約兩個半小時。",
          "zh-hk": "大概二十分鐘之後，巴斯·艾德靈跟住出艙，兩個人喺月球表面逗留咗大約兩個半鐘頭。",
          "zh-cn": "大约二十分钟后，巴兹·奥尔德林也跟着出舱，两人在月球表面停留了大约两个半小时。"
        }
      },
      { id: "berlin-wall", date: { y: 1989, m: 11, d: 9 }, category: "history",
        headline: {
          en: "East Germany opens its borders, and jubilant crowds begin tearing down the Berlin Wall the same night.",
          "zh-tw": "東德宣布開放邊境，興奮的民眾當晚就開始拆除柏林圍牆。",
          "zh-hk": "東德宣布開放邊境，興奮嘅市民即晚就開始拆柏林圍牆。",
          "zh-cn": "东德宣布开放边境，兴奋的民众当晚就开始拆除柏林墙。"
        },
        detail: {
          en: "The wall had divided the city for 28 years; Germany formally reunified less than a year later, in October 1990.",
          "zh-tw": "這座圍牆已經把柏林分隔了28年，不到一年後，德國在1990年10月正式統一。",
          "zh-hk": "呢座圍牆將柏林分隔咗28年，唔夠一年之後，德國喺1990年10月正式統一。",
          "zh-cn": "这座墙已经把柏林分隔了28年，不到一年后，德国在1990年10月正式统一。"
        }
      },
      { id: "telephone-call", date: { y: 1876, m: 3, d: 10 }, category: "invention",
        headline: {
          en: "Alexander Graham Bell places the first successful telephone call, reportedly telling his assistant, \"Mr. Watson, come here, I want to see you.\"",
          "zh-tw": "貝爾打通史上第一通成功的電話，據說他對助手說的是「華生，過來，我想見你」。",
          "zh-hk": "貝爾打通史上第一個成功嘅電話，據講佢同助手講嘅係「華生，過嚟，我想見你」。",
          "zh-cn": "贝尔打通史上第一个成功的电话，据说他对助手说的是「沃森，过来，我想见你」。"
        },
        detail: {
          en: "Bell had filed his telephone patent just three weeks earlier, on February 14.",
          "zh-tw": "貝爾在這通電話的三個星期前，也就是2月14日，才剛申請了電話專利。",
          "zh-hk": "貝爾喺呢個電話之前得三個星期，即係2月14日，先啱啱申請咗電話專利。",
          "zh-cn": "贝尔在这个电话前三个星期，也就是2月14日，才刚申请了电话专利。"
        }
      },
      { id: "penicillin", date: { y: 1928, m: 9, d: 28 }, category: "science",
        headline: {
          en: "Bacteriologist Alexander Fleming notices mould growing in a petri dish is killing the bacteria around it — the discovery that becomes penicillin.",
          "zh-tw": "細菌學家弗萊明發現培養皿裡的黴菌正在殺死周圍的細菌——這個觀察後來催生了盤尼西林。",
          "zh-hk": "細菌學家弗萊明發現培養皿裡面嘅黴菌喺度殺緊周圍嘅細菌——呢個觀察後嚟催生咗盤尼西林。",
          "zh-cn": "细菌学家弗莱明发现培养皿里的霉菌正在杀死周围的细菌——这个观察后来催生了青霉素。"
        },
        detail: {
          en: "He almost threw the contaminated dish away; it took more than a decade longer before penicillin became a usable medicine.",
          "zh-tw": "他當時差點把這個受污染的培養皿丟掉，之後又過了十幾年，盤尼西林才真正成為可用的藥物。",
          "zh-hk": "佢當時幾乎想將呢個受污染嘅培養皿掉咗，之後又過咗十幾年，盤尼西林先至真正成為可用嘅藥物。",
          "zh-cn": "他当时差点把这个受污染的培养皿扔掉，之后又过了十几年，青霉素才真正成为可用的药物。"
        }
      },
      { id: "first-website", date: { y: 1991, m: 8, d: 6 }, category: "invention",
        headline: {
          en: "British computer scientist Tim Berners-Lee publishes the first website — a plain page at CERN explaining the World Wide Web itself.",
          "zh-tw": "一位英國電腦科學家發布了全球第一個網站——一個在CERN說明「全球資訊網」計畫本身的簡單網頁。",
          "zh-hk": "一位英國電腦科學家喺CERN發表咗全球第一個網站——一個淨係講解「萬維網」呢個計劃本身嘅簡單網頁。",
          "zh-cn": "一位英国计算机科学家在CERN发布了全球第一个网站——一个只是说明「万维网」这个项目本身的简单网页。"
        },
        detail: {
          en: "It ran on a NeXT computer and mostly linked to information about the new project; the web had existed on paper as his proposal since 1989.",
          "zh-tw": "這個網站跑在一台NeXT電腦上，內容主要是連向這個新計畫的相關說明；早在1989年，他就已經以書面提案的形式構想了這個系統。",
          "zh-hk": "呢個網站跑喺一部NeXT電腦上面，內容主要係連去呢個新計劃嘅相關資料；早喺1989年，佢已經用書面建議書構思咗呢個系統。",
          "zh-cn": "这个网站跑在一台NeXT电脑上，内容主要是链接到这个新项目的相关说明；早在1989年，他就已经用书面提案构想了这个系统。"
        }
      },
      { id: "everest-summit", date: { y: 1953, m: 5, d: 29 }, category: "exploration",
        headline: {
          en: "Edmund Hillary and Tenzing Norgay become the first climbers confirmed to reach the summit of Mount Everest.",
          "zh-tw": "艾德蒙·希拉里和丹增·諾蓋成為第一批確認登上珠穆朗瑪峰峰頂的登山者。",
          "zh-hk": "艾德蒙希拉里同丹增諾蓋成為第一批確認登上珠穆朗瑪峰嘅登山者。",
          "zh-cn": "埃德蒙·希拉里和丹增·诺尔盖成为第一批确认登上珠穆朗玛峰峰顶的登山者。"
        },
        detail: {
          en: "Their expedition approached from the Nepal side; Tenzing was a Sherpa mountaineer from the Everest region who had already attempted the peak several times before.",
          "zh-tw": "這支遠征隊從尼泊爾一側出發；丹增是來自珠峰地區的雪巴族登山者，之前已經多次嘗試攻頂。",
          "zh-hk": "呢支遠征隊由尼泊爾一邊出發；丹增係嚟自珠峰地區嘅雪巴族登山者，之前已經試過好幾次攻頂。",
          "zh-cn": "这支远征队从尼泊尔一侧出发；丹增是来自珠峰地区的夏尔巴登山者，之前已经多次尝试登顶。"
        }
      },
      { id: "sliced-bread", date: { y: 1928, m: 7, d: 7 }, category: "everyday",
        headline: {
          en: "The first loaves of commercially sliced, pre-wrapped bread go on sale, from a bakery in Chillicothe, Missouri.",
          "zh-tw": "第一批商業切片、預先包裝的麵包，在美國密蘇里州奇利科西的一間麵包店開賣。",
          "zh-hk": "第一批商業切片、預先包裝嘅麵包，喺美國密蘇里州奇利科西一間麵包店開賣。",
          "zh-cn": "第一批商业切片、预先包装的面包，在美国密苏里州奇利科西一家面包店开卖。"
        },
        detail: {
          en: "The slicing-and-wrapping machine behind it took its inventor 16 years to perfect — which is where the phrase \"the best thing since sliced bread\" comes from.",
          "zh-tw": "背後那台切片包裝機，發明者花了16年才做出來——英文裡「有史以來最棒的發明」這句話，靈感就是來自切片麵包。",
          "zh-hk": "背後嗰部切片包裝機，發明者花咗16年先整到——英文入面「史上最棒嘅發明」呢句話，靈感就係嚟自切片麵包。",
          "zh-cn": "背后那台切片包装机，发明者花了16年才做出来——英文里「史上最棒的发明」这句话，灵感就来自切片面包。"
        }
      },
      { id: "dna-structure", date: { y: 1953, m: 4, d: 25 }, category: "science",
        headline: {
          en: "James Watson and Francis Crick's paper describing the double-helix structure of DNA is published in the journal Nature.",
          "zh-tw": "詹姆斯·華生和法蘭西斯·克里克描述DNA雙螺旋結構的論文，發表在《自然》期刊上。",
          "zh-hk": "占士·華生同法蘭西斯·克里克描述DNA雙螺旋結構嘅論文，刊登喺《自然》期刊上面。",
          "zh-cn": "詹姆斯·沃森和弗朗西斯·克里克描述DNA双螺旋结构的论文，发表在《自然》期刊上。"
        },
        detail: {
          en: "Their model relied heavily on X-ray diffraction images captured by Rosalind Franklin's lab, work that was not fully credited until decades later.",
          "zh-tw": "他們的模型很大程度依賴羅莎琳·富蘭克林實驗室拍攝的X光繞射影像，這項貢獻直到幾十年後才真正得到應有的肯定。",
          "zh-hk": "佢哋嘅模型好大程度倚賴羅莎琳·富蘭克林實驗室拍到嘅X光衍射影像，呢項貢獻要到幾十年之後先真正得到應有嘅肯定。",
          "zh-cn": "他们的模型很大程度上依赖罗莎琳·富兰克林实验室拍摄的X光衍射图像，这项贡献直到几十年后才真正得到应有的肯定。"
        }
      },
      { id: "xray-discovery", date: { y: 1895, m: 11, d: 8 }, category: "science",
        headline: {
          en: "Physicist Wilhelm Röntgen discovers a new kind of ray while experimenting with a cathode-ray tube, and calls it \"X\" for unknown.",
          "zh-tw": "物理學家倫琴在實驗陰極射線管時，發現了一種新的射線，並稱它為「X」，代表未知。",
          "zh-hk": "物理學家倫琴喺做陰極射線管實驗嗰陣，發現咗一種新嘅射線，佢叫佢做「X」，代表未知。",
          "zh-cn": "物理学家伦琴在做阴极射线管实验时，发现了一种新的射线，并称它为「X」，代表未知。"
        },
        detail: {
          en: "Within weeks he took the first X-ray photograph ever made — an image of his wife's hand, wedding ring included.",
          "zh-tw": "短短幾個星期後，他就拍出了史上第一張X光照片——一張他太太的手部影像，連結婚戒指都拍得清清楚楚。",
          "zh-hk": "冇幾個星期之後，佢就拍到咗史上第一張X光相——一張佢老婆嘅手部影像，連結婚戒指都拍得清清楚楚。",
          "zh-cn": "短短几个星期后，他就拍出了史上第一张X光照片——一张他妻子的手部影像，连结婚戒指都拍得清清楚楚。"
        }
      },
      { id: "first-crossword", date: { y: 1913, m: 12, d: 21 }, category: "everyday",
        headline: {
          en: "The first crossword puzzle is published, in the New York World newspaper's Sunday supplement.",
          "zh-tw": "史上第一個填字遊戲，刊登在《紐約世界報》的星期日副刊上。",
          "zh-hk": "史上第一個填字遊戲，刊登喺《紐約世界報》嘅星期日副刊上面。",
          "zh-cn": "史上第一个填字游戏，刊登在《纽约世界报》的星期日副刊上。"
        },
        detail: {
          en: "It was diamond-shaped, had no black squares at all, and was created by a journalist looking for a new holiday-season puzzle feature.",
          "zh-tw": "這個填字遊戲是鑽石形狀，完全沒有黑格，是一位記者為了節日特刊構思的新遊戲。",
          "zh-hk": "呢個填字遊戲係鑽石形嘅，完全冇黑格，係一位記者為咗節日特刊諗出嚟嘅新遊戲。",
          "zh-cn": "这个填字游戏是钻石形状，完全没有黑格，是一位记者为节日特刊构思的新游戏。"
        }
      }
    ]
  };
})();
