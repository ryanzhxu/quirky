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
      label: { en: "Metro population", "zh-hk": "都會區人口", "zh-cn": "都市圈人口" },
      unit: { en: "people", "zh-hk": "人", "zh-cn": "人" },
      items: [
        { n: { en: "Tokyo", "zh-hk": "東京", "zh-cn": "东京" }, v: 37400000 },
        { n: { en: "Delhi", "zh-hk": "德里", "zh-cn": "德里" }, v: 32900000 },
        { n: { en: "Shanghai", "zh-hk": "上海", "zh-cn": "上海" }, v: 29200000 },
        { n: { en: "Seoul", "zh-hk": "首爾", "zh-cn": "首尔" }, v: 25500000 },
        { n: { en: "Mexico City", "zh-hk": "墨西哥城", "zh-cn": "墨西哥城" }, v: 22300000 },
        { n: { en: "Mumbai", "zh-hk": "孟買", "zh-cn": "孟买" }, v: 21300000 },
        { n: { en: "Osaka", "zh-hk": "大阪", "zh-cn": "大阪" }, v: 19000000 },
        { n: { en: "New York", "zh-hk": "紐約", "zh-cn": "纽约" }, v: 18900000 },
        { n: { en: "Istanbul", "zh-hk": "伊斯坦布爾", "zh-cn": "伊斯坦布尔" }, v: 15800000 },
        { n: { en: "Buenos Aires", "zh-hk": "布宜諾斯艾利斯", "zh-cn": "布宜诺斯艾利斯" }, v: 15400000 },
        { n: { en: "Paris", "zh-hk": "巴黎", "zh-cn": "巴黎" }, v: 11200000 },
        { n: { en: "London", "zh-hk": "倫敦", "zh-cn": "伦敦" }, v: 9600000 },
        { n: { en: "Hong Kong", "zh-hk": "香港", "zh-cn": "香港" }, v: 7500000 },
        { n: { en: "Singapore", "zh-hk": "新加坡", "zh-cn": "新加坡" }, v: 6000000 }
      ]
    },
    {
      id: "area",
      label: { en: "Country area (km²)", "zh-hk": "國土面積（平方公里）", "zh-cn": "国土面积（平方公里）" },
      unit: { en: "km²", "zh-hk": "平方公里", "zh-cn": "平方公里" },
      items: [
        { n: { en: "Russia", "zh-hk": "俄羅斯", "zh-cn": "俄罗斯" }, v: 17098000 },
        { n: { en: "Canada", "zh-hk": "加拿大", "zh-cn": "加拿大" }, v: 9985000 },
        { n: { en: "Brazil", "zh-hk": "巴西", "zh-cn": "巴西" }, v: 8516000 },
        { n: { en: "Australia", "zh-hk": "澳洲", "zh-cn": "澳大利亚" }, v: 7692000 },
        { n: { en: "India", "zh-hk": "印度", "zh-cn": "印度" }, v: 3287000 },
        { n: { en: "Argentina", "zh-hk": "阿根廷", "zh-cn": "阿根廷" }, v: 2780000 },
        { n: { en: "Kazakhstan", "zh-hk": "哈薩克", "zh-cn": "哈萨克斯坦" }, v: 2725000 },
        { n: { en: "Algeria", "zh-hk": "阿爾及利亞", "zh-cn": "阿尔及利亚" }, v: 2382000 },
        { n: { en: "Mexico", "zh-hk": "墨西哥", "zh-cn": "墨西哥" }, v: 1964000 },
        { n: { en: "Indonesia", "zh-hk": "印尼", "zh-cn": "印度尼西亚" }, v: 1905000 },
        { n: { en: "Mongolia", "zh-hk": "蒙古", "zh-cn": "蒙古" }, v: 1564000 },
        { n: { en: "Japan", "zh-hk": "日本", "zh-cn": "日本" }, v: 378000 },
        { n: { en: "Germany", "zh-hk": "德國", "zh-cn": "德国" }, v: 357600 },
        { n: { en: "New Zealand", "zh-hk": "新西蘭", "zh-cn": "新西兰" }, v: 268000 },
        { n: { en: "United Kingdom", "zh-hk": "英國", "zh-cn": "英国" }, v: 243600 },
        { n: { en: "Iceland", "zh-hk": "冰島", "zh-cn": "冰岛" }, v: 103000 }
      ]
    },
    {
      id: "pop",
      label: { en: "Country population", "zh-hk": "國家人口", "zh-cn": "国家人口" },
      unit: { en: "people", "zh-hk": "人", "zh-cn": "人" },
      items: [
        { n: { en: "India", "zh-hk": "印度", "zh-cn": "印度" }, v: 1428000000 },
        { n: { en: "China", "zh-hk": "中國", "zh-cn": "中国" }, v: 1411000000 },
        { n: { en: "United States", "zh-hk": "美國", "zh-cn": "美国" }, v: 335000000 },
        { n: { en: "Indonesia", "zh-hk": "印尼", "zh-cn": "印度尼西亚" }, v: 277000000 },
        { n: { en: "Pakistan", "zh-hk": "巴基斯坦", "zh-cn": "巴基斯坦" }, v: 240000000 },
        { n: { en: "Nigeria", "zh-hk": "尼日利亞", "zh-cn": "尼日利亚" }, v: 223000000 },
        { n: { en: "Brazil", "zh-hk": "巴西", "zh-cn": "巴西" }, v: 216000000 },
        { n: { en: "Bangladesh", "zh-hk": "孟加拉", "zh-cn": "孟加拉国" }, v: 173000000 },
        { n: { en: "Russia", "zh-hk": "俄羅斯", "zh-cn": "俄罗斯" }, v: 144000000 },
        { n: { en: "Mexico", "zh-hk": "墨西哥", "zh-cn": "墨西哥" }, v: 128000000 },
        { n: { en: "Japan", "zh-hk": "日本", "zh-cn": "日本" }, v: 124000000 },
        { n: { en: "Egypt", "zh-hk": "埃及", "zh-cn": "埃及" }, v: 112000000 },
        { n: { en: "Vietnam", "zh-hk": "越南", "zh-cn": "越南" }, v: 99000000 },
        { n: { en: "Germany", "zh-hk": "德國", "zh-cn": "德国" }, v: 84000000 },
        { n: { en: "Thailand", "zh-hk": "泰國", "zh-cn": "泰国" }, v: 72000000 },
        { n: { en: "United Kingdom", "zh-hk": "英國", "zh-cn": "英国" }, v: 68000000 },
        { n: { en: "France", "zh-hk": "法國", "zh-cn": "法国" }, v: 65000000 },
        { n: { en: "South Korea", "zh-hk": "南韓", "zh-cn": "韩国" }, v: 52000000 },
        { n: { en: "Canada", "zh-hk": "加拿大", "zh-cn": "加拿大" }, v: 40000000 },
        { n: { en: "Australia", "zh-hk": "澳洲", "zh-cn": "澳大利亚" }, v: 26000000 }
      ]
    },
    {
      id: "structures",
      label: { en: "Height of famous structures", "zh-hk": "著名建築高度", "zh-cn": "著名建筑高度" },
      unit: { en: "m", "zh-hk": "米", "zh-cn": "米" },
      items: [
        { n: { en: "Burj Khalifa", "zh-hk": "哈利法塔", "zh-cn": "哈利法塔" }, v: 828 },
        { n: { en: "Tokyo Skytree", "zh-hk": "東京晴空塔", "zh-cn": "东京晴空塔" }, v: 634 },
        { n: { en: "Shanghai Tower", "zh-hk": "上海中心大廈", "zh-cn": "上海中心大厦" }, v: 632 },
        { n: { en: "One World Trade Center", "zh-hk": "世貿中心一號大樓", "zh-cn": "世贸中心一号大楼" }, v: 541 },
        { n: { en: "Taipei 101", "zh-hk": "台北101", "zh-cn": "台北101" }, v: 508 },
        { n: { en: "ICC (Hong Kong)", "zh-hk": "環球貿易廣場", "zh-cn": "环球贸易广场" }, v: 484 },
        { n: { en: "Petronas Towers", "zh-hk": "雙子塔", "zh-cn": "双子塔" }, v: 452 },
        { n: { en: "Empire State Building", "zh-hk": "帝國大廈", "zh-cn": "帝国大厦" }, v: 381 },
        { n: { en: "Eiffel Tower", "zh-hk": "巴黎鐵塔", "zh-cn": "埃菲尔铁塔" }, v: 330 },
        { n: { en: "Chrysler Building", "zh-hk": "克萊斯勒大廈", "zh-cn": "克莱斯勒大厦" }, v: 319 },
        { n: { en: "The Shard", "zh-hk": "碎片大廈", "zh-cn": "碎片大厦" }, v: 310 },
        { n: { en: "Great Pyramid of Giza", "zh-hk": "吉薩大金字塔", "zh-cn": "吉萨大金字塔" }, v: 139 },
        { n: { en: "Big Ben", "zh-hk": "大笨鐘", "zh-cn": "大本钟" }, v: 96 },
        { n: { en: "Statue of Liberty", "zh-hk": "自由神像", "zh-cn": "自由女神像" }, v: 93 },
        { n: { en: "Sydney Opera House", "zh-hk": "悉尼歌劇院", "zh-cn": "悉尼歌剧院" }, v: 65 },
        { n: { en: "Christ the Redeemer", "zh-hk": "救世基督像", "zh-cn": "救世基督像" }, v: 38 }
      ]
    },
    {
      id: "mountains",
      label: { en: "Mountain height", "zh-hk": "山峰高度", "zh-cn": "山峰高度" },
      unit: { en: "m", "zh-hk": "米", "zh-cn": "米" },
      items: [
        { n: { en: "Mount Everest", "zh-hk": "珠穆朗瑪峰", "zh-cn": "珠穆朗玛峰" }, v: 8849 },
        { n: { en: "K2", "zh-hk": "K2峰", "zh-cn": "乔戈里峰" }, v: 8611 },
        { n: { en: "Kangchenjunga", "zh-hk": "干城章嘉峰", "zh-cn": "干城章嘉峰" }, v: 8586 },
        { n: { en: "Makalu", "zh-hk": "馬卡魯峰", "zh-cn": "马卡鲁峰" }, v: 8485 },
        { n: { en: "Denali", "zh-hk": "迪那利山", "zh-cn": "迪纳利山" }, v: 6190 },
        { n: { en: "Kilimanjaro", "zh-hk": "乞力馬扎羅山", "zh-cn": "乞力马扎罗山" }, v: 5895 },
        { n: { en: "Mount Elbrus", "zh-hk": "厄爾布魯士山", "zh-cn": "厄尔布鲁士山" }, v: 5642 },
        { n: { en: "Mont Blanc", "zh-hk": "白朗峰", "zh-cn": "勃朗峰" }, v: 4808 },
        { n: { en: "Matterhorn", "zh-hk": "馬特洪峰", "zh-cn": "马特洪峰" }, v: 4478 },
        { n: { en: "Mount Fuji", "zh-hk": "富士山", "zh-cn": "富士山" }, v: 3776 },
        { n: { en: "Mount Olympus", "zh-hk": "奧林匹斯山", "zh-cn": "奥林匹斯山" }, v: 2917 },
        { n: { en: "Ben Nevis", "zh-hk": "本尼維斯山", "zh-cn": "本尼维斯山" }, v: 1345 },
        { n: { en: "Tai Mo Shan (HK)", "zh-hk": "大帽山", "zh-cn": "大帽山（香港）" }, v: 957 },
        { n: { en: "Victoria Peak (HK)", "zh-hk": "太平山", "zh-cn": "太平山（香港）" }, v: 552 }
      ]
    },
    {
      id: "rivers",
      label: { en: "River length", "zh-hk": "河流長度", "zh-cn": "河流长度" },
      unit: { en: "km", "zh-hk": "公里", "zh-cn": "公里" },
      items: [
        { n: { en: "Nile", "zh-hk": "尼羅河", "zh-cn": "尼罗河" }, v: 6650 },
        { n: { en: "Amazon", "zh-hk": "亞馬遜河", "zh-cn": "亚马逊河" }, v: 6400 },
        { n: { en: "Yangtze", "zh-hk": "長江", "zh-cn": "长江" }, v: 6300 },
        { n: { en: "Yellow River", "zh-hk": "黃河", "zh-cn": "黄河" }, v: 5464 },
        { n: { en: "Congo", "zh-hk": "剛果河", "zh-cn": "刚果河" }, v: 4700 },
        { n: { en: "Mekong", "zh-hk": "湄公河", "zh-cn": "湄公河" }, v: 4350 },
        { n: { en: "Danube", "zh-hk": "多瑙河", "zh-cn": "多瑙河" }, v: 2850 },
        { n: { en: "Ganges", "zh-hk": "恆河", "zh-cn": "恒河" }, v: 2525 },
        { n: { en: "Murray", "zh-hk": "墨累河", "zh-cn": "墨累河" }, v: 2508 },
        { n: { en: "Pearl River", "zh-hk": "珠江", "zh-cn": "珠江" }, v: 2400 },
        { n: { en: "Colorado", "zh-hk": "科羅拉多河", "zh-cn": "科罗拉多河" }, v: 2330 },
        { n: { en: "Rhine", "zh-hk": "萊茵河", "zh-cn": "莱茵河" }, v: 1233 },
        { n: { en: "Seine", "zh-hk": "塞納河", "zh-cn": "塞纳河" }, v: 777 },
        { n: { en: "Thames", "zh-hk": "泰晤士河", "zh-cn": "泰晤士河" }, v: 346 }
      ]
    },
    {
      id: "speed",
      label: { en: "Top speed", "zh-hk": "最高速度", "zh-cn": "最高速度" },
      unit: { en: "km/h", "zh-hk": "公里／小時", "zh-cn": "公里／小时" },
      items: [
        { n: { en: "Peregrine falcon (dive)", "zh-hk": "游隼（俯衝）", "zh-cn": "游隼（俯冲）" }, v: 389 },
        { n: { en: "Cheetah", "zh-hk": "獵豹", "zh-cn": "猎豹" }, v: 112 },
        { n: { en: "Sailfish", "zh-hk": "旗魚", "zh-cn": "旗鱼" }, v: 110 },
        { n: { en: "Pronghorn antelope", "zh-hk": "叉角羚", "zh-cn": "叉角羚" }, v: 88 },
        { n: { en: "Greyhound", "zh-hk": "靈緹犬", "zh-cn": "灵缇犬" }, v: 72 },
        { n: { en: "Ostrich", "zh-hk": "鴕鳥", "zh-cn": "鸵鸟" }, v: 70 },
        { n: { en: "Hare", "zh-hk": "野兔", "zh-cn": "野兔" }, v: 60 },
        { n: { en: "House cat", "zh-hk": "家貓", "zh-cn": "家猫" }, v: 48 },
        { n: { en: "Fastest human sprinter", "zh-hk": "人類短跑冠軍", "zh-cn": "人类短跑冠军" }, v: 45 },
        { n: { en: "Elephant", "zh-hk": "大象", "zh-cn": "大象" }, v: 40 },
        { n: { en: "Hippo", "zh-hk": "河馬", "zh-cn": "河马" }, v: 30 },
        { n: { en: "Chicken", "zh-hk": "雞", "zh-cn": "鸡" }, v: 14 },
        { n: { en: "Sloth", "zh-hk": "樹懶", "zh-cn": "树懒" }, v: 0.3 }
      ]
    },
    {
      id: "lifespan",
      label: { en: "Typical lifespan", "zh-hk": "平均壽命", "zh-cn": "平均寿命" },
      unit: { en: "years", "zh-hk": "年", "zh-cn": "年" },
      items: [
        { n: { en: "Greenland shark", "zh-hk": "格陵蘭鯊", "zh-cn": "格陵兰鲨" }, v: 400 },
        { n: { en: "Bowhead whale", "zh-hk": "弓頭鯨", "zh-cn": "弓头鲸" }, v: 200 },
        { n: { en: "Galápagos tortoise", "zh-hk": "加拉帕戈斯象龜", "zh-cn": "加拉帕戈斯象龟" }, v: 120 },
        { n: { en: "Elephant", "zh-hk": "大象", "zh-cn": "大象" }, v: 65 },
        { n: { en: "Macaw", "zh-hk": "金剛鸚鵡", "zh-cn": "金刚鹦鹉" }, v: 60 },
        { n: { en: "Gorilla", "zh-hk": "大猩猩", "zh-cn": "大猩猩" }, v: 40 },
        { n: { en: "Horse", "zh-hk": "馬", "zh-cn": "马" }, v: 28 },
        { n: { en: "House cat", "zh-hk": "家貓", "zh-cn": "家猫" }, v: 16 },
        { n: { en: "Lion", "zh-hk": "獅子", "zh-cn": "狮子" }, v: 14 },
        { n: { en: "Dog", "zh-hk": "狗", "zh-cn": "狗" }, v: 12 },
        { n: { en: "Rabbit", "zh-hk": "兔", "zh-cn": "兔子" }, v: 9 },
        { n: { en: "Hamster", "zh-hk": "倉鼠", "zh-cn": "仓鼠" }, v: 2.5 },
        { n: { en: "Worker honeybee", "zh-hk": "工蜂", "zh-cn": "工蜂" }, v: 0.1 }
      ]
    },
    {
      id: "calories",
      label: { en: "Calories per 100 g", "zh-hk": "每100克卡路里", "zh-cn": "每100克卡路里" },
      unit: { en: "kcal", "zh-hk": "千卡", "zh-cn": "千卡" },
      items: [
        { n: { en: "Butter", "zh-hk": "牛油", "zh-cn": "黄油" }, v: 717 },
        { n: { en: "Peanut butter", "zh-hk": "花生醬", "zh-cn": "花生酱" }, v: 588 },
        { n: { en: "Milk chocolate", "zh-hk": "牛奶朱古力", "zh-cn": "牛奶巧克力" }, v: 535 },
        { n: { en: "Instant noodles (dry)", "zh-hk": "即食麵（乾）", "zh-cn": "方便面（干）" }, v: 440 },
        { n: { en: "Croissant", "zh-hk": "牛角包", "zh-cn": "牛角包" }, v: 406 },
        { n: { en: "Honey", "zh-hk": "蜜糖", "zh-cn": "蜂蜜" }, v: 304 },
        { n: { en: "Pizza", "zh-hk": "薄餅", "zh-cn": "披萨" }, v: 266 },
        { n: { en: "Salmon", "zh-hk": "三文魚", "zh-cn": "三文鱼" }, v: 208 },
        { n: { en: "Avocado", "zh-hk": "牛油果", "zh-cn": "牛油果" }, v: 160 },
        { n: { en: "Boiled egg", "zh-hk": "烚蛋", "zh-cn": "水煮蛋" }, v: 155 },
        { n: { en: "Cooked white rice", "zh-hk": "白飯", "zh-cn": "白米饭" }, v: 130 },
        { n: { en: "Banana", "zh-hk": "香蕉", "zh-cn": "香蕉" }, v: 89 },
        { n: { en: "Tofu", "zh-hk": "豆腐", "zh-cn": "豆腐" }, v: 76 },
        { n: { en: "Apple", "zh-hk": "蘋果", "zh-cn": "苹果" }, v: 52 },
        { n: { en: "Broccoli", "zh-hk": "西蘭花", "zh-cn": "西兰花" }, v: 34 },
        { n: { en: "Cucumber", "zh-hk": "青瓜", "zh-cn": "黄瓜" }, v: 15 }
      ]
    },
    {
      id: "space",
      label: { en: "Diameter (space objects)", "zh-hk": "直徑（天體）", "zh-cn": "直径（天体）" },
      unit: { en: "km", "zh-hk": "公里", "zh-cn": "公里" },
      items: [
        { n: { en: "The Sun", "zh-hk": "太陽", "zh-cn": "太阳" }, v: 1392700 },
        { n: { en: "Jupiter", "zh-hk": "木星", "zh-cn": "木星" }, v: 139820 },
        { n: { en: "Saturn", "zh-hk": "土星", "zh-cn": "土星" }, v: 116460 },
        { n: { en: "Uranus", "zh-hk": "天王星", "zh-cn": "天王星" }, v: 50724 },
        { n: { en: "Neptune", "zh-hk": "海王星", "zh-cn": "海王星" }, v: 49244 },
        { n: { en: "Earth", "zh-hk": "地球", "zh-cn": "地球" }, v: 12742 },
        { n: { en: "Venus", "zh-hk": "金星", "zh-cn": "金星" }, v: 12104 },
        { n: { en: "Mars", "zh-hk": "火星", "zh-cn": "火星" }, v: 6779 },
        { n: { en: "Ganymede", "zh-hk": "木衛三", "zh-cn": "木卫三" }, v: 5268 },
        { n: { en: "Titan", "zh-hk": "土衛六", "zh-cn": "土卫六" }, v: 5150 },
        { n: { en: "Mercury", "zh-hk": "水星", "zh-cn": "水星" }, v: 4879 },
        { n: { en: "The Moon", "zh-hk": "月球", "zh-cn": "月球" }, v: 3475 },
        { n: { en: "Pluto", "zh-hk": "冥王星", "zh-cn": "冥王星" }, v: 2377 }
      ]
    },
    {
      id: "boxoffice",
      label: { en: "Worldwide box office (US$M)", "zh-hk": "全球票房（百萬美元）", "zh-cn": "全球票房（百万美元）" },
      unit: { en: "US$M", "zh-hk": "百萬美元", "zh-cn": "百万美元" },
      items: [
        { n: { en: "Avatar", "zh-hk": "阿凡達", "zh-cn": "阿凡达" }, v: 2923 },
        { n: { en: "Avengers: Endgame", "zh-hk": "復仇者聯盟4：終局之戰", "zh-cn": "复仇者联盟4：终局之战" }, v: 2798 },
        { n: { en: "Avatar: The Way of Water", "zh-hk": "阿凡達：水之道", "zh-cn": "阿凡达：水之道" }, v: 2320 },
        { n: { en: "Titanic", "zh-hk": "鐵達尼號", "zh-cn": "泰坦尼克号" }, v: 2264 },
        { n: { en: "Star Wars: The Force Awakens", "zh-hk": "星球大戰：原力覺醒", "zh-cn": "星球大战：原力觉醒" }, v: 2071 },
        { n: { en: "Avengers: Infinity War", "zh-hk": "復仇者聯盟3：無限之戰", "zh-cn": "复仇者联盟3：无限战争" }, v: 2048 },
        { n: { en: "Spider-Man: No Way Home", "zh-hk": "蜘蛛俠：不戰無歸", "zh-cn": "蜘蛛侠：英雄无归" }, v: 1921 },
        { n: { en: "Inside Out 2", "zh-hk": "玩轉腦朋友2", "zh-cn": "头脑特工队2" }, v: 1699 },
        { n: { en: "Jurassic World", "zh-hk": "侏羅紀世界", "zh-cn": "侏罗纪世界" }, v: 1671 },
        { n: { en: "The Lion King (2019)", "zh-hk": "獅子王（2019）", "zh-cn": "狮子王（2019）" }, v: 1657 },
        { n: { en: "Frozen II", "zh-hk": "魔雪奇緣2", "zh-cn": "冰雪奇缘2" }, v: 1450 },
        { n: { en: "Barbie", "zh-hk": "Barbie 芭比", "zh-cn": "芭比" }, v: 1446 },
        { n: { en: "Oppenheimer", "zh-hk": "奧本海默", "zh-cn": "奥本海默" }, v: 975 },
        { n: { en: "La La Land", "zh-hk": "星聲夢裡人", "zh-cn": "爱乐之城" }, v: 472 },
        { n: { en: "Parasite", "zh-hk": "上流寄生族", "zh-cn": "寄生虫" }, v: 262 }
      ]
    },
    {
      id: "invented",
      label: { en: "Year it was invented", "zh-hk": "發明年份", "zh-cn": "发明年份" },
      unit: { en: "", "zh-hk": "年", "zh-cn": "年" },
      gap: 8,
      items: [
        { n: { en: "The bicycle", "zh-hk": "單車", "zh-cn": "自行车" }, v: 1817 },
        { n: { en: "The telephone", "zh-hk": "電話", "zh-cn": "电话" }, v: 1876 },
        { n: { en: "The car", "zh-hk": "汽車", "zh-cn": "汽车" }, v: 1886 },
        { n: { en: "The escalator", "zh-hk": "扶手電梯", "zh-cn": "自动扶梯" }, v: 1896 },
        { n: { en: "The teabag", "zh-hk": "茶包", "zh-cn": "茶包" }, v: 1908 },
        { n: { en: "The zipper", "zh-hk": "拉鏈", "zh-cn": "拉链" }, v: 1913 },
        { n: { en: "Television", "zh-hk": "電視", "zh-cn": "电视" }, v: 1927 },
        { n: { en: "The ballpoint pen", "zh-hk": "原子筆", "zh-cn": "圆珠笔" }, v: 1938 },
        { n: { en: "The microwave oven", "zh-hk": "微波爐", "zh-cn": "微波炉" }, v: 1946 },
        { n: { en: "Instant noodles", "zh-hk": "即食麵", "zh-cn": "方便面" }, v: 1958 },
        { n: { en: "Email", "zh-hk": "電郵", "zh-cn": "电子邮件" }, v: 1971 },
        { n: { en: "The World Wide Web", "zh-hk": "萬維網", "zh-cn": "万维网" }, v: 1989 },
        { n: { en: "The iPhone", "zh-hk": "iPhone", "zh-cn": "iPhone" }, v: 2007 }
      ]
    },
    {
      id: "speakers",
      label: { en: "Speakers worldwide (incl. 2nd language)", "zh-hk": "全球使用人數（連第二語言）", "zh-cn": "全球使用人数（含第二语言）" },
      unit: { en: "people", "zh-hk": "人", "zh-cn": "人" },
      items: [
        { n: { en: "English", "zh-hk": "英文", "zh-cn": "英语" }, v: 1500000000 },
        { n: { en: "Mandarin", "zh-hk": "普通話", "zh-cn": "普通话" }, v: 1100000000 },
        { n: { en: "Hindi", "zh-hk": "印地語", "zh-cn": "印地语" }, v: 600000000 },
        { n: { en: "Spanish", "zh-hk": "西班牙語", "zh-cn": "西班牙语" }, v: 560000000 },
        { n: { en: "Arabic", "zh-hk": "阿拉伯語", "zh-cn": "阿拉伯语" }, v: 380000000 },
        { n: { en: "French", "zh-hk": "法語", "zh-cn": "法语" }, v: 310000000 },
        { n: { en: "Bengali", "zh-hk": "孟加拉語", "zh-cn": "孟加拉语" }, v: 270000000 },
        { n: { en: "Portuguese", "zh-hk": "葡萄牙語", "zh-cn": "葡萄牙语" }, v: 260000000 },
        { n: { en: "Russian", "zh-hk": "俄語", "zh-cn": "俄语" }, v: 255000000 },
        { n: { en: "German", "zh-hk": "德語", "zh-cn": "德语" }, v: 135000000 },
        { n: { en: "Japanese", "zh-hk": "日語", "zh-cn": "日语" }, v: 123000000 },
        { n: { en: "Cantonese", "zh-hk": "廣東話", "zh-cn": "粤语" }, v: 86000000 },
        { n: { en: "Korean", "zh-hk": "韓語", "zh-cn": "韩语" }, v: 82000000 },
        { n: { en: "Thai", "zh-hk": "泰語", "zh-cn": "泰语" }, v: 61000000 }
      ]
    },
    {
      id: "gdp",
      label: { en: "GDP (nominal, US$B)", "zh-hk": "GDP（名義，十億美元）", "zh-cn": "GDP（名义，十亿美元）" },
      unit: { en: "US$B", "zh-hk": "十億美元", "zh-cn": "十亿美元" },
      items: [
        { n: { en: "United States", "zh-hk": "美國", "zh-cn": "美国" }, v: 27000 },
        { n: { en: "China", "zh-hk": "中國", "zh-cn": "中国" }, v: 17700 },
        { n: { en: "Germany", "zh-hk": "德國", "zh-cn": "德国" }, v: 4400 },
        { n: { en: "India", "zh-hk": "印度", "zh-cn": "印度" }, v: 3700 },
        { n: { en: "United Kingdom", "zh-hk": "英國", "zh-cn": "英国" }, v: 3300 },
        { n: { en: "France", "zh-hk": "法國", "zh-cn": "法国" }, v: 3000 },
        { n: { en: "Italy", "zh-hk": "意大利", "zh-cn": "意大利" }, v: 2250 },
        { n: { en: "South Korea", "zh-hk": "南韓", "zh-cn": "韩国" }, v: 1710 },
        { n: { en: "Spain", "zh-hk": "西班牙", "zh-cn": "西班牙" }, v: 1580 },
        { n: { en: "Indonesia", "zh-hk": "印尼", "zh-cn": "印度尼西亚" }, v: 1370 },
        { n: { en: "Netherlands", "zh-hk": "荷蘭", "zh-cn": "荷兰" }, v: 1120 },
        { n: { en: "Switzerland", "zh-hk": "瑞士", "zh-cn": "瑞士" }, v: 885 },
        { n: { en: "Argentina", "zh-hk": "阿根廷", "zh-cn": "阿根廷" }, v: 640 },
        { n: { en: "Thailand", "zh-hk": "泰國", "zh-cn": "泰国" }, v: 515 },
        { n: { en: "Hong Kong", "zh-hk": "香港", "zh-cn": "香港" }, v: 385 }
      ]
    },
    {
      id: "vehiclespeed",
      label: { en: "Typical top speed (vehicles)", "zh-hk": "最高速度（交通工具）", "zh-cn": "最高速度（交通工具）" },
      unit: { en: "km/h", "zh-hk": "公里／小時", "zh-cn": "公里／小时" },
      items: [
        { n: { en: "Rocket reaching orbit", "zh-hk": "入軌火箭", "zh-cn": "入轨火箭" }, v: 28000 },
        { n: { en: "Apollo capsule re-entry", "zh-hk": "阿波羅返回艙", "zh-cn": "阿波罗返回舱" }, v: 39000 },
        { n: { en: "Concorde", "zh-hk": "和諧式客機", "zh-cn": "协和式客机" }, v: 2180 },
        { n: { en: "Fighter jet", "zh-hk": "戰鬥機", "zh-cn": "战斗机" }, v: 2400 },
        { n: { en: "Airliner (cruise)", "zh-hk": "民航機（巡航）", "zh-cn": "民航客机（巡航）" }, v: 900 },
        { n: { en: "Formula 1 car", "zh-hk": "一級方程式賽車", "zh-cn": "F1赛车" }, v: 370 },
        { n: { en: "Shinkansen bullet train", "zh-hk": "新幹線", "zh-cn": "新干线" }, v: 320 },
        { n: { en: "Highway speed limit (typical)", "zh-hk": "高速公路限速", "zh-cn": "高速公路限速" }, v: 120 },
        { n: { en: "Racing bicycle (sprint)", "zh-hk": "公路單車（衝刺）", "zh-cn": "公路自行车（冲刺）" }, v: 70 },
        { n: { en: "Cargo ship", "zh-hk": "貨櫃船", "zh-cn": "货轮" }, v: 45 },
        { n: { en: "City e-scooter", "zh-hk": "電動滑板車", "zh-cn": "电动滑板车" }, v: 25 },
        { n: { en: "Walking", "zh-hk": "行路", "zh-cn": "步行" }, v: 5 }
      ]
    }
  ];
})();
