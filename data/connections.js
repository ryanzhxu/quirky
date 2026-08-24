/* Quirky dataset — Connections daily puzzles.
   Each puzzle is fully TRANSCREATED per locale: the zh-hk and zh-cn boards are
   their own puzzles (HK Cantonese culture / mainland internet culture), not
   translations of the English board. A locale entry is a complete board:
   4 groups × 4 words, ordered easy → hard (yellow, green, blue, purple).
   Words within one locale's board must be 16 unique strings. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.connections = [

    { // 1
      en: { groups: [
        { name: "Breakfast plate", words: ["EGGS", "TOAST", "PANCAKE", "PORRIDGE"] },
        { name: "To talk on and on", words: ["WAFFLE", "RANT", "BABBLE", "PRATTLE"] },
        { name: "Keyboard symbols", words: ["HASH", "STAR", "POUND", "AT"] },
        { name: "Philosophers", words: ["BACON", "LOCKE", "HUME", "MILL"] }
      ] },
      "zh-hk": { groups: [
        { name: "茶餐廳點心", words: ["菠蘿油", "西多士", "沙嗲牛", "奶油豬"] },
        { name: "「打」啲乜", words: ["邊爐", "波", "工", "冷"] },
        { name: "麻雀術語", words: ["食糊", "碰", "上", "自摸"] },
        { name: "香港「山」", words: ["太平", "獅子", "大帽", "鳳凰"] }
      ] },
      "zh-cn": { groups: [
        { name: "早餐摊常客", words: ["豆浆", "油条", "煎饼", "包子"] },
        { name: "可以「打」的", words: ["工", "游戏", "车", "招呼"] },
        { name: "麻将术语", words: ["胡牌", "碰", "杠", "自摸"] },
        { name: "名山", words: ["泰山", "黄山", "华山", "峨眉"] }
      ] }
    },

    { // 2
      en: { groups: [
        { name: "Things a chair has", words: ["LEGS", "ARMS", "BACK", "SEAT"] },
        { name: "Things a river has", words: ["MOUTH", "BED", "BANK", "SOURCE"] },
        { name: "Things a book has", words: ["SPINE", "JACKET", "TITLE", "APPENDIX"] },
        { name: "Things a storm has", words: ["EYE", "FRONT", "SURGE", "GUST"] }
      ] },
      "zh-hk": { groups: [
        { name: "身體部位", words: ["膊頭", "手踭", "膝頭", "腳眼"] },
        { name: "「口」字組詞", words: ["河", "門", "路", "傷"] },
        { name: "有「腳」嘅嘢", words: ["櫈", "枱", "床", "眼鏡"] },
        { name: "戲曲行當", words: ["生", "旦", "淨", "丑"] }
      ] },
      "zh-cn": { groups: [
        { name: "身体部位", words: ["肩膀", "手肘", "膝盖", "脚踝"] },
        { name: "有「口」的", words: ["河", "门", "路", "伤"] },
        { name: "有「腿」的", words: ["椅子", "桌子", "床", "眼镜"] },
        { name: "京剧行当", words: ["生", "旦", "净", "丑"] }
      ] }
    },

    { // 3
      en: { groups: [
        { name: "Slang for money", words: ["DOUGH", "BREAD", "CHEDDAR", "BACON"] },
        { name: "Bakery items", words: ["ROLL", "BAGEL", "CROISSANT", "MUFFIN"] },
        { name: "___ money", words: ["POCKET", "SMART", "PRIZE", "HUSH"] },
        { name: "Found in a wallet", words: ["CARD", "CASH", "RECEIPT", "PHOTO"] }
      ] },
      "zh-hk": { groups: [
        { name: "錢嘅講法", words: ["銀両", "水", "餅", "盤川"] },
        { name: "麵包舖", words: ["雞尾包", "腸仔包", "蛋撻", "紙包蛋糕"] },
        { name: "「利是」相關", words: ["逗", "封", "拆", "派"] },
        { name: "銀包入面", words: ["八達通", "身份證", "散紙", "單據"] }
      ] },
      "zh-cn": { groups: [
        { name: "钱的说法", words: ["票子", "银子", "钞票", "碎银"] },
        { name: "面包店", words: ["吐司", "贝果", "牛角包", "蛋挞"] },
        { name: "红包相关", words: ["抢", "发", "拆", "封"] },
        { name: "钱包里的", words: ["公交卡", "身份证", "零钱", "小票"] }
      ] }
    },

    { // 4
      en: { groups: [
        { name: "Tennis terms", words: ["ACE", "LOVE", "FAULT", "DEUCE"] },
        { name: "Playing cards", words: ["KING", "QUEEN", "JACK", "TEN"] },
        { name: "Batman villains", words: ["JOKER", "BANE", "RIDDLER", "SCARECROW"] },
        { name: "Birds", words: ["CARDINAL", "KIWI", "SWALLOW", "ROBIN"] }
      ] },
      "zh-hk": { groups: [
        { name: "波類運動", words: ["羽毛球", "乒乓波", "壁球", "籃球"] },
        { name: "啤牌", words: ["煙", "皇后", "積", "細嘅"] },
        { name: "周星馳電影", words: ["食神", "喜劇之王", "少林足球", "功夫"] },
        { name: "雀鳥", words: ["麻鷹", "燕子", "白鴿", "畫眉"] }
      ] },
      "zh-cn": { groups: [
        { name: "球类运动", words: ["羽毛球", "乒乓球", "台球", "篮球"] },
        { name: "扑克牌", words: ["老K", "皇后", "钩", "王炸"] },
        { name: "周星驰电影", words: ["食神", "喜剧之王", "少林足球", "功夫"] },
        { name: "鸟类", words: ["老鹰", "燕子", "鸽子", "画眉"] }
      ] }
    },

    { // 5
      en: { groups: [
        { name: "Mythical creatures", words: ["DRAGON", "PHOENIX", "UNICORN", "KRAKEN"] },
        { name: "Startup lingo", words: ["SEED", "ANGEL", "PITCH", "EXIT"] },
        { name: "Baseball", words: ["BASE", "DIAMOND", "INNING", "BUNT"] },
        { name: "The Simpsons", words: ["HOMER", "BART", "LISA", "MARGE"] }
      ] },
      "zh-hk": { groups: [
        { name: "神獸", words: ["龍", "鳳凰", "麒麟", "貔貅"] },
        { name: "「市」場相關", words: ["牛市", "熊市", "散戶", "莊家"] },
        { name: "「飲茶」四寶", words: ["蝦餃", "燒賣", "叉燒包", "鳳爪"] },
        { name: "武俠兵器", words: ["劍", "刀", "棍", "暗器"] }
      ] },
      "zh-cn": { groups: [
        { name: "神兽", words: ["龙", "凤凰", "麒麟", "貔貅"] },
        { name: "股市黑话", words: ["牛市", "熊市", "韭菜", "庄家"] },
        { name: "早茶点心", words: ["虾饺", "烧卖", "叉烧包", "凤爪"] },
        { name: "武侠兵器", words: ["剑", "刀", "棍", "暗器"] }
      ] }
    },

    { // 6
      en: { groups: [
        { name: "Fish", words: ["BASS", "SOLE", "PERCH", "RAY"] },
        { name: "Voice types", words: ["ALTO", "TENOR", "SOPRANO", "BARITONE"] },
        { name: "Parts of a shoe", words: ["HEEL", "TONGUE", "LACE", "EYELET"] },
        { name: "Kinds of light", words: ["BEAM", "GLARE", "FLICKER", "GLOW"] }
      ] },
      "zh-hk": { groups: [
        { name: "街市海鮮", words: ["石斑", "倉魚", "撻沙", "馬友"] },
        { name: "唱歌相關", words: ["高音", "低音", "走音", "拉尾音"] },
        { name: "鞋嘅部位", words: ["鞋踭", "鞋舌", "鞋帶", "鞋墊"] },
        { name: "「光」字組詞", words: ["月", "燈", "陽", "螢"] }
      ] },
      "zh-cn": { groups: [
        { name: "菜市场的鱼", words: ["鲈鱼", "鲳鱼", "带鱼", "黄花鱼"] },
        { name: "唱歌相关", words: ["高音", "低音", "跑调", "拖尾音"] },
        { name: "鞋的部位", words: ["鞋跟", "鞋舌", "鞋带", "鞋垫"] },
        { name: "会发光的", words: ["月亮", "路灯", "萤火虫", "极光"] }
      ] }
    },

    { // 7
      en: { groups: [
        { name: "Phone gestures", words: ["SWIPE", "TAP", "PINCH", "SCROLL"] },
        { name: "To steal", words: ["NICK", "POCKET", "LIFT", "PALM"] },
        { name: "Gym moves", words: ["CURL", "PRESS", "SQUAT", "PLANK"] },
        { name: "Hairstyles", words: ["BOB", "BUN", "BRAID", "PIXIE"] }
      ] },
      "zh-hk": { groups: [
        { name: "手機動作", words: ["㩒", "撥", "縮放", "碌"] },
        { name: "健身房嘢", words: ["舉鐵", "跑步機", "掌上壓", "深蹲"] },
        { name: "髮型", words: ["陸軍裝", "孖辮", "髻", "蘑菇頭"] },
        { name: "「手」字組詞", words: ["歌", "水", "信", "扶"] }
      ] },
      "zh-cn": { groups: [
        { name: "手机动作", words: ["点", "滑", "缩放", "刷"] },
        { name: "健身房的", words: ["撸铁", "跑步机", "俯卧撑", "深蹲"] },
        { name: "发型", words: ["寸头", "麻花辫", "丸子头", "蘑菇头"] },
        { name: "「手」字组词", words: ["歌", "水", "信", "扶"] }
      ] }
    },

    { // 8
      en: { groups: [
        { name: "___storm", words: ["THUNDER", "SNOW", "DUST", "BRAIN"] },
        { name: "Steaming mad", words: ["HEATED", "BOILING", "FUMING", "SEETHING"] },
        { name: "Cooking verbs", words: ["WHIP", "FOLD", "BEAT", "CREAM"] },
        { name: "Poker actions", words: ["RAISE", "CALL", "CHECK", "BLUFF"] }
      ] },
      "zh-hk": { groups: [
        { name: "天氣", words: ["落狗屎", "打風", "行雷", "翻風"] },
        { name: "「嬲」嘅程度", words: ["谷氣", "扯火", "爆seed", "光火"] },
        { name: "煮食動作", words: ["炆", "灼", "爆香", "打芡"] },
        { name: "傾偈用語", words: ["吹水", "爆料", "拋書包", "數臭"] }
      ] },
      "zh-cn": { groups: [
        { name: "天气", words: ["暴雨", "台风", "打雷", "降温"] },
        { name: "生气的程度", words: ["憋屈", "上火", "破防", "暴走"] },
        { name: "做饭动作", words: ["炖", "焯水", "爆香", "勾芡"] },
        { name: "聊天行为", words: ["唠嗑", "爆料", "掉书袋", "吐槽"] }
      ] }
    },

    { // 9
      en: { groups: [
        { name: "Music genres", words: ["POP", "ROCK", "SOUL", "COUNTRY"] },
        { name: "___ star", words: ["FILM", "SEA", "SUPER", "NORTH"] },
        { name: "A homeland", words: ["NATION", "LAND", "STATE", "REPUBLIC"] },
        { name: "Things you roll", words: ["DICE", "DRUM", "EYES", "CREDITS"] }
      ] },
      "zh-hk": { groups: [
        { name: "音樂類型", words: ["廣東歌", "搖滾", "爵士", "民謠"] },
        { name: "「星」字組詞", words: ["歌", "明", "火", "救"] },
        { name: "「碌」啲乜", words: ["樓梯", "地沙", "卡", "眼"] },
        { name: "香港樂隊", words: ["Beyond", "太極", "達明一派", "草蜢"] }
      ] },
      "zh-cn": { groups: [
        { name: "音乐类型", words: ["流行", "摇滚", "爵士", "民谣"] },
        { name: "「星」字组词", words: ["歌", "明", "火", "救"] },
        { name: "可以「翻」的", words: ["白眼", "旧账", "跟头", "车"] },
        { name: "华语乐队", words: ["五月天", "苏打绿", "逃跑计划", "新裤子"] }
      ] }
    },

    { // 10
      en: { groups: [
        { name: "At the airport", words: ["GATE", "RUNWAY", "CAROUSEL", "CUSTOMS"] },
        { name: "Computer things", words: ["MOUSE", "WINDOW", "DESKTOP", "TERMINAL"] },
        { name: "Fashion week", words: ["MODEL", "COUTURE", "CATWALK", "SILHOUETTE"] },
        { name: "Castle features", words: ["MOAT", "KEEP", "TOWER", "DRAWBRIDGE"] }
      ] },
      "zh-hk": { groups: [
        { name: "機場見到", words: ["登機閘", "行李帶", "海關", "免稅店"] },
        { name: "電腦嘢", words: ["滑鼠", "視窗", "桌面", "終端機"] },
        { name: "行騷相關", words: ["模特兒", "天橋", "高訂", "剪影"] },
        { name: "香港「城」", words: ["九龍", "沙田新", "衛星", "圍"] }
      ] },
      "zh-cn": { groups: [
        { name: "机场能见到", words: ["登机口", "行李转盘", "海关", "免税店"] },
        { name: "电脑相关", words: ["鼠标", "窗口", "桌面", "终端"] },
        { name: "时装周相关", words: ["模特", "T台", "高定", "剪影"] },
        { name: "「城」字组词", words: ["长", "京", "围", "不夜"] }
      ] }
    },

    { // 11
      en: { groups: [
        { name: "Units of time", words: ["SECOND", "MINUTE", "HOUR", "DECADE"] },
        { name: "Rather small", words: ["WEE", "PETITE", "MINI", "COMPACT"] },
        { name: "Second-in-command", words: ["VICE", "DEPUTY", "UNDERSTUDY", "SILVER"] },
        { name: "Happy ___", words: ["CAMPER", "ENDING", "MEAL", "PLACE"] }
      ] },
      "zh-hk": { groups: [
        { name: "時間單位", words: ["一骨", "半晝", "成世", "一陣"] },
        { name: "好細嘅嘢", words: ["蚊型", "迷你", "袖珍", "米粒咁"] },
        { name: "「二」把手", words: ["副手", "替工", "亞軍", "二奶命"] },
        { name: "「開心」講法", words: ["爽", "冧", "興奮", "樂透"] }
      ] },
      "zh-cn": { groups: [
        { name: "时间单位", words: ["一刻钟", "半晌", "一辈子", "一会儿"] },
        { name: "很小的", words: ["迷你", "袖珍", "微型", "芝麻大"] },
        { name: "「二」把手", words: ["副手", "替补", "亚军", "陪跑"] },
        { name: "「开心」的说法", words: ["爽", "美滋滋", "上头", "乐开花"] }
      ] }
    },

    { // 12
      en: { groups: [
        { name: "NYC things", words: ["TAXI", "SUBWAY", "BODEGA", "STOOP"] },
        { name: "Sandwiches", words: ["CLUB", "WRAP", "HERO", "MELT"] },
        { name: "Night out", words: ["BAR", "LOUNGE", "DISCO", "RAVE"] },
        { name: "Yoga class", words: ["MAT", "POSE", "FLOW", "OM"] }
      ] },
      "zh-hk": { groups: [
        { name: "香港交通", words: ["的士", "小巴", "叮叮", "天星小輪"] },
        { name: "港式麵包", words: ["菠蘿包", "雞尾包", "餐包", "提子麥包"] },
        { name: "夜蒲地點", words: ["蘭桂坊", "酒吧", "卡拉OK", "蒲吧"] },
        { name: "瑜伽堂", words: ["瑜伽墊", "拜日式", "冥想", "倒立"] }
      ] },
      "zh-cn": { groups: [
        { name: "城市交通", words: ["出租车", "地铁", "共享单车", "网约车"] },
        { name: "面包种类", words: ["菠萝包", "全麦包", "餐包", "碱水包"] },
        { name: "夜生活", words: ["撸串", "酒吧", "KTV", "夜市"] },
        { name: "瑜伽课", words: ["瑜伽垫", "拜日式", "冥想", "倒立"] }
      ] }
    },

    { // 13
      en: { groups: [
        { name: "Halloween figures", words: ["WITCH", "SKELETON", "VAMPIRE", "MUMMY"] },
        { name: "___writer", words: ["GHOST", "SONG", "TYPE", "SCREEN"] },
        { name: "Squash varieties", words: ["PUMPKIN", "BUTTERNUT", "ACORN", "SPAGHETTI"] },
        { name: "Pasta shapes", words: ["PENNE", "FUSILLI", "ORZO", "RIGATONI"] }
      ] },
      "zh-hk": { groups: [
        { name: "殭屍片元素", words: ["道長", "符", "糯米", "殭屍"] },
        { name: "「鬼」字組詞", words: ["馬", "打", "口", "衰"] },
        { name: "瓜類", words: ["南瓜", "冬瓜", "節瓜", "老黃瓜"] },
        { name: "粉麵舖", words: ["河粉", "米線", "油麵", "瀨粉"] }
      ] },
      "zh-cn": { groups: [
        { name: "恐怖片元素", words: ["贞子", "殭尸", "鬼屋", "午夜凶铃"] },
        { name: "「鬼」字组词", words: ["马", "点子", "机灵", "才"] },
        { name: "瓜类", words: ["南瓜", "冬瓜", "丝瓜", "黄瓜"] },
        { name: "粉面种类", words: ["河粉", "米线", "刀削面", "螺蛳粉"] }
      ] }
    },

    { // 14
      en: { groups: [
        { name: "Market words", words: ["BULL", "BEAR", "HEDGE", "SHORT"] },
        { name: "In the garden", words: ["LAWN", "FENCE", "SHRUB", "TRELLIS"] },
        { name: "Electrical", words: ["CIRCUIT", "FUSE", "OUTLET", "SURGE"] },
        { name: "Zodiac animals", words: ["OX", "RAT", "TIGER", "SNAKE"] }
      ] },
      "zh-hk": { groups: [
        { name: "股市用語", words: ["牛皮", "沽空", "抽新股", "坐艇"] },
        { name: "公園見到", words: ["涼亭", "石櫈", "晨運客", "雀籠"] },
        { name: "屋企電器", words: ["冷氣機", "抽濕機", "熱水爐", "抽油煙機"] },
        { name: "生肖", words: ["牛", "鼠", "虎", "蛇"] }
      ] },
      "zh-cn": { groups: [
        { name: "股市用语", words: ["横盘", "做空", "打新", "套牢"] },
        { name: "公园里的", words: ["凉亭", "长椅", "广场舞", "鸟笼"] },
        { name: "家用电器", words: ["空调", "除湿机", "热水器", "油烟机"] },
        { name: "生肖", words: ["牛", "鼠", "虎", "蛇"] }
      ] }
    },

    { // 15
      en: { groups: [
        { name: "Kitchen utensils", words: ["WHISK", "SPATULA", "LADLE", "TONGS"] },
        { name: "Leave in a hurry", words: ["BOLT", "DASH", "FLEE", "SCRAM"] },
        { name: "Fasteners", words: ["SCREW", "NAIL", "RIVET", "STAPLE"] },
        { name: "Pantry staples", words: ["RICE", "FLOUR", "SALT", "OIL"] }
      ] },
      "zh-hk": { groups: [
        { name: "廚房架生", words: ["鑊鏟", "湯殼", "筲箕", "砧板"] },
        { name: "「走」得快", words: ["閃", "撇", "鬆人", "飛甩"] },
        { name: "五金舖", words: ["螺絲", "釘", "鉗", "士巴拿"] },
        { name: "廚房常備", words: ["米", "生粉", "豉油", "蠔油"] }
      ] },
      "zh-cn": { groups: [
        { name: "厨房工具", words: ["锅铲", "汤勺", "漏勺", "案板"] },
        { name: "「跑路」的说法", words: ["闪人", "开溜", "撤", "溜之大吉"] },
        { name: "五金店", words: ["螺丝", "钉子", "钳子", "扳手"] },
        { name: "厨房常备", words: ["米", "淀粉", "酱油", "蚝油"] }
      ] }
    }

  ];
})();
