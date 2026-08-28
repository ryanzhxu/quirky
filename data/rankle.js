/* Quirky dataset — Rankle (daily higher/lower).
   Categories of real-world things with one comparable stat each.
   Values are approximate but defensibly ORDERED — the game only ever asks
   which of two items is bigger. Item names are locale-keyed; numbers shared.
   Rules for authors: within a category every value must be unique, and avoid
   pairs closer than ~2% (the pair picker also enforces a gap). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.rankle = [
    {
      id: "citypop",
      label: { en: "Metro population", "zh-hk": "都會區人口", "zh-cn": "都市圈人口", "zh-tw": "都會區人口" },
      unit: { en: "people", "zh-hk": "人", "zh-cn": "人", "zh-tw": "人" },
      items: [
        { n: { en: "Tokyo", "zh-hk": "東京", "zh-cn": "东京", "zh-tw": "東京" }, v: 37400000 },
        { n: { en: "Delhi", "zh-hk": "德里", "zh-cn": "德里", "zh-tw": "德里" }, v: 32900000 },
        { n: { en: "Shanghai", "zh-hk": "上海", "zh-cn": "上海", "zh-tw": "上海" }, v: 29200000 },
        { n: { en: "Seoul", "zh-hk": "首爾", "zh-cn": "首尔", "zh-tw": "首爾" }, v: 25500000 },
        { n: { en: "Mexico City", "zh-hk": "墨西哥城", "zh-cn": "墨西哥城", "zh-tw": "墨西哥城" }, v: 22300000 },
        { n: { en: "Mumbai", "zh-hk": "孟買", "zh-cn": "孟买", "zh-tw": "孟買" }, v: 21300000 },
        { n: { en: "Osaka", "zh-hk": "大阪", "zh-cn": "大阪", "zh-tw": "大阪" }, v: 19000000 },
        { n: { en: "New York", "zh-hk": "紐約", "zh-cn": "纽约", "zh-tw": "紐約" }, v: 18900000 },
        { n: { en: "Istanbul", "zh-hk": "伊斯坦布爾", "zh-cn": "伊斯坦布尔", "zh-tw": "伊斯坦堡" }, v: 15800000 },
        { n: { en: "Buenos Aires", "zh-hk": "布宜諾斯艾利斯", "zh-cn": "布宜诺斯艾利斯", "zh-tw": "布宜諾斯艾利斯" }, v: 15400000 },
        { n: { en: "Paris", "zh-hk": "巴黎", "zh-cn": "巴黎", "zh-tw": "巴黎" }, v: 11200000 },
        { n: { en: "London", "zh-hk": "倫敦", "zh-cn": "伦敦", "zh-tw": "倫敦" }, v: 9600000 },
        { n: { en: "Hong Kong", "zh-hk": "香港", "zh-cn": "香港", "zh-tw": "香港" }, v: 7500000 },
        { n: { en: "Singapore", "zh-hk": "新加坡", "zh-cn": "新加坡", "zh-tw": "新加坡" }, v: 6000000 }
      ]
    },
    {
      id: "area",
      label: { en: "Country area (km²)", "zh-hk": "國土面積（平方公里）", "zh-cn": "国土面积（平方公里）", "zh-tw": "國土面積（平方公里）" },
      unit: { en: "km²", "zh-hk": "平方公里", "zh-cn": "平方公里", "zh-tw": "平方公里" },
      items: [
        { n: { en: "Russia", "zh-hk": "俄羅斯", "zh-cn": "俄罗斯", "zh-tw": "俄羅斯" }, v: 17098000 },
        { n: { en: "Canada", "zh-hk": "加拿大", "zh-cn": "加拿大", "zh-tw": "加拿大" }, v: 9985000 },
        { n: { en: "Brazil", "zh-hk": "巴西", "zh-cn": "巴西", "zh-tw": "巴西" }, v: 8516000 },
        { n: { en: "Australia", "zh-hk": "澳洲", "zh-cn": "澳大利亚", "zh-tw": "澳洲" }, v: 7692000 },
        { n: { en: "India", "zh-hk": "印度", "zh-cn": "印度", "zh-tw": "印度" }, v: 3287000 },
        { n: { en: "Argentina", "zh-hk": "阿根廷", "zh-cn": "阿根廷", "zh-tw": "阿根廷" }, v: 2780000 },
        { n: { en: "Kazakhstan", "zh-hk": "哈薩克", "zh-cn": "哈萨克斯坦", "zh-tw": "哈薩克" }, v: 2725000 },
        { n: { en: "Algeria", "zh-hk": "阿爾及利亞", "zh-cn": "阿尔及利亚", "zh-tw": "阿爾及利亞" }, v: 2382000 },
        { n: { en: "Mexico", "zh-hk": "墨西哥", "zh-cn": "墨西哥", "zh-tw": "墨西哥" }, v: 1964000 },
        { n: { en: "Indonesia", "zh-hk": "印尼", "zh-cn": "印度尼西亚", "zh-tw": "印尼" }, v: 1905000 },
        { n: { en: "Mongolia", "zh-hk": "蒙古", "zh-cn": "蒙古", "zh-tw": "蒙古" }, v: 1564000 },
        { n: { en: "Japan", "zh-hk": "日本", "zh-cn": "日本", "zh-tw": "日本" }, v: 378000 },
        { n: { en: "Germany", "zh-hk": "德國", "zh-cn": "德国", "zh-tw": "德國" }, v: 357600 },
        { n: { en: "New Zealand", "zh-hk": "新西蘭", "zh-cn": "新西兰", "zh-tw": "紐西蘭" }, v: 268000 },
        { n: { en: "United Kingdom", "zh-hk": "英國", "zh-cn": "英国", "zh-tw": "英國" }, v: 243600 },
        { n: { en: "Iceland", "zh-hk": "冰島", "zh-cn": "冰岛", "zh-tw": "冰島" }, v: 103000 }
      ]
    },
    {
      id: "pop",
      label: { en: "Country population", "zh-hk": "國家人口", "zh-cn": "国家人口", "zh-tw": "國家人口" },
      unit: { en: "people", "zh-hk": "人", "zh-cn": "人", "zh-tw": "人" },
      items: [
        { n: { en: "India", "zh-hk": "印度", "zh-cn": "印度", "zh-tw": "印度" }, v: 1428000000 },
        { n: { en: "China", "zh-hk": "中國", "zh-cn": "中国", "zh-tw": "中國" }, v: 1411000000 },
        { n: { en: "United States", "zh-hk": "美國", "zh-cn": "美国", "zh-tw": "美國" }, v: 335000000 },
        { n: { en: "Indonesia", "zh-hk": "印尼", "zh-cn": "印度尼西亚", "zh-tw": "印尼" }, v: 277000000 },
        { n: { en: "Pakistan", "zh-hk": "巴基斯坦", "zh-cn": "巴基斯坦", "zh-tw": "巴基斯坦" }, v: 240000000 },
        { n: { en: "Nigeria", "zh-hk": "尼日利亞", "zh-cn": "尼日利亚", "zh-tw": "奈及利亞" }, v: 223000000 },
        { n: { en: "Brazil", "zh-hk": "巴西", "zh-cn": "巴西", "zh-tw": "巴西" }, v: 216000000 },
        { n: { en: "Bangladesh", "zh-hk": "孟加拉", "zh-cn": "孟加拉国", "zh-tw": "孟加拉" }, v: 173000000 },
        { n: { en: "Russia", "zh-hk": "俄羅斯", "zh-cn": "俄罗斯", "zh-tw": "俄羅斯" }, v: 144000000 },
        { n: { en: "Mexico", "zh-hk": "墨西哥", "zh-cn": "墨西哥", "zh-tw": "墨西哥" }, v: 128000000 },
        { n: { en: "Japan", "zh-hk": "日本", "zh-cn": "日本", "zh-tw": "日本" }, v: 124000000 },
        { n: { en: "Egypt", "zh-hk": "埃及", "zh-cn": "埃及", "zh-tw": "埃及" }, v: 112000000 },
        { n: { en: "Vietnam", "zh-hk": "越南", "zh-cn": "越南", "zh-tw": "越南" }, v: 99000000 },
        { n: { en: "Germany", "zh-hk": "德國", "zh-cn": "德国", "zh-tw": "德國" }, v: 84000000 },
        { n: { en: "Thailand", "zh-hk": "泰國", "zh-cn": "泰国", "zh-tw": "泰國" }, v: 72000000 },
        { n: { en: "United Kingdom", "zh-hk": "英國", "zh-cn": "英国", "zh-tw": "英國" }, v: 68000000 },
        { n: { en: "France", "zh-hk": "法國", "zh-cn": "法国", "zh-tw": "法國" }, v: 65000000 },
        { n: { en: "South Korea", "zh-hk": "南韓", "zh-cn": "韩国", "zh-tw": "韓國" }, v: 52000000 },
        { n: { en: "Canada", "zh-hk": "加拿大", "zh-cn": "加拿大", "zh-tw": "加拿大" }, v: 40000000 },
        { n: { en: "Australia", "zh-hk": "澳洲", "zh-cn": "澳大利亚", "zh-tw": "澳洲" }, v: 26000000 }
      ]
    },
    {
      id: "structures",
      label: { en: "Height of famous structures", "zh-hk": "著名建築高度", "zh-cn": "著名建筑高度", "zh-tw": "著名建築高度" },
      unit: { en: "m", "zh-hk": "米", "zh-cn": "米", "zh-tw": "公尺" },
      items: [
        { n: { en: "Burj Khalifa", "zh-hk": "哈利法塔", "zh-cn": "哈利法塔", "zh-tw": "哈里發塔" }, v: 828 },
        { n: { en: "Tokyo Skytree", "zh-hk": "東京晴空塔", "zh-cn": "东京晴空塔", "zh-tw": "東京晴空塔" }, v: 634 },
        { n: { en: "Shanghai Tower", "zh-hk": "上海中心大廈", "zh-cn": "上海中心大厦", "zh-tw": "上海中心大廈" }, v: 632 },
        { n: { en: "One World Trade Center", "zh-hk": "世貿中心一號大樓", "zh-cn": "世贸中心一号大楼", "zh-tw": "世界貿易中心一號大樓" }, v: 541 },
        { n: { en: "Taipei 101", "zh-hk": "台北101", "zh-cn": "台北101", "zh-tw": "台北101" }, v: 508 },
        { n: { en: "ICC (Hong Kong)", "zh-hk": "環球貿易廣場", "zh-cn": "环球贸易广场", "zh-tw": "環球貿易廣場" }, v: 484 },
        { n: { en: "Petronas Towers", "zh-hk": "雙子塔", "zh-cn": "双子塔", "zh-tw": "雙峰塔" }, v: 452 },
        { n: { en: "Empire State Building", "zh-hk": "帝國大廈", "zh-cn": "帝国大厦", "zh-tw": "帝國大廈" }, v: 381 },
        { n: { en: "Eiffel Tower", "zh-hk": "巴黎鐵塔", "zh-cn": "埃菲尔铁塔", "zh-tw": "艾菲爾鐵塔" }, v: 330 },
        { n: { en: "Chrysler Building", "zh-hk": "克萊斯勒大廈", "zh-cn": "克莱斯勒大厦", "zh-tw": "克萊斯勒大樓" }, v: 319 },
        { n: { en: "The Shard", "zh-hk": "碎片大廈", "zh-cn": "碎片大厦", "zh-tw": "碎片大樓" }, v: 310 },
        { n: { en: "Great Pyramid of Giza", "zh-hk": "吉薩大金字塔", "zh-cn": "吉萨大金字塔", "zh-tw": "吉薩大金字塔" }, v: 139 },
        { n: { en: "Big Ben", "zh-hk": "大笨鐘", "zh-cn": "大本钟", "zh-tw": "大笨鐘" }, v: 96 },
        { n: { en: "Statue of Liberty", "zh-hk": "自由神像", "zh-cn": "自由女神像", "zh-tw": "自由女神像" }, v: 93 },
        { n: { en: "Sydney Opera House", "zh-hk": "悉尼歌劇院", "zh-cn": "悉尼歌剧院", "zh-tw": "雪梨歌劇院" }, v: 65 },
        { n: { en: "Christ the Redeemer", "zh-hk": "救世基督像", "zh-cn": "救世基督像", "zh-tw": "救世基督像" }, v: 38 }
      ]
    },
    {
      id: "mountains",
      label: { en: "Mountain height", "zh-hk": "山峰高度", "zh-cn": "山峰高度", "zh-tw": "山峰高度" },
      unit: { en: "m", "zh-hk": "米", "zh-cn": "米", "zh-tw": "公尺" },
      items: [
        { n: { en: "Mount Everest", "zh-hk": "珠穆朗瑪峰", "zh-cn": "珠穆朗玛峰", "zh-tw": "聖母峰" }, v: 8849 },
        { n: { en: "K2", "zh-hk": "K2峰", "zh-cn": "乔戈里峰", "zh-tw": "K2峰" }, v: 8611 },
        { n: { en: "Kangchenjunga", "zh-hk": "干城章嘉峰", "zh-cn": "干城章嘉峰", "zh-tw": "干城章嘉峰" }, v: 8586 },
        { n: { en: "Makalu", "zh-hk": "馬卡魯峰", "zh-cn": "马卡鲁峰", "zh-tw": "馬卡魯峰" }, v: 8485 },
        { n: { en: "Denali", "zh-hk": "迪那利山", "zh-cn": "迪纳利山", "zh-tw": "迪那利山" }, v: 6190 },
        { n: { en: "Kilimanjaro", "zh-hk": "乞力馬扎羅山", "zh-cn": "乞力马扎罗山", "zh-tw": "吉力馬札羅山" }, v: 5895 },
        { n: { en: "Mount Elbrus", "zh-hk": "厄爾布魯士山", "zh-cn": "厄尔布鲁士山", "zh-tw": "厄爾布魯士山" }, v: 5642 },
        { n: { en: "Mont Blanc", "zh-hk": "白朗峰", "zh-cn": "勃朗峰", "zh-tw": "白朗峰" }, v: 4808 },
        { n: { en: "Matterhorn", "zh-hk": "馬特洪峰", "zh-cn": "马特洪峰", "zh-tw": "馬特洪峰" }, v: 4478 },
        { n: { en: "Mount Fuji", "zh-hk": "富士山", "zh-cn": "富士山", "zh-tw": "富士山" }, v: 3776 },
        { n: { en: "Mount Olympus", "zh-hk": "奧林匹斯山", "zh-cn": "奥林匹斯山", "zh-tw": "奧林帕斯山" }, v: 2917 },
        { n: { en: "Ben Nevis", "zh-hk": "本尼維斯山", "zh-cn": "本尼维斯山", "zh-tw": "本尼維斯山" }, v: 1345 },
        { n: { en: "Tai Mo Shan (HK)", "zh-hk": "大帽山", "zh-cn": "大帽山（香港）", "zh-tw": "大帽山" }, v: 957 },
        { n: { en: "Victoria Peak (HK)", "zh-hk": "太平山", "zh-cn": "太平山（香港）", "zh-tw": "太平山（香港）" }, v: 552 }
      ]
    },
    {
      id: "rivers",
      label: { en: "River length", "zh-hk": "河流長度", "zh-cn": "河流长度", "zh-tw": "河流長度" },
      unit: { en: "km", "zh-hk": "公里", "zh-cn": "公里", "zh-tw": "公里" },
      items: [
        { n: { en: "Nile", "zh-hk": "尼羅河", "zh-cn": "尼罗河", "zh-tw": "尼羅河" }, v: 6650 },
        { n: { en: "Amazon", "zh-hk": "亞馬遜河", "zh-cn": "亚马逊河", "zh-tw": "亞馬遜河" }, v: 6400 },
        { n: { en: "Yangtze", "zh-hk": "長江", "zh-cn": "长江", "zh-tw": "長江" }, v: 6300 },
        { n: { en: "Yellow River", "zh-hk": "黃河", "zh-cn": "黄河", "zh-tw": "黃河" }, v: 5464 },
        { n: { en: "Congo", "zh-hk": "剛果河", "zh-cn": "刚果河", "zh-tw": "剛果河" }, v: 4700 },
        { n: { en: "Mekong", "zh-hk": "湄公河", "zh-cn": "湄公河", "zh-tw": "湄公河" }, v: 4350 },
        { n: { en: "Danube", "zh-hk": "多瑙河", "zh-cn": "多瑙河", "zh-tw": "多瑙河" }, v: 2850 },
        { n: { en: "Ganges", "zh-hk": "恆河", "zh-cn": "恒河", "zh-tw": "恆河" }, v: 2525 },
        { n: { en: "Murray", "zh-hk": "墨累河", "zh-cn": "墨累河", "zh-tw": "墨累河" }, v: 2508 },
        { n: { en: "Pearl River", "zh-hk": "珠江", "zh-cn": "珠江", "zh-tw": "珠江" }, v: 2400 },
        { n: { en: "Colorado", "zh-hk": "科羅拉多河", "zh-cn": "科罗拉多河", "zh-tw": "科羅拉多河" }, v: 2330 },
        { n: { en: "Rhine", "zh-hk": "萊茵河", "zh-cn": "莱茵河", "zh-tw": "萊茵河" }, v: 1233 },
        { n: { en: "Seine", "zh-hk": "塞納河", "zh-cn": "塞纳河", "zh-tw": "塞納河" }, v: 777 },
        { n: { en: "Thames", "zh-hk": "泰晤士河", "zh-cn": "泰晤士河", "zh-tw": "泰晤士河" }, v: 346 }
      ]
    },
    {
      id: "speed",
      label: { en: "Top speed", "zh-hk": "最高速度", "zh-cn": "最高速度", "zh-tw": "最高速度" },
      unit: { en: "km/h", "zh-hk": "公里／小時", "zh-cn": "公里／小时", "zh-tw": "公里／小時" },
      items: [
        { n: { en: "Peregrine falcon (dive)", "zh-hk": "游隼（俯衝）", "zh-cn": "游隼（俯冲）", "zh-tw": "游隼（俯衝）" }, v: 389 },
        { n: { en: "Cheetah", "zh-hk": "獵豹", "zh-cn": "猎豹", "zh-tw": "獵豹" }, v: 112 },
        { n: { en: "Sailfish", "zh-hk": "旗魚", "zh-cn": "旗鱼", "zh-tw": "旗魚" }, v: 110 },
        { n: { en: "Pronghorn antelope", "zh-hk": "叉角羚", "zh-cn": "叉角羚", "zh-tw": "叉角羚" }, v: 88 },
        { n: { en: "Greyhound", "zh-hk": "靈緹犬", "zh-cn": "灵缇犬", "zh-tw": "靈緹犬" }, v: 72 },
        { n: { en: "Ostrich", "zh-hk": "鴕鳥", "zh-cn": "鸵鸟", "zh-tw": "鴕鳥" }, v: 70 },
        { n: { en: "Hare", "zh-hk": "野兔", "zh-cn": "野兔", "zh-tw": "野兔" }, v: 60 },
        { n: { en: "House cat", "zh-hk": "家貓", "zh-cn": "家猫", "zh-tw": "家貓" }, v: 48 },
        { n: { en: "Fastest human sprinter", "zh-hk": "人類短跑冠軍", "zh-cn": "人类短跑冠军", "zh-tw": "人類短跑冠軍" }, v: 45 },
        { n: { en: "Elephant", "zh-hk": "大象", "zh-cn": "大象", "zh-tw": "大象" }, v: 40 },
        { n: { en: "Hippo", "zh-hk": "河馬", "zh-cn": "河马", "zh-tw": "河馬" }, v: 30 },
        { n: { en: "Chicken", "zh-hk": "雞", "zh-cn": "鸡", "zh-tw": "雞" }, v: 14 },
        { n: { en: "Sloth", "zh-hk": "樹懶", "zh-cn": "树懒", "zh-tw": "樹懶" }, v: 0.3 }
      ]
    },
    {
      id: "lifespan",
      label: { en: "Typical lifespan", "zh-hk": "平均壽命", "zh-cn": "平均寿命", "zh-tw": "平均壽命" },
      unit: { en: "years", "zh-hk": "年", "zh-cn": "年", "zh-tw": "年" },
      items: [
        { n: { en: "Greenland shark", "zh-hk": "格陵蘭鯊", "zh-cn": "格陵兰鲨", "zh-tw": "格陵蘭鯊" }, v: 400 },
        { n: { en: "Bowhead whale", "zh-hk": "弓頭鯨", "zh-cn": "弓头鲸", "zh-tw": "弓頭鯨" }, v: 200 },
        { n: { en: "Galápagos tortoise", "zh-hk": "加拉帕戈斯象龜", "zh-cn": "加拉帕戈斯象龟", "zh-tw": "加拉巴哥象龜" }, v: 120 },
        { n: { en: "Elephant", "zh-hk": "大象", "zh-cn": "大象", "zh-tw": "大象" }, v: 65 },
        { n: { en: "Macaw", "zh-hk": "金剛鸚鵡", "zh-cn": "金刚鹦鹉", "zh-tw": "金剛鸚鵡" }, v: 60 },
        { n: { en: "Gorilla", "zh-hk": "大猩猩", "zh-cn": "大猩猩", "zh-tw": "大猩猩" }, v: 40 },
        { n: { en: "Horse", "zh-hk": "馬", "zh-cn": "马", "zh-tw": "馬" }, v: 28 },
        { n: { en: "House cat", "zh-hk": "家貓", "zh-cn": "家猫", "zh-tw": "家貓" }, v: 16 },
        { n: { en: "Lion", "zh-hk": "獅子", "zh-cn": "狮子", "zh-tw": "獅子" }, v: 14 },
        { n: { en: "Dog", "zh-hk": "狗", "zh-cn": "狗", "zh-tw": "狗" }, v: 12 },
        { n: { en: "Rabbit", "zh-hk": "兔", "zh-cn": "兔子", "zh-tw": "兔子" }, v: 9 },
        { n: { en: "Hamster", "zh-hk": "倉鼠", "zh-cn": "仓鼠", "zh-tw": "倉鼠" }, v: 2.5 },
        { n: { en: "Worker honeybee", "zh-hk": "工蜂", "zh-cn": "工蜂", "zh-tw": "工蜂" }, v: 0.1 }
      ]
    },
    {
      id: "calories",
      label: { en: "Calories per 100 g", "zh-hk": "每100克卡路里", "zh-cn": "每100克卡路里", "zh-tw": "每100公克卡路里" },
      unit: { en: "kcal", "zh-hk": "千卡", "zh-cn": "千卡", "zh-tw": "大卡" },
      items: [
        { n: { en: "Butter", "zh-hk": "牛油", "zh-cn": "黄油", "zh-tw": "奶油" }, v: 717 },
        { n: { en: "Peanut butter", "zh-hk": "花生醬", "zh-cn": "花生酱", "zh-tw": "花生醬" }, v: 588 },
        { n: { en: "Milk chocolate", "zh-hk": "牛奶朱古力", "zh-cn": "牛奶巧克力", "zh-tw": "牛奶巧克力" }, v: 535 },
        { n: { en: "Instant noodles (dry)", "zh-hk": "即食麵（乾）", "zh-cn": "方便面（干）", "zh-tw": "泡麵（乾）" }, v: 440 },
        { n: { en: "Croissant", "zh-hk": "牛角包", "zh-cn": "牛角包", "zh-tw": "可頌" }, v: 406 },
        { n: { en: "Honey", "zh-hk": "蜜糖", "zh-cn": "蜂蜜", "zh-tw": "蜂蜜" }, v: 304 },
        { n: { en: "Pizza", "zh-hk": "薄餅", "zh-cn": "披萨", "zh-tw": "披薩" }, v: 266 },
        { n: { en: "Salmon", "zh-hk": "三文魚", "zh-cn": "三文鱼", "zh-tw": "鮭魚" }, v: 208 },
        { n: { en: "Avocado", "zh-hk": "牛油果", "zh-cn": "牛油果", "zh-tw": "酪梨" }, v: 160 },
        { n: { en: "Boiled egg", "zh-hk": "烚蛋", "zh-cn": "水煮蛋", "zh-tw": "水煮蛋" }, v: 155 },
        { n: { en: "Cooked white rice", "zh-hk": "白飯", "zh-cn": "白米饭", "zh-tw": "白飯" }, v: 130 },
        { n: { en: "Banana", "zh-hk": "香蕉", "zh-cn": "香蕉", "zh-tw": "香蕉" }, v: 89 },
        { n: { en: "Tofu", "zh-hk": "豆腐", "zh-cn": "豆腐", "zh-tw": "豆腐" }, v: 76 },
        { n: { en: "Apple", "zh-hk": "蘋果", "zh-cn": "苹果", "zh-tw": "蘋果" }, v: 52 },
        { n: { en: "Broccoli", "zh-hk": "西蘭花", "zh-cn": "西兰花", "zh-tw": "綠花椰菜" }, v: 34 },
        { n: { en: "Cucumber", "zh-hk": "青瓜", "zh-cn": "黄瓜", "zh-tw": "小黃瓜" }, v: 15 }
      ]
    },
    {
      id: "space",
      label: { en: "Diameter (space objects)", "zh-hk": "直徑（天體）", "zh-cn": "直径（天体）", "zh-tw": "直徑（天體）" },
      unit: { en: "km", "zh-hk": "公里", "zh-cn": "公里", "zh-tw": "公里" },
      items: [
        { n: { en: "The Sun", "zh-hk": "太陽", "zh-cn": "太阳", "zh-tw": "太陽" }, v: 1392700 },
        { n: { en: "Jupiter", "zh-hk": "木星", "zh-cn": "木星", "zh-tw": "木星" }, v: 139820 },
        { n: { en: "Saturn", "zh-hk": "土星", "zh-cn": "土星", "zh-tw": "土星" }, v: 116460 },
        { n: { en: "Uranus", "zh-hk": "天王星", "zh-cn": "天王星", "zh-tw": "天王星" }, v: 50724 },
        { n: { en: "Neptune", "zh-hk": "海王星", "zh-cn": "海王星", "zh-tw": "海王星" }, v: 49244 },
        { n: { en: "Earth", "zh-hk": "地球", "zh-cn": "地球", "zh-tw": "地球" }, v: 12742 },
        { n: { en: "Venus", "zh-hk": "金星", "zh-cn": "金星", "zh-tw": "金星" }, v: 12104 },
        { n: { en: "Mars", "zh-hk": "火星", "zh-cn": "火星", "zh-tw": "火星" }, v: 6779 },
        { n: { en: "Ganymede", "zh-hk": "木衛三", "zh-cn": "木卫三", "zh-tw": "木衛三" }, v: 5268 },
        { n: { en: "Titan", "zh-hk": "土衛六", "zh-cn": "土卫六", "zh-tw": "土衛六" }, v: 5150 },
        { n: { en: "Mercury", "zh-hk": "水星", "zh-cn": "水星", "zh-tw": "水星" }, v: 4879 },
        { n: { en: "The Moon", "zh-hk": "月球", "zh-cn": "月球", "zh-tw": "月球" }, v: 3475 },
        { n: { en: "Pluto", "zh-hk": "冥王星", "zh-cn": "冥王星", "zh-tw": "冥王星" }, v: 2377 }
      ]
    },
    {
      id: "boxoffice",
      label: { en: "Worldwide box office (US$M)", "zh-hk": "全球票房（百萬美元）", "zh-cn": "全球票房（百万美元）", "zh-tw": "全球票房（百萬美元）" },
      unit: { en: "US$M", "zh-hk": "百萬美元", "zh-cn": "百万美元", "zh-tw": "百萬美元" },
      items: [
        { n: { en: "Avatar", "zh-hk": "阿凡達", "zh-cn": "阿凡达", "zh-tw": "阿凡達" }, v: 2923 },
        { n: { en: "Avengers: Endgame", "zh-hk": "復仇者聯盟4：終局之戰", "zh-cn": "复仇者联盟4：终局之战", "zh-tw": "復仇者聯盟4：終局之戰" }, v: 2798 },
        { n: { en: "Avatar: The Way of Water", "zh-hk": "阿凡達：水之道", "zh-cn": "阿凡达：水之道", "zh-tw": "阿凡達：水之道" }, v: 2320 },
        { n: { en: "Titanic", "zh-hk": "鐵達尼號", "zh-cn": "泰坦尼克号", "zh-tw": "鐵達尼號" }, v: 2264 },
        { n: { en: "Star Wars: The Force Awakens", "zh-hk": "星球大戰：原力覺醒", "zh-cn": "星球大战：原力觉醒", "zh-tw": "星際大戰：原力覺醒" }, v: 2071 },
        { n: { en: "Avengers: Infinity War", "zh-hk": "復仇者聯盟3：無限之戰", "zh-cn": "复仇者联盟3：无限战争", "zh-tw": "復仇者聯盟3：無限之戰" }, v: 2048 },
        { n: { en: "Spider-Man: No Way Home", "zh-hk": "蜘蛛俠：不戰無歸", "zh-cn": "蜘蛛侠：英雄无归", "zh-tw": "蜘蛛人：無家日" }, v: 1921 },
        { n: { en: "Inside Out 2", "zh-hk": "玩轉腦朋友2", "zh-cn": "头脑特工队2", "zh-tw": "腦筋急轉彎2" }, v: 1699 },
        { n: { en: "Jurassic World", "zh-hk": "侏羅紀世界", "zh-cn": "侏罗纪世界", "zh-tw": "侏羅紀世界" }, v: 1671 },
        { n: { en: "The Lion King (2019)", "zh-hk": "獅子王（2019）", "zh-cn": "狮子王（2019）", "zh-tw": "獅子王（2019）" }, v: 1657 },
        { n: { en: "Frozen II", "zh-hk": "魔雪奇緣2", "zh-cn": "冰雪奇缘2", "zh-tw": "冰雪奇緣2" }, v: 1450 },
        { n: { en: "Barbie", "zh-hk": "Barbie 芭比", "zh-cn": "芭比", "zh-tw": "芭比" }, v: 1446 },
        { n: { en: "Oppenheimer", "zh-hk": "奧本海默", "zh-cn": "奥本海默", "zh-tw": "奧本海默" }, v: 975 },
        { n: { en: "La La Land", "zh-hk": "星聲夢裡人", "zh-cn": "爱乐之城", "zh-tw": "樂來越愛你" }, v: 472 },
        { n: { en: "Parasite", "zh-hk": "上流寄生族", "zh-cn": "寄生虫", "zh-tw": "寄生上流" }, v: 262 }
      ]
    },
    {
      id: "invented",
      label: { en: "Year it was invented", "zh-hk": "發明年份", "zh-cn": "发明年份", "zh-tw": "發明年份" },
      unit: { en: "", "zh-hk": "年", "zh-cn": "年", "zh-tw": "年" },
      gap: 8,
      items: [
        { n: { en: "The bicycle", "zh-hk": "單車", "zh-cn": "自行车", "zh-tw": "腳踏車" }, v: 1817 },
        { n: { en: "The telephone", "zh-hk": "電話", "zh-cn": "电话", "zh-tw": "電話" }, v: 1876 },
        { n: { en: "The car", "zh-hk": "汽車", "zh-cn": "汽车", "zh-tw": "汽車" }, v: 1886 },
        { n: { en: "The escalator", "zh-hk": "扶手電梯", "zh-cn": "自动扶梯", "zh-tw": "電扶梯" }, v: 1896 },
        { n: { en: "The teabag", "zh-hk": "茶包", "zh-cn": "茶包", "zh-tw": "茶包" }, v: 1908 },
        { n: { en: "The zipper", "zh-hk": "拉鏈", "zh-cn": "拉链", "zh-tw": "拉鍊" }, v: 1913 },
        { n: { en: "Television", "zh-hk": "電視", "zh-cn": "电视", "zh-tw": "電視" }, v: 1927 },
        { n: { en: "The ballpoint pen", "zh-hk": "原子筆", "zh-cn": "圆珠笔", "zh-tw": "原子筆" }, v: 1938 },
        { n: { en: "The microwave oven", "zh-hk": "微波爐", "zh-cn": "微波炉", "zh-tw": "微波爐" }, v: 1946 },
        { n: { en: "Instant noodles", "zh-hk": "即食麵", "zh-cn": "方便面", "zh-tw": "泡麵" }, v: 1958 },
        { n: { en: "Email", "zh-hk": "電郵", "zh-cn": "电子邮件", "zh-tw": "電子郵件" }, v: 1971 },
        { n: { en: "The World Wide Web", "zh-hk": "萬維網", "zh-cn": "万维网", "zh-tw": "全球資訊網" }, v: 1989 },
        { n: { en: "The iPhone", "zh-hk": "iPhone", "zh-cn": "iPhone", "zh-tw": "iPhone" }, v: 2007 }
      ]
    },
    {
      id: "speakers",
      label: { en: "Speakers worldwide (incl. 2nd language)", "zh-hk": "全球使用人數（連第二語言）", "zh-cn": "全球使用人数（含第二语言）", "zh-tw": "全球使用人數（含第二語言）" },
      unit: { en: "people", "zh-hk": "人", "zh-cn": "人", "zh-tw": "人" },
      items: [
        { n: { en: "English", "zh-hk": "英文", "zh-cn": "英语", "zh-tw": "英文" }, v: 1500000000 },
        { n: { en: "Mandarin", "zh-hk": "普通話", "zh-cn": "普通话", "zh-tw": "國語" }, v: 1100000000 },
        { n: { en: "Hindi", "zh-hk": "印地語", "zh-cn": "印地语", "zh-tw": "印地語" }, v: 600000000 },
        { n: { en: "Spanish", "zh-hk": "西班牙語", "zh-cn": "西班牙语", "zh-tw": "西班牙語" }, v: 560000000 },
        { n: { en: "Arabic", "zh-hk": "阿拉伯語", "zh-cn": "阿拉伯语", "zh-tw": "阿拉伯語" }, v: 380000000 },
        { n: { en: "French", "zh-hk": "法語", "zh-cn": "法语", "zh-tw": "法語" }, v: 310000000 },
        { n: { en: "Bengali", "zh-hk": "孟加拉語", "zh-cn": "孟加拉语", "zh-tw": "孟加拉語" }, v: 270000000 },
        { n: { en: "Portuguese", "zh-hk": "葡萄牙語", "zh-cn": "葡萄牙语", "zh-tw": "葡萄牙語" }, v: 260000000 },
        { n: { en: "Russian", "zh-hk": "俄語", "zh-cn": "俄语", "zh-tw": "俄語" }, v: 255000000 },
        { n: { en: "German", "zh-hk": "德語", "zh-cn": "德语", "zh-tw": "德語" }, v: 135000000 },
        { n: { en: "Japanese", "zh-hk": "日語", "zh-cn": "日语", "zh-tw": "日語" }, v: 123000000 },
        { n: { en: "Cantonese", "zh-hk": "廣東話", "zh-cn": "粤语", "zh-tw": "廣東話" }, v: 86000000 },
        { n: { en: "Korean", "zh-hk": "韓語", "zh-cn": "韩语", "zh-tw": "韓語" }, v: 82000000 },
        { n: { en: "Thai", "zh-hk": "泰語", "zh-cn": "泰语", "zh-tw": "泰語" }, v: 61000000 }
      ]
    },
    {
      id: "gdp",
      label: { en: "GDP (nominal, US$B)", "zh-hk": "GDP（名義，十億美元）", "zh-cn": "GDP（名义，十亿美元）", "zh-tw": "GDP（名義，十億美元）" },
      unit: { en: "US$B", "zh-hk": "十億美元", "zh-cn": "十亿美元", "zh-tw": "十億美元" },
      items: [
        { n: { en: "United States", "zh-hk": "美國", "zh-cn": "美国", "zh-tw": "美國" }, v: 27000 },
        { n: { en: "China", "zh-hk": "中國", "zh-cn": "中国", "zh-tw": "中國" }, v: 17700 },
        { n: { en: "Germany", "zh-hk": "德國", "zh-cn": "德国", "zh-tw": "德國" }, v: 4400 },
        { n: { en: "India", "zh-hk": "印度", "zh-cn": "印度", "zh-tw": "印度" }, v: 3700 },
        { n: { en: "United Kingdom", "zh-hk": "英國", "zh-cn": "英国", "zh-tw": "英國" }, v: 3300 },
        { n: { en: "France", "zh-hk": "法國", "zh-cn": "法国", "zh-tw": "法國" }, v: 3000 },
        { n: { en: "Italy", "zh-hk": "意大利", "zh-cn": "意大利", "zh-tw": "義大利" }, v: 2250 },
        { n: { en: "South Korea", "zh-hk": "南韓", "zh-cn": "韩国", "zh-tw": "韓國" }, v: 1710 },
        { n: { en: "Spain", "zh-hk": "西班牙", "zh-cn": "西班牙", "zh-tw": "西班牙" }, v: 1580 },
        { n: { en: "Indonesia", "zh-hk": "印尼", "zh-cn": "印度尼西亚", "zh-tw": "印尼" }, v: 1370 },
        { n: { en: "Netherlands", "zh-hk": "荷蘭", "zh-cn": "荷兰", "zh-tw": "荷蘭" }, v: 1120 },
        { n: { en: "Switzerland", "zh-hk": "瑞士", "zh-cn": "瑞士", "zh-tw": "瑞士" }, v: 885 },
        { n: { en: "Argentina", "zh-hk": "阿根廷", "zh-cn": "阿根廷", "zh-tw": "阿根廷" }, v: 640 },
        { n: { en: "Thailand", "zh-hk": "泰國", "zh-cn": "泰国", "zh-tw": "泰國" }, v: 515 },
        { n: { en: "Hong Kong", "zh-hk": "香港", "zh-cn": "香港", "zh-tw": "香港" }, v: 385 }
      ]
    },
    {
      id: "vehiclespeed",
      label: { en: "Typical top speed (vehicles)", "zh-hk": "最高速度（交通工具）", "zh-cn": "最高速度（交通工具）", "zh-tw": "最高速度（交通工具）" },
      unit: { en: "km/h", "zh-hk": "公里／小時", "zh-cn": "公里／小时", "zh-tw": "公里／小時" },
      items: [
        { n: { en: "Rocket reaching orbit", "zh-hk": "入軌火箭", "zh-cn": "入轨火箭", "zh-tw": "入軌火箭" }, v: 28000 },
        { n: { en: "Apollo capsule re-entry", "zh-hk": "阿波羅返回艙", "zh-cn": "阿波罗返回舱", "zh-tw": "阿波羅返回艙" }, v: 39000 },
        { n: { en: "Concorde", "zh-hk": "和諧式客機", "zh-cn": "协和式客机", "zh-tw": "協和式客機" }, v: 2180 },
        { n: { en: "Fighter jet", "zh-hk": "戰鬥機", "zh-cn": "战斗机", "zh-tw": "戰鬥機" }, v: 2400 },
        { n: { en: "Airliner (cruise)", "zh-hk": "民航機（巡航）", "zh-cn": "民航客机（巡航）", "zh-tw": "民航機（巡航）" }, v: 900 },
        { n: { en: "Formula 1 car", "zh-hk": "一級方程式賽車", "zh-cn": "F1赛车", "zh-tw": "F1賽車" }, v: 370 },
        { n: { en: "Shinkansen bullet train", "zh-hk": "新幹線", "zh-cn": "新干线", "zh-tw": "新幹線" }, v: 320 },
        { n: { en: "Highway speed limit (typical)", "zh-hk": "高速公路限速", "zh-cn": "高速公路限速", "zh-tw": "高速公路限速" }, v: 120 },
        { n: { en: "Racing bicycle (sprint)", "zh-hk": "公路單車（衝刺）", "zh-cn": "公路自行车（冲刺）", "zh-tw": "公路自行車（衝刺）" }, v: 70 },
        { n: { en: "Cargo ship", "zh-hk": "貨櫃船", "zh-cn": "货轮", "zh-tw": "貨櫃船" }, v: 45 },
        { n: { en: "City e-scooter", "zh-hk": "電動滑板車", "zh-cn": "电动滑板车", "zh-tw": "電動滑板車" }, v: 25 },
        { n: { en: "Walking", "zh-hk": "行路", "zh-cn": "步行", "zh-tw": "走路" }, v: 5 }
      ]
    }
  ];
})();
