/* Quirky dataset — Trivia Sprint (daily rapid-fire multiple-choice trivia).

   `order` is the fixed rotation Quirky.daily.pickDaily cycles through (one
   category per day, whole list before any repeat — same mechanism wyr/
   pricecheck use for their single daily pick). `bank[cat]` is that category's
   full question pool; every question in the pool is shown each time its
   category comes up, in a seeded-shuffled order, so app.js needs no partial
   selection logic — same "show them all, just reorder" shape as Sorter.

   Rules for authors (see CLAUDE.md's "never invent a fact" rule — the worst
   bug this repo can ship is a wrong "true" answer):
   - Every question is a well-established, settled fact — never a contested
     claim (e.g. "world's longest river" is genuinely disputed between the
     Nile and the Amazon depending on measurement method, so it is not used
     here) and never a MUTABLE superlative that can go stale (population
     rankings, "world's tallest building", current records) — prefer facts
     that do not change: capitals, historical dates already in the past,
     physical constants, well-documented etymology.
   - `correct` is a 0-based index into `opts`. Every question has exactly 4
     options, all distinct, only one correct.
   - Transcreated like wyr.js/pricecheck.js, not machine-translated. zh-tw and
     zh-hk are both Traditional script but frequently use different regional
     names for the same real-world thing (e.g. Kenya is 肯亞 in Taiwan
     convention vs 肯尼亞 in Hong Kong/mainland-influenced convention; Italy
     is 義大利 in zh-tw vs 意大利 in zh-hk/zh-cn — the zh-tw purity guard in
     test/data.test.js enforces the 義大利 form specifically for zh-tw). zh-hk
     also carries genuine spoken-Cantonese question-stem particles (乜/邊/嘅/
     㗎) that zh-tw must never use. zh-cn is mainland casual Simplified.
   - Full-width CJK punctuation throughout (，。？！), never the ASCII forms. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.trivia = {
    order: ["sci", "geo", "hist", "space", "lang"],
    bank: {

      sci: [
        {
          id: "sci-1",
          q: {
            en: "Which gas do plants absorb from the air during photosynthesis?",
            "zh-tw": "植物在進行光合作用時，會從空氣中吸收哪一種氣體？",
            "zh-hk": "植物喺度進行光合作用嘅時候，會喺空氣入面吸收邊種氣體？",
            "zh-cn": "植物进行光合作用时，会从空气中吸收哪种气体？"
          },
          opts: [
            { en: "Oxygen", "zh-tw": "氧氣", "zh-hk": "氧氣", "zh-cn": "氧气" },
            { en: "Carbon dioxide", "zh-tw": "二氧化碳", "zh-hk": "二氧化碳", "zh-cn": "二氧化碳" },
            { en: "Nitrogen", "zh-tw": "氮氣", "zh-hk": "氮氣", "zh-cn": "氮气" },
            { en: "Hydrogen", "zh-tw": "氫氣", "zh-hk": "氫氣", "zh-cn": "氢气" }
          ],
          correct: 1
        },
        {
          id: "sci-2",
          q: {
            en: "What is the chemical symbol for gold?",
            "zh-tw": "黃金的化學符號是什麼？",
            "zh-hk": "黃金嘅化學符號係咩？",
            "zh-cn": "黄金的化学符号是什么？"
          },
          opts: [
            { en: "Gd", "zh-tw": "Gd", "zh-hk": "Gd", "zh-cn": "Gd" },
            { en: "Au", "zh-tw": "Au", "zh-hk": "Au", "zh-cn": "Au" },
            { en: "Ag", "zh-tw": "Ag", "zh-hk": "Ag", "zh-cn": "Ag" },
            { en: "Go", "zh-tw": "Go", "zh-hk": "Go", "zh-cn": "Go" }
          ],
          correct: 1
        },
        {
          id: "sci-3",
          q: {
            en: "How many bones are in the adult human body?",
            "zh-tw": "成年人的身體裡有幾塊骨頭？",
            "zh-hk": "成年人嘅身體入面有幾多塊骨？",
            "zh-cn": "成年人的身体里有多少块骨头？"
          },
          opts: [
            { en: "186", "zh-tw": "186 塊", "zh-hk": "186 塊", "zh-cn": "186 块" },
            { en: "206", "zh-tw": "206 塊", "zh-hk": "206 塊", "zh-cn": "206 块" },
            { en: "226", "zh-tw": "226 塊", "zh-hk": "226 塊", "zh-cn": "226 块" },
            { en: "246", "zh-tw": "246 塊", "zh-hk": "246 塊", "zh-cn": "246 块" }
          ],
          correct: 1
        },
        {
          id: "sci-4",
          q: {
            en: "What is known as the powerhouse of the cell?",
            "zh-tw": "細胞裡被稱為「發電廠」的構造是什麼？",
            "zh-hk": "細胞入面俗稱「發電廠」嘅構造係邊個？",
            "zh-cn": "细胞里被称为「动力工厂」的结构是什么？"
          },
          opts: [
            { en: "Nucleus", "zh-tw": "細胞核", "zh-hk": "細胞核", "zh-cn": "细胞核" },
            { en: "Ribosome", "zh-tw": "核糖體", "zh-hk": "核糖體", "zh-cn": "核糖体" },
            { en: "Mitochondria", "zh-tw": "粒線體", "zh-hk": "線粒體", "zh-cn": "线粒体" },
            { en: "Golgi apparatus", "zh-tw": "高爾基體", "zh-hk": "高爾基體", "zh-cn": "高尔基体" }
          ],
          correct: 2
        },
        {
          id: "sci-5",
          q: {
            en: "At sea level, water boils at what temperature in Celsius?",
            "zh-tw": "在海平面上，水在攝氏幾度時會沸騰？",
            "zh-hk": "喺海平面度，水去到攝氏幾多度先會滾？",
            "zh-cn": "在海平面上，水在摄氏多少度会沸腾？"
          },
          opts: [
            { en: "90°C", "zh-tw": "攝氏 90 度", "zh-hk": "攝氏 90 度", "zh-cn": "摄氏 90 度" },
            { en: "100°C", "zh-tw": "攝氏 100 度", "zh-hk": "攝氏 100 度", "zh-cn": "摄氏 100 度" },
            { en: "110°C", "zh-tw": "攝氏 110 度", "zh-hk": "攝氏 110 度", "zh-cn": "摄氏 110 度" },
            { en: "120°C", "zh-tw": "攝氏 120 度", "zh-hk": "攝氏 120 度", "zh-cn": "摄氏 120 度" }
          ],
          correct: 1
        },
        {
          id: "sci-6",
          q: {
            en: "Which force pulls objects toward the Earth?",
            "zh-tw": "是哪一種力把物體往地球方向拉？",
            "zh-hk": "邊種力會將嘢拉向地球？",
            "zh-cn": "是哪种力把物体拉向地球？"
          },
          opts: [
            { en: "Magnetism", "zh-tw": "磁力", "zh-hk": "磁力", "zh-cn": "磁力" },
            { en: "Friction", "zh-tw": "摩擦力", "zh-hk": "摩擦力", "zh-cn": "摩擦力" },
            { en: "Gravity", "zh-tw": "重力", "zh-hk": "重力", "zh-cn": "重力" },
            { en: "Tension", "zh-tw": "張力", "zh-hk": "張力", "zh-cn": "张力" }
          ],
          correct: 2
        },
        {
          id: "sci-7",
          q: {
            en: "What is the hardest naturally occurring substance on Earth?",
            "zh-tw": "地球上天然存在、硬度最高的物質是什麼？",
            "zh-hk": "喺地球天然存在嘅嘢入面，邊樣係最硬嘅？",
            "zh-cn": "地球上天然存在、硬度最高的物质是什么？"
          },
          opts: [
            { en: "Quartz", "zh-tw": "石英", "zh-hk": "石英", "zh-cn": "石英" },
            { en: "Diamond", "zh-tw": "鑽石", "zh-hk": "鑽石", "zh-cn": "钻石" },
            { en: "Titanium", "zh-tw": "鈦", "zh-hk": "鈦", "zh-cn": "钛" },
            { en: "Granite", "zh-tw": "花崗岩", "zh-hk": "花崗岩", "zh-cn": "花岗岩" }
          ],
          correct: 1
        },
        {
          id: "sci-8",
          q: {
            en: "What is the most abundant gas in Earth's atmosphere?",
            "zh-tw": "地球大氣中含量最多的氣體是什麼？",
            "zh-hk": "地球大氣入面含量最多嘅氣體係邊種？",
            "zh-cn": "地球大气中含量最多的气体是什么？"
          },
          opts: [
            { en: "Oxygen", "zh-tw": "氧氣", "zh-hk": "氧氣", "zh-cn": "氧气" },
            { en: "Carbon dioxide", "zh-tw": "二氧化碳", "zh-hk": "二氧化碳", "zh-cn": "二氧化碳" },
            { en: "Nitrogen", "zh-tw": "氮氣", "zh-hk": "氮氣", "zh-cn": "氮气" },
            { en: "Argon", "zh-tw": "氬氣", "zh-hk": "氬氣", "zh-cn": "氩气" }
          ],
          correct: 2
        }
      ],

      geo: [
        {
          id: "geo-1",
          q: {
            en: "What is the capital of Japan?",
            "zh-tw": "日本的首都是哪裡？",
            "zh-hk": "日本嘅首都係邊度？",
            "zh-cn": "日本的首都是哪里？"
          },
          opts: [
            { en: "Osaka", "zh-tw": "大阪", "zh-hk": "大阪", "zh-cn": "大阪" },
            { en: "Kyoto", "zh-tw": "京都", "zh-hk": "京都", "zh-cn": "京都" },
            { en: "Tokyo", "zh-tw": "東京", "zh-hk": "東京", "zh-cn": "东京" },
            { en: "Yokohama", "zh-tw": "橫濱", "zh-hk": "橫濱", "zh-cn": "横滨" }
          ],
          correct: 2
        },
        {
          id: "geo-2",
          q: {
            en: "Which is the largest ocean on Earth?",
            "zh-tw": "地球上最大的海洋是哪一個？",
            "zh-hk": "地球上最大嘅海洋係邊個？",
            "zh-cn": "地球上最大的海洋是哪一个？"
          },
          opts: [
            { en: "Atlantic", "zh-tw": "大西洋", "zh-hk": "大西洋", "zh-cn": "大西洋" },
            { en: "Indian", "zh-tw": "印度洋", "zh-hk": "印度洋", "zh-cn": "印度洋" },
            { en: "Arctic", "zh-tw": "北冰洋", "zh-hk": "北冰洋", "zh-cn": "北冰洋" },
            { en: "Pacific", "zh-tw": "太平洋", "zh-hk": "太平洋", "zh-cn": "太平洋" }
          ],
          correct: 3
        },
        {
          id: "geo-3",
          q: {
            en: "What is the capital of France?",
            "zh-tw": "法國的首都是哪裡？",
            "zh-hk": "法國嘅首都係邊度？",
            "zh-cn": "法国的首都是哪里？"
          },
          opts: [
            { en: "Lyon", "zh-tw": "里昂", "zh-hk": "里昂", "zh-cn": "里昂" },
            { en: "Marseille", "zh-tw": "馬賽", "zh-hk": "馬賽", "zh-cn": "马赛" },
            { en: "Paris", "zh-tw": "巴黎", "zh-hk": "巴黎", "zh-cn": "巴黎" },
            { en: "Nice", "zh-tw": "尼斯", "zh-hk": "尼斯", "zh-cn": "尼斯" }
          ],
          correct: 2
        },
        {
          id: "geo-4",
          q: {
            en: "Which continent is the Sahara Desert located on?",
            "zh-tw": "撒哈拉沙漠位於哪一個大陸？",
            "zh-hk": "撒哈拉沙漠喺邊一個大陸度？",
            "zh-cn": "撒哈拉沙漠位于哪个大陆？"
          },
          opts: [
            { en: "Asia", "zh-tw": "亞洲", "zh-hk": "亞洲", "zh-cn": "亚洲" },
            { en: "Africa", "zh-tw": "非洲", "zh-hk": "非洲", "zh-cn": "非洲" },
            { en: "Australia", "zh-tw": "澳洲", "zh-hk": "澳洲", "zh-cn": "澳洲" },
            { en: "South America", "zh-tw": "南美洲", "zh-hk": "南美洲", "zh-cn": "南美洲" }
          ],
          correct: 1
        },
        {
          id: "geo-5",
          q: {
            en: "Mount Everest, the tallest mountain above sea level, sits on the border of which two countries?",
            "zh-tw": "海拔最高的珠穆朗瑪峰，位於哪兩個國家的邊界上？",
            "zh-hk": "全球海拔最高嘅珠穆朗瑪峰，坐落喺邊兩個國家嘅邊界？",
            "zh-cn": "海拔最高的珠穆朗玛峰，位于哪两个国家的边界上？"
          },
          opts: [
            { en: "China and India", "zh-tw": "中國和印度", "zh-hk": "中國和印度", "zh-cn": "中国和印度" },
            { en: "Nepal and China", "zh-tw": "尼泊爾和中國", "zh-hk": "尼泊爾和中國", "zh-cn": "尼泊尔和中国" },
            { en: "Nepal and India", "zh-tw": "尼泊爾和印度", "zh-hk": "尼泊爾和印度", "zh-cn": "尼泊尔和印度" },
            { en: "Bhutan and Nepal", "zh-tw": "不丹和尼泊爾", "zh-hk": "不丹和尼泊爾", "zh-cn": "不丹和尼泊尔" }
          ],
          correct: 1
        },
        {
          id: "geo-6",
          q: {
            en: "What is the smallest country in the world by area?",
            "zh-tw": "世界上面積最小的國家是哪一個？",
            "zh-hk": "全世界面積最細嘅國家係邊個？",
            "zh-cn": "世界上面积最小的国家是哪一个？"
          },
          opts: [
            { en: "Monaco", "zh-tw": "摩納哥", "zh-hk": "摩納哥", "zh-cn": "摩纳哥" },
            { en: "San Marino", "zh-tw": "聖馬利諾", "zh-hk": "聖馬利諾", "zh-cn": "圣马力诺" },
            { en: "Vatican City", "zh-tw": "梵蒂岡", "zh-hk": "梵蒂岡", "zh-cn": "梵蒂冈" },
            { en: "Liechtenstein", "zh-tw": "列支敦斯登", "zh-hk": "列支敦斯登", "zh-cn": "列支敦士登" }
          ],
          correct: 2
        },
        {
          id: "geo-7",
          q: {
            en: "Mount Kilimanjaro is located in which country?",
            "zh-tw": "吉力馬札羅山位於哪一個國家？",
            "zh-hk": "乞力馬扎羅山喺邊一個國家？",
            "zh-cn": "乞力马扎罗山位于哪个国家？"
          },
          opts: [
            { en: "Kenya", "zh-tw": "肯亞", "zh-hk": "肯尼亞", "zh-cn": "肯尼亚" },
            { en: "Tanzania", "zh-tw": "坦尚尼亞", "zh-hk": "坦桑尼亞", "zh-cn": "坦桑尼亚" },
            { en: "Uganda", "zh-tw": "烏干達", "zh-hk": "烏干達", "zh-cn": "乌干达" },
            { en: "Ethiopia", "zh-tw": "衣索比亞", "zh-hk": "埃塞俄比亞", "zh-cn": "埃塞俄比亚" }
          ],
          correct: 1
        },
        {
          id: "geo-8",
          q: {
            en: "The Great Barrier Reef is located off the coast of which country?",
            "zh-tw": "大堡礁位於哪一個國家的外海？",
            "zh-hk": "大堡礁喺邊一個國家嘅外海？",
            "zh-cn": "大堡礁位于哪个国家的近海？"
          },
          opts: [
            { en: "Philippines", "zh-tw": "菲律賓", "zh-hk": "菲律賓", "zh-cn": "菲律宾" },
            { en: "Indonesia", "zh-tw": "印尼", "zh-hk": "印尼", "zh-cn": "印尼" },
            { en: "Australia", "zh-tw": "澳洲", "zh-hk": "澳洲", "zh-cn": "澳大利亚" },
            { en: "Thailand", "zh-tw": "泰國", "zh-hk": "泰國", "zh-cn": "泰国" }
          ],
          correct: 2
        }
      ],

      hist: [
        {
          id: "hist-1",
          q: {
            en: "In which year did World War II end?",
            "zh-tw": "第二次世界大戰是在哪一年結束的？",
            "zh-hk": "第二次世界大戰係邊一年結束㗎？",
            "zh-cn": "第二次世界大战是在哪一年结束的？"
          },
          opts: [
            { en: "1943", "zh-tw": "1943 年", "zh-hk": "1943 年", "zh-cn": "1943 年" },
            { en: "1944", "zh-tw": "1944 年", "zh-hk": "1944 年", "zh-cn": "1944 年" },
            { en: "1945", "zh-tw": "1945 年", "zh-hk": "1945 年", "zh-cn": "1945 年" },
            { en: "1946", "zh-tw": "1946 年", "zh-hk": "1946 年", "zh-cn": "1946 年" }
          ],
          correct: 2
        },
        {
          id: "hist-2",
          q: {
            en: "Who was the first President of the United States?",
            "zh-tw": "誰是美國第一任總統？",
            "zh-hk": "邊個係美國第一任總統？",
            "zh-cn": "谁是美国第一任总统？"
          },
          opts: [
            { en: "Thomas Jefferson", "zh-tw": "湯瑪斯·傑佛遜", "zh-hk": "湯瑪斯·傑佛遜", "zh-cn": "托马斯·杰斐逊" },
            { en: "John Adams", "zh-tw": "約翰·亞當斯", "zh-hk": "約翰·亞當斯", "zh-cn": "约翰·亚当斯" },
            { en: "George Washington", "zh-tw": "喬治·華盛頓", "zh-hk": "喬治·華盛頓", "zh-cn": "乔治·华盛顿" },
            { en: "Benjamin Franklin", "zh-tw": "班傑明·富蘭克林", "zh-hk": "班傑明·富蘭克林", "zh-cn": "本杰明·富兰克林" }
          ],
          correct: 2
        },
        {
          id: "hist-3",
          q: {
            en: "The ancient pyramids of Giza are located in which country?",
            "zh-tw": "古老的吉薩金字塔位於哪一個國家？",
            "zh-hk": "古老嘅吉薩金字塔喺邊一個國家？",
            "zh-cn": "古老的吉萨金字塔位于哪个国家？"
          },
          opts: [
            { en: "Sudan", "zh-tw": "蘇丹", "zh-hk": "蘇丹", "zh-cn": "苏丹" },
            { en: "Egypt", "zh-tw": "埃及", "zh-hk": "埃及", "zh-cn": "埃及" },
            { en: "Iraq", "zh-tw": "伊拉克", "zh-hk": "伊拉克", "zh-cn": "伊拉克" },
            { en: "Iran", "zh-tw": "伊朗", "zh-hk": "伊朗", "zh-cn": "伊朗" }
          ],
          correct: 1
        },
        {
          id: "hist-4",
          q: {
            en: "In which year did the Titanic sink?",
            "zh-tw": "鐵達尼號是在哪一年沉沒的？",
            "zh-hk": "鐵達尼號喺邊一年沉㗎？",
            "zh-cn": "泰坦尼克号是在哪一年沉没的？"
          },
          opts: [
            { en: "1905", "zh-tw": "1905 年", "zh-hk": "1905 年", "zh-cn": "1905 年" },
            { en: "1912", "zh-tw": "1912 年", "zh-hk": "1912 年", "zh-cn": "1912 年" },
            { en: "1918", "zh-tw": "1918 年", "zh-hk": "1918 年", "zh-cn": "1918 年" },
            { en: "1923", "zh-tw": "1923 年", "zh-hk": "1923 年", "zh-cn": "1923 年" }
          ],
          correct: 1
        },
        {
          id: "hist-5",
          q: {
            en: "Which empire built the Colosseum in Rome?",
            "zh-tw": "羅馬競技場是由哪一個帝國建造的？",
            "zh-hk": "羅馬競技場係邊一個帝國起嘅？",
            "zh-cn": "罗马竞技场是由哪个帝国建造的？"
          },
          opts: [
            { en: "Greek", "zh-tw": "希臘帝國", "zh-hk": "希臘帝國", "zh-cn": "希腊帝国" },
            { en: "Roman", "zh-tw": "羅馬帝國", "zh-hk": "羅馬帝國", "zh-cn": "罗马帝国" },
            { en: "Ottoman", "zh-tw": "鄂圖曼帝國", "zh-hk": "鄂圖曼帝國", "zh-cn": "奥斯曼帝国" },
            { en: "Byzantine", "zh-tw": "拜占庭帝國", "zh-hk": "拜占庭帝國", "zh-cn": "拜占庭帝国" }
          ],
          correct: 1
        },
        {
          id: "hist-6",
          q: {
            en: "Who painted the Mona Lisa?",
            "zh-tw": "《蒙娜麗莎》是誰畫的？",
            "zh-hk": "《蒙娜麗莎》係邊個畫㗎？",
            "zh-cn": "《蒙娜丽莎》是谁画的？"
          },
          opts: [
            { en: "Michelangelo", "zh-tw": "米開朗基羅", "zh-hk": "米開朗基羅", "zh-cn": "米开朗基罗" },
            { en: "Raphael", "zh-tw": "拉斐爾", "zh-hk": "拉斐爾", "zh-cn": "拉斐尔" },
            { en: "Leonardo da Vinci", "zh-tw": "達文西", "zh-hk": "達文西", "zh-cn": "达·芬奇" },
            { en: "Donatello", "zh-tw": "多納太羅", "zh-hk": "多納太羅", "zh-cn": "多纳泰罗" }
          ],
          correct: 2
        },
        {
          id: "hist-7",
          q: {
            en: "The Great Wall was primarily built to defend which country?",
            "zh-tw": "萬里長城主要是為了防禦哪一個國家而建造的？",
            "zh-hk": "萬里長城主要係為咗防禦邊一個國家而起嘅？",
            "zh-cn": "万里长城主要是为了防御哪个国家而修建的？"
          },
          opts: [
            { en: "Japan", "zh-tw": "日本", "zh-hk": "日本", "zh-cn": "日本" },
            { en: "China", "zh-tw": "中國", "zh-hk": "中國", "zh-cn": "中国" },
            { en: "Mongolia", "zh-tw": "蒙古", "zh-hk": "蒙古", "zh-cn": "蒙古" },
            { en: "Korea", "zh-tw": "韓國", "zh-hk": "韓國", "zh-cn": "韩国" }
          ],
          correct: 1
        },
        {
          id: "hist-8",
          q: {
            en: "In which year did the Berlin Wall fall?",
            "zh-tw": "柏林圍牆是在哪一年倒塌的？",
            "zh-hk": "柏林圍牆喺邊一年倒㗎？",
            "zh-cn": "柏林墙是在哪一年倒塌的？"
          },
          opts: [
            { en: "1987", "zh-tw": "1987 年", "zh-hk": "1987 年", "zh-cn": "1987 年" },
            { en: "1989", "zh-tw": "1989 年", "zh-hk": "1989 年", "zh-cn": "1989 年" },
            { en: "1991", "zh-tw": "1991 年", "zh-hk": "1991 年", "zh-cn": "1991 年" },
            { en: "1993", "zh-tw": "1993 年", "zh-hk": "1993 年", "zh-cn": "1993 年" }
          ],
          correct: 1
        }
      ],

      space: [
        {
          id: "space-1",
          q: {
            en: "Which planet is known as the Red Planet?",
            "zh-tw": "哪一顆行星被稱為「紅色星球」？",
            "zh-hk": "邊一粒行星俗稱「紅色星球」？",
            "zh-cn": "哪颗行星被称为「红色星球」？"
          },
          opts: [
            { en: "Venus", "zh-tw": "金星", "zh-hk": "金星", "zh-cn": "金星" },
            { en: "Mars", "zh-tw": "火星", "zh-hk": "火星", "zh-cn": "火星" },
            { en: "Jupiter", "zh-tw": "木星", "zh-hk": "木星", "zh-cn": "木星" },
            { en: "Saturn", "zh-tw": "土星", "zh-hk": "土星", "zh-cn": "土星" }
          ],
          correct: 1
        },
        {
          id: "space-2",
          q: {
            en: "What is the closest star to Earth?",
            "zh-tw": "距離地球最近的恆星是什麼？",
            "zh-hk": "離地球最近嘅恆星係邊個？",
            "zh-cn": "距离地球最近的恒星是什么？"
          },
          opts: [
            { en: "Proxima Centauri", "zh-tw": "比鄰星", "zh-hk": "比鄰星", "zh-cn": "比邻星" },
            { en: "Sirius", "zh-tw": "天狼星", "zh-hk": "天狼星", "zh-cn": "天狼星" },
            { en: "The Sun", "zh-tw": "太陽", "zh-hk": "太陽", "zh-cn": "太阳" },
            { en: "Alpha Centauri", "zh-tw": "半人馬座 α 星", "zh-hk": "半人馬座 α 星", "zh-cn": "半人马座 α 星" }
          ],
          correct: 2
        },
        {
          id: "space-3",
          q: {
            en: "How many planets are in our solar system, since Pluto's reclassification?",
            "zh-tw": "自從冥王星被降級之後，太陽系裡共有幾顆行星？",
            "zh-hk": "自從冥王星降級之後，太陽系而家有幾多粒行星？",
            "zh-cn": "自从冥王星被降级之后，太阳系里一共有多少颗行星？"
          },
          opts: [
            { en: "7", "zh-tw": "7 顆", "zh-hk": "7 粒", "zh-cn": "7 颗" },
            { en: "8", "zh-tw": "8 顆", "zh-hk": "8 粒", "zh-cn": "8 颗" },
            { en: "9", "zh-tw": "9 顆", "zh-hk": "9 粒", "zh-cn": "9 颗" },
            { en: "10", "zh-tw": "10 顆", "zh-hk": "10 粒", "zh-cn": "10 颗" }
          ],
          correct: 1
        },
        {
          id: "space-4",
          q: {
            en: "What is the name of the galaxy that contains our solar system?",
            "zh-tw": "太陽系所在的星系叫做什麼名字？",
            "zh-hk": "太陽系所在嘅星系叫咩名？",
            "zh-cn": "太阳系所在的星系叫什么名字？"
          },
          opts: [
            { en: "Andromeda", "zh-tw": "仙女座星系", "zh-hk": "仙女座星系", "zh-cn": "仙女座星系" },
            { en: "Triangulum", "zh-tw": "三角座星系", "zh-hk": "三角座星系", "zh-cn": "三角座星系" },
            { en: "Milky Way", "zh-tw": "銀河系", "zh-hk": "銀河系", "zh-cn": "银河系" },
            { en: "Whirlpool", "zh-tw": "渦狀星系", "zh-hk": "渦狀星系", "zh-cn": "涡状星系" }
          ],
          correct: 2
        },
        {
          id: "space-5",
          q: {
            en: "Which planet has the most prominent ring system?",
            "zh-tw": "哪一顆行星擁有最明顯的環系統？",
            "zh-hk": "邊一粒行星有最明顯嘅光環？",
            "zh-cn": "哪颗行星拥有最明显的环系统？"
          },
          opts: [
            { en: "Uranus", "zh-tw": "天王星", "zh-hk": "天王星", "zh-cn": "天王星" },
            { en: "Neptune", "zh-tw": "海王星", "zh-hk": "海王星", "zh-cn": "海王星" },
            { en: "Jupiter", "zh-tw": "木星", "zh-hk": "木星", "zh-cn": "木星" },
            { en: "Saturn", "zh-tw": "土星", "zh-hk": "土星", "zh-cn": "土星" }
          ],
          correct: 3
        },
        {
          id: "space-6",
          q: {
            en: "What is the largest planet in our solar system?",
            "zh-tw": "太陽系裡最大的行星是哪一顆？",
            "zh-hk": "太陽系入面最大嘅行星係邊一粒？",
            "zh-cn": "太阳系里最大的行星是哪一颗？"
          },
          opts: [
            { en: "Saturn", "zh-tw": "土星", "zh-hk": "土星", "zh-cn": "土星" },
            { en: "Jupiter", "zh-tw": "木星", "zh-hk": "木星", "zh-cn": "木星" },
            { en: "Neptune", "zh-tw": "海王星", "zh-hk": "海王星", "zh-cn": "海王星" },
            { en: "Uranus", "zh-tw": "天王星", "zh-hk": "天王星", "zh-cn": "天王星" }
          ],
          correct: 1
        },
        {
          id: "space-7",
          q: {
            en: "Who was the first person to walk on the Moon?",
            "zh-tw": "第一位在月球上行走的人是誰？",
            "zh-hk": "第一個喺月球度行過嘅人係邊個？",
            "zh-cn": "第一位在月球上行走的人是谁？"
          },
          opts: [
            { en: "Buzz Aldrin", "zh-tw": "巴茲·艾德林", "zh-hk": "巴茲·艾德林", "zh-cn": "巴兹·奥尔德林" },
            { en: "Yuri Gagarin", "zh-tw": "尤里·加加林", "zh-hk": "尤里·加加林", "zh-cn": "尤里·加加林" },
            { en: "Neil Armstrong", "zh-tw": "尼爾·阿姆斯壯", "zh-hk": "尼爾·阿姆斯壯", "zh-cn": "尼尔·阿姆斯特朗" },
            { en: "John Glenn", "zh-tw": "約翰·葛倫", "zh-hk": "約翰·葛倫", "zh-cn": "约翰·格伦" }
          ],
          correct: 2
        },
        {
          id: "space-8",
          q: {
            en: "What is the name of Earth's only natural satellite?",
            "zh-tw": "地球唯一的天然衛星叫做什麼？",
            "zh-hk": "地球唯一嘅天然衛星叫咩名？",
            "zh-cn": "地球唯一的天然卫星叫什么？"
          },
          opts: [
            { en: "Titan", "zh-tw": "土衛六", "zh-hk": "土衛六", "zh-cn": "土卫六" },
            { en: "Europa", "zh-tw": "木衛二", "zh-hk": "木衛二", "zh-cn": "木卫二" },
            { en: "The Moon", "zh-tw": "月球", "zh-hk": "月球", "zh-cn": "月球" },
            { en: "Phobos", "zh-tw": "火衛一", "zh-hk": "火衛一", "zh-cn": "火卫一" }
          ],
          correct: 2
        }
      ],

      lang: [
        {
          id: "lang-1",
          q: {
            en: "Which language has the most native speakers in the world?",
            "zh-tw": "全世界母語人口最多的語言是哪一種？",
            "zh-hk": "全世界母語人口最多嘅語言係邊種？",
            "zh-cn": "全世界母语人口最多的语言是哪一种？"
          },
          opts: [
            { en: "English", "zh-tw": "英文", "zh-hk": "英文", "zh-cn": "英语" },
            { en: "Spanish", "zh-tw": "西班牙文", "zh-hk": "西班牙文", "zh-cn": "西班牙语" },
            { en: "Mandarin Chinese", "zh-tw": "中文", "zh-hk": "中文", "zh-cn": "中文" },
            { en: "Hindi", "zh-tw": "印地文", "zh-hk": "印地文", "zh-cn": "印地语" }
          ],
          correct: 2
        },
        {
          id: "lang-2",
          q: {
            en: "The abbreviation \"e.g.\" stands for which Latin phrase?",
            "zh-tw": "縮寫「e.g.」源自哪一句拉丁文？",
            "zh-hk": "簡寫「e.g.」係源自邊一句拉丁文？",
            "zh-cn": "缩写「e.g.」源自哪一句拉丁文？"
          },
          opts: [
            { en: "et cetera", "zh-tw": "et cetera", "zh-hk": "et cetera", "zh-cn": "et cetera" },
            { en: "exempli gratia", "zh-tw": "exempli gratia", "zh-hk": "exempli gratia", "zh-cn": "exempli gratia" },
            { en: "id est", "zh-tw": "id est", "zh-hk": "id est", "zh-cn": "id est" },
            { en: "et alia", "zh-tw": "et alia", "zh-hk": "et alia", "zh-cn": "et alia" }
          ],
          correct: 1
        },
        {
          id: "lang-3",
          q: {
            en: "Which is the most commonly used letter in written English?",
            "zh-tw": "在英文書寫中，哪一個字母出現的頻率最高？",
            "zh-hk": "英文書寫入面，邊個字母出現得最頻密？",
            "zh-cn": "在英文书写中，哪个字母出现的频率最高？"
          },
          opts: [
            { en: "A", "zh-tw": "A", "zh-hk": "A", "zh-cn": "A" },
            { en: "E", "zh-tw": "E", "zh-hk": "E", "zh-cn": "E" },
            { en: "T", "zh-tw": "T", "zh-hk": "T", "zh-cn": "T" },
            { en: "S", "zh-tw": "S", "zh-hk": "S", "zh-cn": "S" }
          ],
          correct: 1
        },
        {
          id: "lang-4",
          q: {
            en: "The word \"quarantine\" comes from the Italian for how many days?",
            "zh-tw": "「quarantine（隔離檢疫）」一詞源自義大利文，原本是指隔離幾天？",
            "zh-hk": "「quarantine（隔離檢疫）」呢個字源自意大利文，原本係指隔離幾多日？",
            "zh-cn": "「quarantine（隔离检疫）」一词源自意大利文，原本是指隔离多少天？"
          },
          opts: [
            { en: "Thirty", "zh-tw": "三十天", "zh-hk": "三十日", "zh-cn": "三十天" },
            { en: "Forty", "zh-tw": "四十天", "zh-hk": "四十日", "zh-cn": "四十天" },
            { en: "Fifty", "zh-tw": "五十天", "zh-hk": "五十日", "zh-cn": "五十天" },
            { en: "Sixty", "zh-tw": "六十天", "zh-hk": "六十日", "zh-cn": "六十天" }
          ],
          correct: 1
        },
        {
          id: "lang-5",
          q: {
            en: "How many letters are in the modern English alphabet?",
            "zh-tw": "現代英文字母表一共有幾個字母？",
            "zh-hk": "而家嘅英文字母表一共有幾多個字母？",
            "zh-cn": "现代英文字母表一共有多少个字母？"
          },
          opts: [
            { en: "24", "zh-tw": "24 個", "zh-hk": "24 個", "zh-cn": "24 个" },
            { en: "25", "zh-tw": "25 個", "zh-hk": "25 個", "zh-cn": "25 个" },
            { en: "26", "zh-tw": "26 個", "zh-hk": "26 個", "zh-cn": "26 个" },
            { en: "27", "zh-tw": "27 個", "zh-hk": "27 個", "zh-cn": "27 个" }
          ],
          correct: 2
        },
        {
          id: "lang-6",
          q: {
            en: "What is the official language of Brazil?",
            "zh-tw": "巴西的官方語言是什麼？",
            "zh-hk": "巴西嘅官方語言係咩？",
            "zh-cn": "巴西的官方语言是什么？"
          },
          opts: [
            { en: "Spanish", "zh-tw": "西班牙文", "zh-hk": "西班牙文", "zh-cn": "西班牙语" },
            { en: "Portuguese", "zh-tw": "葡萄牙文", "zh-hk": "葡萄牙文", "zh-cn": "葡萄牙语" },
            { en: "French", "zh-tw": "法文", "zh-hk": "法文", "zh-cn": "法语" },
            { en: "Italian", "zh-tw": "義大利文", "zh-hk": "意大利文", "zh-cn": "意大利语" }
          ],
          correct: 1
        },
        {
          id: "lang-7",
          q: {
            en: "The word \"alphabet\" comes from the first two letters of which alphabet?",
            "zh-tw": "「alphabet（字母表）」一詞源自哪一種文字的頭兩個字母？",
            "zh-hk": "「alphabet（字母表）」呢個字，係源自邊種文字頭兩個字母嘅名？",
            "zh-cn": "「alphabet（字母表）」一词源自哪种文字的头两个字母？"
          },
          opts: [
            { en: "Latin", "zh-tw": "拉丁文", "zh-hk": "拉丁文", "zh-cn": "拉丁文" },
            { en: "Greek", "zh-tw": "希臘文", "zh-hk": "希臘文", "zh-cn": "希腊文" },
            { en: "Cyrillic", "zh-tw": "西里爾文", "zh-hk": "西里爾文", "zh-cn": "西里尔文" },
            { en: "Hebrew", "zh-tw": "希伯來文", "zh-hk": "希伯來文", "zh-cn": "希伯来文" }
          ],
          correct: 1
        },
        {
          id: "lang-8",
          q: {
            en: "The word \"robot\" comes from a Czech word meaning what?",
            "zh-tw": "「robot（機器人）」一詞源自捷克文，原意是什麼？",
            "zh-hk": "「robot（機器人）」呢個字源自捷克文，原本嘅意思係咩？",
            "zh-cn": "「robot（机器人）」一词源自捷克文，原意是什么？"
          },
          opts: [
            { en: "Machine", "zh-tw": "機器", "zh-hk": "機器", "zh-cn": "机器" },
            { en: "Forced labor", "zh-tw": "強制勞動", "zh-hk": "強制勞動", "zh-cn": "强制劳动" },
            { en: "Metal man", "zh-tw": "金屬人", "zh-hk": "金屬人", "zh-cn": "金属人" },
            { en: "Servant", "zh-tw": "僕人", "zh-hk": "僕人", "zh-cn": "仆人" }
          ],
          correct: 1
        }
      ]
    }
  };
})();
