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
      ] },
      "zh-tw": { groups: [
        { name: "台式早餐店", words: ["蛋餅", "燒餅", "饅頭", "飯糰"] },
        { name: "抱怨語", words: ["盧", "番", "碎念", "發牢騷"] },
        { name: "鍵盤符號", words: ["井字", "星號", "底線", "括號"] },
        { name: "手搖飲品牌", words: ["五十嵐", "迷客夏", "清心", "大苑子"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "機車零件", words: ["龍頭", "坐墊", "照後鏡", "排氣管"] },
        { name: "拜拜看得到的", words: ["籤筒", "香爐", "廟公", "龍柱"] },
        { name: "書本部位", words: ["書脊", "書衣", "目錄", "附錄"] },
        { name: "颱風天用語", words: ["停班停課", "陸上警報", "海上警報", "眼牆"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "錢的說法", words: ["摳摳", "鈔票", "現金", "銅板"] },
        { name: "台灣伴手禮", words: ["鳳梨酥", "太陽餅", "牛軋糖", "老婆餅"] },
        { name: "拿到壓歲錢會做的事", words: ["領", "包", "拆", "發"] },
        { name: "錢包裡有", words: ["悠遊卡", "健保卡", "零錢", "發票"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "球類運動", words: ["羽球", "桌球", "撞球", "籃球"] },
        { name: "撲克牌", words: ["老K", "皇后", "傑克", "鬼牌"] },
        { name: "布袋戲角色", words: ["史艷文", "素還真", "藏鏡人", "葉小釵"] },
        { name: "鳥類", words: ["老鷹", "燕子", "白鴿", "畫眉"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "四象", words: ["青龍", "白虎", "朱雀", "玄武"] },
        { name: "股市黑話", words: ["多頭", "空頭", "韭菜", "主力"] },
        { name: "傳統米食點心", words: ["割包", "米糕", "肉粽", "碗粿"] },
        { name: "武俠兵器", words: ["劍", "刀", "棍", "暗器"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "漁港常見魚", words: ["石斑", "白鯧", "土魠", "虱目魚"] },
        { name: "唱歌相關", words: ["高音", "低音", "走音", "尾音"] },
        { name: "鞋子部位", words: ["鞋跟", "鞋舌", "鞋帶", "鞋墊"] },
        { name: "會發光的", words: ["月亮", "路燈", "螢火蟲", "極光"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "手機動作", words: ["滑", "點", "縮放", "長按"] },
        { name: "健身房動作", words: ["練", "深蹲", "硬舉", "棒式"] },
        { name: "髮型", words: ["平頭", "馬尾", "瀏海", "電棒燙"] },
        { name: "「手」字組詞", words: ["舵", "選", "兇", "扒"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "天氣", words: ["下雨", "颱風", "打雷", "降溫"] },
        { name: "生氣的程度", words: ["森77", "氣噗噗", "破防", "暴走"] },
        { name: "做菜動作", words: ["燙", "爆香", "勾芡", "悶煮"] },
        { name: "聊天用語", words: ["哈拉", "爆料", "掉書袋", "酸"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "音樂類型", words: ["國語流行", "台語歌", "搖滾", "民謠"] },
        { name: "「星」字組詞", words: ["歌", "明", "火", "救"] },
        { name: "「甩」字慣用語", words: ["甩尾", "甩鍋", "甩賣", "甩門"] },
        { name: "台灣樂團", words: ["五月天", "蘇打綠", "動力火車", "信樂團"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "機場看得到", words: ["登機門", "行李轉盤", "海關", "免稅店"] },
        { name: "電腦相關", words: ["滑鼠", "視窗", "桌面", "螢幕"] },
        { name: "時裝週相關", words: ["模特兒", "伸展台", "高訂", "剪影"] },
        { name: "「城」字組詞", words: ["府", "京", "圍", "不夜"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "時間單位", words: ["一刻鐘", "半晌", "一輩子", "一下下"] },
        { name: "好小的", words: ["迷你", "袖珍", "微型", "芝麻大"] },
        { name: "「二」把手", words: ["副手", "替補", "亞軍", "二當家"] },
        { name: "心情很好的講法", words: ["爽", "揪甘心", "開心", "樂歪了"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "台灣交通", words: ["計程車", "客運", "公車", "捷運"] },
        { name: "台式麵包", words: ["蔥花麵包", "奶酥包", "菠蘿麵包", "紅豆麵包"] },
        { name: "夜生活地點", words: ["夜店", "酒吧", "KTV", "夜市"] },
        { name: "瑜伽課", words: ["瑜伽墊", "拜日式", "冥想", "倒立"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "鬼片元素", words: ["符咒", "收驚", "鬼屋", "通靈"] },
        { name: "「鬼」字組詞", words: ["馬", "混", "迷", "扯"] },
        { name: "瓜類", words: ["南瓜", "冬瓜", "絲瓜", "苦瓜"] },
        { name: "粉麵店", words: ["米粉", "冬粉", "油麵", "意麵"] }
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
      ] },
      "zh-tw": { groups: [
        { name: "股市用語", words: ["盤整", "放空", "抽籤", "套牢"] },
        { name: "公園看得到", words: ["涼亭", "石椅", "溜滑梯", "鳥籠"] },
        { name: "家用電器", words: ["冷氣機", "除濕機", "熱水器", "抽油煙機"] },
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
      ] },
      "zh-tw": { groups: [
        { name: "廚房用具", words: ["鍋鏟", "湯勺", "濾網", "砧板"] },
        { name: "趕快離開的說法", words: ["落跑", "開溜", "閃人", "跑路"] },
        { name: "五金行", words: ["螺絲", "釘子", "鉗子", "扳手"] },
        { name: "廚房常備", words: ["米", "太白粉", "醬油", "蠔油"] }
      ] }
    },

    { // 16
      en: { groups: [
        { name: "Things you throw that come back… ideally", words: ["KITE", "DRONE", "FRISBEE", "BOOMERANG"] },
        { name: "Insects", words: ["MOTH", "BEETLE", "CRICKET", "MANTIS"] },
        { name: "___ market", words: ["FLEA", "STOCK", "BLACK", "NIGHT"] },
        { name: "Found in a cave", words: ["BAT", "ECHO", "STALACTITE", "TORCH"] }
      ] },
      "zh-hk": { groups: [
        { name: "識飛嘅玩具", words: ["紙鳶", "航拍機", "飛碟", "回力鏢"] },
        { name: "昆蟲", words: ["飛蛾", "甲蟲", "草蜢仔", "螳螂"] },
        { name: "「墟」同市集", words: ["天光墟", "女人街", "跳蚤市場", "年宵"] },
        { name: "山窿入面有", words: ["蝙蝠", "回音", "鐘乳石", "電筒"] }
      ] },
      "zh-cn": { groups: [
        { name: "会飞的玩具", words: ["风筝", "无人机", "飞盘", "回旋镖"] },
        { name: "昆虫", words: ["飞蛾", "甲虫", "蟋蟀", "螳螂"] },
        { name: "各种「市」", words: ["夜市", "早市", "跳蚤市场", "黑市"] },
        { name: "山洞里有", words: ["蝙蝠", "回声", "钟乳石", "手电筒"] }
      ] },
      "zh-tw": { groups: [
        { name: "會飛的玩具", words: ["風箏", "空拍機", "飛盤", "回力鏢"] },
        { name: "昆蟲", words: ["飛蛾", "甲蟲", "蟋蟀", "螳螂"] },
        { name: "各種市集", words: ["觀光夜市", "早市", "跳蚤市場", "黑市"] },
        { name: "山洞裡有", words: ["蝙蝠", "回音", "鐘乳石", "手電筒"] }
      ] }
    },

    { // 17
      en: { groups: [
        { name: "Pizza toppings", words: ["HAM", "OLIVE", "MUSHROOM", "PINEAPPLE"] },
        { name: "Shades of green", words: ["SAGE", "MINT", "EMERALD", "LIME"] },
        { name: "Herbs", words: ["BASIL", "THYME", "ROSEMARY", "DILL"] },
        { name: "Flower first names", words: ["DAISY", "IRIS", "HAZEL", "VIOLET"] }
      ] },
      "zh-hk": { groups: [
        { name: "薄餅配料", words: ["火腿", "菠蘿", "蘑菇", "芝士"] },
        { name: "綠色系", words: ["薄荷綠", "祖母綠", "青檸色", "軍綠"] },
        { name: "香料", words: ["羅勒", "迷迭香", "百里香", "刁草"] },
        { name: "似花名嘅名", words: ["小菊", "紫羅蘭", "茉莉", "杜鵑"] }
      ] },
      "zh-cn": { groups: [
        { name: "披萨配料", words: ["火腿", "菠萝", "蘑菇", "芝士"] },
        { name: "绿色系", words: ["薄荷绿", "祖母绿", "青柠色", "军绿"] },
        { name: "香料", words: ["罗勒", "迷迭香", "百里香", "莳萝"] },
        { name: "像花名的名字", words: ["小菊", "紫罗兰", "茉莉", "杜鹃"] }
      ] },
      "zh-tw": { groups: [
        { name: "披薩配料", words: ["火腿", "鳳梨", "蘑菇", "起司"] },
        { name: "綠色系", words: ["薄荷綠", "祖母綠", "萊姆綠", "軍綠"] },
        { name: "香料", words: ["九層塔", "迷迭香", "百里香", "蒔蘿"] },
        { name: "像花名的名字", words: ["小菊", "紫羅蘭", "茉莉", "杜鵑"] }
      ] }
    },

    { // 18
      en: { groups: [
        { name: "Beach bag", words: ["TOWEL", "UMBRELLA", "SUNSCREEN", "COOLER"] },
        { name: "Browser parts", words: ["TAB", "BOOKMARK", "HISTORY", "COOKIE"] },
        { name: "Sweet treats", words: ["BROWNIE", "FUDGE", "TART", "ECLAIR"] },
        { name: "School subjects", words: ["MATH", "PHYSICS", "ART", "DRAMA"] }
      ] },
      "zh-hk": { groups: [
        { name: "去沙灘帶", words: ["毛巾", "太陽傘", "防曬", "冰箱袋"] },
        { name: "瀏覽器有", words: ["分頁", "書籤", "瀏覽紀錄", "Cookie"] },
        { name: "甜品舖", words: ["布朗尼", "軟糖", "撻", "泡芙"] },
        { name: "上堂科目", words: ["數學", "物理", "美術", "戲劇"] }
      ] },
      "zh-cn": { groups: [
        { name: "去海边带", words: ["毛巾", "遮阳伞", "防晒霜", "保温袋"] },
        { name: "浏览器里有", words: ["标签页", "书签", "浏览记录", "Cookie"] },
        { name: "甜品店", words: ["布朗尼", "软糖", "挞", "泡芙"] },
        { name: "上课科目", words: ["数学", "物理", "美术", "戏剧"] }
      ] },
      "zh-tw": { groups: [
        { name: "去海邊帶", words: ["毛巾", "陽傘", "防曬乳", "保冷袋"] },
        { name: "瀏覽器裡有", words: ["分頁", "書籤", "瀏覽紀錄", "Cookie"] },
        { name: "甜點店", words: ["布朗尼", "軟糖", "塔", "泡芙"] },
        { name: "學校科目", words: ["公民", "數學", "理化", "家政"] }
      ] }
    },

    { // 19
      en: { groups: [
        { name: "Chess pieces", words: ["PAWN", "ROOK", "BISHOP", "KNIGHT"] },
        { name: "Black birds", words: ["CROW", "RAVEN", "MAGPIE", "JAY"] },
        { name: "Clergy", words: ["DEACON", "VICAR", "ABBOT", "CARDINAL"] },
        { name: "Rappers, familiarly", words: ["DRAKE", "KANYE", "NICKI", "CARDI"] }
      ] },
      "zh-hk": { groups: [
        { name: "中國象棋", words: ["車", "馬", "炮", "卒"] },
        { name: "黑色雀鳥", words: ["烏鴉", "渡鴉", "喜鵲", "八哥"] },
        { name: "廟宇人物", words: ["方丈", "住持", "沙彌", "居士"] },
        { name: "香港歌手花名", words: ["歌神", "校長", "阿Lam", "四大天王"] }
      ] },
      "zh-cn": { groups: [
        { name: "中国象棋", words: ["车", "马", "炮", "卒"] },
        { name: "黑色的鸟", words: ["乌鸦", "渡鸦", "喜鹊", "八哥"] },
        { name: "寺庙人物", words: ["方丈", "住持", "沙弥", "居士"] },
        { name: "歌手外号", words: ["周董", "薛之谦", "凤凰传奇", "刀郎"] }
      ] },
      "zh-tw": { groups: [
        { name: "象棋棋子", words: ["車", "馬", "炮", "卒"] },
        { name: "黑色的鳥", words: ["烏鴉", "渡鴉", "喜鵲", "八哥"] },
        { name: "職棒球隊", words: ["中信兄弟", "統一獅", "樂天桃猿", "富邦悍將"] },
        { name: "夜市攤位常見用字", words: ["招牌", "手工", "現做", "古早味"] }
      ] }
    },

    { // 20
      en: { groups: [
        { name: "Coffee orders", words: ["LATTE", "MOCHA", "AMERICANO", "CORTADO"] },
        { name: "Shades of brown", words: ["TAN", "BEIGE", "CHESTNUT", "KHAKI"] },
        { name: "Horse tack & parts", words: ["MANE", "HOOF", "SADDLE", "BRIDLE"] },
        { name: "At a wedding", words: ["VEIL", "BOUQUET", "VOWS", "RING"] }
      ] },
      "zh-hk": { groups: [
        { name: "咖啡舖落單", words: ["鮮奶咖啡", "摩卡", "齋啡", "特濃"] },
        { name: "啡色系", words: ["泥黃", "米色", "栗子色", "卡其"] },
        { name: "馬場相關", words: ["馬鬃", "馬蹄", "馬鞍", "騎師"] },
        { name: "婚禮見到", words: ["頭紗", "花球", "誓詞", "戒指"] }
      ] },
      "zh-cn": { groups: [
        { name: "咖啡店点单", words: ["拿铁", "摩卡", "美式", "浓缩"] },
        { name: "棕色系", words: ["土黄", "米色", "栗色", "卡其"] },
        { name: "赛马场相关", words: ["马鬃", "马蹄", "马鞍", "骑师"] },
        { name: "婚礼上有", words: ["头纱", "手捧花", "誓词", "戒指"] }
      ] },
      "zh-tw": { groups: [
        { name: "咖啡店點單", words: ["拿鐵", "摩卡", "美式", "濃縮"] },
        { name: "咖啡色系", words: ["卡其", "深咖啡", "栗子色", "駝色"] },
        { name: "機車考照相關", words: ["筆試", "路考", "教練場", "打檔車"] },
        { name: "婚禮看得到", words: ["頭紗", "捧花", "誓詞", "戒指"] }
      ] }
    },

    { // 21
      en: { groups: [
        { name: "Animals with shells", words: ["TURTLE", "SNAIL", "COCONUT CRAB", "ARMADILLO"] },
        { name: "Mexican menu", words: ["BURRITO", "QUESADILLA", "NACHOS", "TAMALE"] },
        { name: "Renaissance artists", words: ["RAPHAEL", "DONATELLO", "MICHELANGELO", "LEONARDO"] },
        { name: "___ butter", words: ["PEANUT", "COCOA", "SHEA", "APPLE"] }
      ] },
      "zh-hk": { groups: [
        { name: "有殼嘅動物", words: ["烏龜", "蝸牛", "寄居蟹", "犰狳"] },
        { name: "墨西哥菜", words: ["捲餅", "夾餅", "粟米片", "塔可"] },
        { name: "文藝復興大師（兼忍者龜）", words: ["拉斐爾", "多納太羅", "米高安哲羅", "達文西"] },
        { name: "「醬」料", words: ["花生醬", "朱古力醬", "沙茶醬", "XO醬"] }
      ] },
      "zh-cn": { groups: [
        { name: "有壳的动物", words: ["乌龟", "蜗牛", "寄居蟹", "犰狳"] },
        { name: "墨西哥菜", words: ["卷饼", "夹饼", "玉米片", "塔可"] },
        { name: "文艺复兴大师（兼忍者神龟）", words: ["拉斐尔", "多纳太罗", "米开朗基罗", "达芬奇"] },
        { name: "各种「酱」", words: ["花生酱", "巧克力酱", "沙茶酱", "老干妈"] }
      ] },
      "zh-tw": { groups: [
        { name: "有殼的動物", words: ["烏龜", "蝸牛", "寄居蟹", "犰狳"] },
        { name: "墨西哥菜", words: ["捲餅", "夾餅", "玉米片", "塔可"] },
        { name: "文藝復興大師（兼忍者龜）", words: ["拉斐爾", "多納太羅", "米開朗基羅", "達文西"] },
        { name: "醬料", words: ["花生醬", "巧克力醬", "沙茶醬", "甜辣醬"] }
      ] }
    },

    { // 22
      en: { groups: [
        { name: "Dog breeds, shortened", words: ["BOXER", "HUSKY", "LAB", "CORGI"] },
        { name: "Chemistry class", words: ["BEAKER", "FLASK", "PIPETTE", "BUNSEN"] },
        { name: "Muppets", words: ["KERMIT", "PIGGY", "GONZO", "FOZZIE"] },
        { name: "Slang for home", words: ["PAD", "CRIB", "DIGS", "DEN"] }
      ] },
      "zh-hk": { groups: [
        { name: "狗品種", words: ["拳師狗", "哈士奇", "拉布拉多", "哥基"] },
        { name: "化學堂", words: ["燒杯", "試管", "滴管", "本生燈"] },
        { name: "芝麻街角色", words: ["Elmo", "曲奇怪獸", "大鳥", "Bert"] },
        { name: "屋企嘅講法", words: ["竇", "老巢", "安樂窩", "蝸居"] }
      ] },
      "zh-cn": { groups: [
        { name: "狗的品种", words: ["拳师犬", "哈士奇", "拉布拉多", "柯基"] },
        { name: "化学课", words: ["烧杯", "试管", "滴管", "本生灯"] },
        { name: "芝麻街角色", words: ["艾摩", "饼干怪兽", "大鸟", "伯特"] },
        { name: "家的说法", words: ["窝", "老巢", "安乐窝", "蜗居"] }
      ] },
      "zh-tw": { groups: [
        { name: "狗品種", words: ["拳師犬", "哈士奇", "拉不拉多", "柯基"] },
        { name: "化學課", words: ["燒杯", "試管", "滴管", "本生燈"] },
        { name: "芝麻街角色", words: ["艾蒙", "餅乾怪獸", "大鳥", "伯特"] },
        { name: "家的講法", words: ["厝", "窩", "老家", "安樂窩"] }
      ] }
    },

    { // 23
      en: { groups: [
        { name: "___ moon", words: ["HARVEST", "BLOOD", "NEW", "BLUE"] },
        { name: "Cheeses", words: ["BRIE", "GOUDA", "FETA", "SWISS"] },
        { name: "___ roll", words: ["DRUM", "BARREL", "EGG", "HONOR"] },
        { name: "___ belt", words: ["BLACK", "SEAT", "TOOL", "CONVEYOR"] }
      ] },
      "zh-hk": { groups: [
        { name: "「月」字組詞", words: ["蜜", "歲", "滿", "閏"] },
        { name: "芝士", words: ["巴馬臣", "車打", "藍芝士", "水牛芝士"] },
        { name: "「卷」狀食物", words: ["蛋卷", "春卷", "瑞士卷", "腸粉"] },
        { name: "「帶」啲乜", words: ["安全帶", "皮帶", "輸送帶", "黑帶"] }
      ] },
      "zh-cn": { groups: [
        { name: "「月」字组词", words: ["蜜", "岁", "满", "闰"] },
        { name: "芝士", words: ["帕玛森", "切达", "蓝纹", "马苏里拉"] },
        { name: "「卷」状食物", words: ["蛋卷", "春卷", "瑞士卷", "肠粉"] },
        { name: "各种「带」", words: ["安全带", "皮带", "传送带", "黑带"] }
      ] },
      "zh-tw": { groups: [
        { name: "「月」字組詞", words: ["蜜", "歲", "滿", "閏"] },
        { name: "起司", words: ["帕瑪森", "切達", "藍紋", "莫札瑞拉"] },
        { name: "「捲」狀食物", words: ["蛋捲", "春捲", "瑞士捲", "潤餅"] },
        { name: "「帶」字組詞", words: ["安全帶", "皮帶", "輸送帶", "黑帶"] }
      ] }
    },

    { // 24
      en: { groups: [
        { name: "Sushi menu", words: ["NIGIRI", "MAKI", "TEMAKI", "SASHIMI"] },
        { name: "Japanese words English borrowed", words: ["KARAOKE", "TSUNAMI", "EMOJI", "FUTON"] },
        { name: "Japanese martial arts", words: ["JUDO", "SUMO", "KARATE", "KENDO"] },
        { name: "Rice dishes worldwide", words: ["RISOTTO", "PAELLA", "CONGEE", "BIRYANI"] }
      ] },
      "zh-hk": { groups: [
        { name: "壽司店嘢食", words: ["握壽司", "卷物", "手卷", "刺身"] },
        { name: "日文外來語", words: ["卡拉OK", "海嘯", "榻榻米", "便當"] },
        { name: "日本武術", words: ["柔道", "相撲", "空手道", "劍道"] },
        { name: "米飯料理", words: ["意大利飯", "西班牙炒飯", "粥", "印度香飯"] }
      ] },
      "zh-cn": { groups: [
        { name: "寿司店菜单", words: ["握寿司", "卷物", "手卷", "刺身"] },
        { name: "日语外来词", words: ["卡拉OK", "海啸", "榻榻米", "便当"] },
        { name: "日本武术", words: ["柔道", "相扑", "空手道", "剑道"] },
        { name: "米饭料理", words: ["意大利烩饭", "西班牙海鲜饭", "粥", "印度香饭"] }
      ] },
      "zh-tw": { groups: [
        { name: "壽司店菜單", words: ["握壽司", "捲物", "手捲", "生魚片"] },
        { name: "日文外來語", words: ["卡拉OK", "海嘯", "榻榻米", "便當"] },
        { name: "日本武術", words: ["柔道", "相撲", "空手道", "劍道"] },
        { name: "米飯料理", words: ["義大利燉飯", "西班牙海鮮飯", "粥", "印度香飯"] }
      ] }
    },

    { // 25
      en: { groups: [
        { name: "Board games", words: ["CHESS", "MONOPOLY", "SCRABBLE", "CLUE"] },
        { name: "Detective's checklist", words: ["SUSPECT", "MOTIVE", "ALIBI", "WITNESS"] },
        { name: "In the courtroom", words: ["JUDGE", "JURY", "VERDICT", "OBJECTION"] },
        { name: "Cluedo weapons", words: ["ROPE", "WRENCH", "CANDLESTICK", "DAGGER"] }
      ] },
      "zh-hk": { groups: [
        { name: "枱面遊戲", words: ["飛行棋", "大富翁", "康樂棋", "波子棋"] },
        { name: "查案要素", words: ["疑犯", "動機", "不在場證明", "目擊者"] },
        { name: "法庭入面", words: ["法官", "陪審團", "裁決", "反對"] },
        { name: "武俠奇案兵器", words: ["繩", "燭台", "匕首", "摺凳"] }
      ] },
      "zh-cn": { groups: [
        { name: "桌面游戏", words: ["飞行棋", "大富翁", "五子棋", "跳棋"] },
        { name: "破案要素", words: ["嫌疑人", "动机", "不在场证明", "目击者"] },
        { name: "法庭里面", words: ["法官", "陪审团", "裁决", "反对"] },
        { name: "剧本杀道具", words: ["绳子", "烛台", "匕首", "扳手"] }
      ] },
      "zh-tw": { groups: [
        { name: "桌遊", words: ["西洋棋", "大富翁", "拼字遊戲", "妙探尋兇"] },
        { name: "偵探要素", words: ["嫌疑犯", "動機", "不在場證明", "目擊者"] },
        { name: "法庭裡", words: ["法官", "陪審團", "判決", "抗議"] },
        { name: "妙探尋兇道具", words: ["繩子", "燭台", "匕首", "扳手"] }
      ] }
    },

    { // 26
      en: { groups: [
        { name: "Menswear", words: ["VEST", "BELT", "CUFF", "COLLAR"] },
        { name: "Farm buildings", words: ["BARN", "SILO", "COOP", "STABLE"] },
        { name: "Boxing moves", words: ["JAB", "HOOK", "CROSS", "DUCK"] },
        { name: "Words for a tied score", words: ["TIE", "MATCH", "DRAW", "SQUARE"] }
      ] },
      "zh-hk": { groups: [
        { name: "街市買餸", words: ["排骨", "生菜", "豆腐", "蔥"] },
        { name: "港鐵報站相關", words: ["月台", "轉車", "閘機", "落車"] },
        { name: "「開」字組詞", words: ["開心", "開工", "開波", "開飯"] },
        { name: "廣東話「執」字多義", words: ["執嘢", "執輸", "執生", "執笠"] }
      ] },
      "zh-cn": { groups: [
        { name: "菜市场买菜", words: ["排骨", "生菜", "豆腐", "葱"] },
        { name: "轨道交通用语", words: ["站台", "换乘", "闸机", "检票"] },
        { name: "「开」字组词", words: ["开心", "开工", "开会", "开饭"] },
        { name: "网络热词", words: ["摆烂", "内卷", "躺平", "破防"] }
      ] },
      "zh-tw": { groups: [
        { name: "男裝", words: ["背心", "皮帶", "袖口", "領子"] },
        { name: "農場建築", words: ["穀倉", "筒倉", "雞舍", "馬廄"] },
        { name: "拳擊動作", words: ["刺拳", "勾拳", "直拳", "閃躲"] },
        { name: "比賽不分高下的講法", words: ["平手", "打平", "不分勝負", "五五波"] }
      ] }
    },

    { // 27
      en: { groups: [
        { name: "Mountain features", words: ["RIDGE", "SUMMIT", "SLOPE", "CLIFF"] },
        { name: "Number types", words: ["ODD", "EVEN", "WHOLE", "NEGATIVE"] },
        { name: "3D shapes", words: ["CUBE", "SPHERE", "CONE", "PYRAMID"] },
        { name: "Slang for excellent", words: ["SICK", "SOLID", "PRIME", "PEAK"] }
      ] },
      "zh-hk": { groups: [
        { name: "茶記飲品", words: ["鴛鴦", "檸樂", "阿華田", "好立克"] },
        { name: "「面」字多義", words: ["面善", "面懵", "面斥", "面皮"] },
        { name: "屋企枱面遊戲", words: ["啤牌", "波子棋", "飛行棋", "麻雀"] },
        { name: "廣東話「食」字慣用語", words: ["食夾棍", "食死貓", "食白果", "食穀種"] }
      ] },
      "zh-cn": { groups: [
        { name: "奶茶店饮品", words: ["珍珠奶茶", "柠檬茶", "芋圆", "布丁"] },
        { name: "「脸」字组词", words: ["脸熟", "丢脸", "变脸", "脸皮"] },
        { name: "家庭桌游", words: ["扑克", "弹珠棋", "飞行棋", "麻将"] },
        { name: "「吃」字俗语", words: ["吃闭门羹", "吃软饭", "吃瓜", "吃老本"] }
      ] },
      "zh-tw": { groups: [
        { name: "手搖飲", words: ["珍珠奶茶", "四季春", "波霸奶茶", "冬瓜茶"] },
        { name: "「臉」字組詞", words: ["書", "皮", "盲", "紅"] },
        { name: "家庭桌遊", words: ["撲克牌", "彈珠台", "飛行棋", "麻將"] },
        { name: "「吃」字俗語", words: ["吃土", "吃醋", "吃驚", "吃虧"] }
      ] }
    },

    { // 28
      en: { groups: [
        { name: "Garden flowers", words: ["PETUNIA", "MARIGOLD", "ROSE", "LILY"] },
        { name: "Skin irritations", words: ["RASH", "BLISTER", "HIVES", "WELT"] },
        { name: "Times of day", words: ["DAWN", "DUSK", "NOON", "MIDNIGHT"] },
        { name: "SUN + ___", words: ["FLOWER", "SET", "BURN", "RISE"] }
      ] },
      "zh-hk": { groups: [
        { name: "生日派對嘢", words: ["蛋糕", "汽球", "蠟燭", "禮物"] },
        { name: "屋邨設施", words: ["遊樂場", "停車場", "街市", "巴士總站"] },
        { name: "「豬」字俗語", words: ["豬扒", "豬朋狗友", "豬籠入水", "一表豬才"] },
        { name: "天氣警告用語", words: ["黑雨", "風球", "酷熱", "霜凍"] }
      ] },
      "zh-cn": { groups: [
        { name: "生日派对物品", words: ["蛋糕", "气球", "蜡烛", "礼物"] },
        { name: "小区设施", words: ["游乐场", "停车场", "菜市场", "公交站"] },
        { name: "「猪」字俗语", words: ["猪队友", "猪脑子", "懒猪", "馋猪"] },
        { name: "天气预警用语", words: ["暴雨预警", "台风预警", "高温预警", "寒潮预警"] }
      ] },
      "zh-tw": { groups: [
        { name: "生日派對用品", words: ["蛋糕", "氣球", "蠟燭", "禮物"] },
        { name: "社區設施", words: ["遊樂場", "停車場", "傳統市場", "公車站"] },
        { name: "「豬」字俗語", words: ["豬隊友", "豬頭", "懶豬", "肥豬"] },
        { name: "天氣警報用語", words: ["豪雨特報", "陸上颱風警報", "高溫警示", "低溫特報"] }
      ] }
    },

    { // 29
      en: { groups: [
        { name: "Bowling terms", words: ["GUTTER", "SPARE", "PIN", "LANE"] },
        { name: "Cricket terms", words: ["WICKET", "OVER", "INNINGS", "CREASE"] },
        { name: "Laundry room items", words: ["HAMPER", "DETERGENT", "DRYER", "LINT"] },
        { name: "Words with a sporty double meaning", words: ["PITCH", "STRIKE", "BAT", "BOWL"] }
      ] },
      "zh-hk": { groups: [
        { name: "便利店嘢食", words: ["車仔麵", "魚蛋", "蛋治", "熱狗"] },
        { name: "「靚」字組詞", words: ["靚仔", "靚女", "靚聲", "靚湯"] },
        { name: "香港節日", words: ["盂蘭節", "重陽節", "天后誕", "太平清醮"] },
        { name: "賽馬用語", words: ["頭馬", "熱門", "冷馬", "造馬"] }
      ] },
      "zh-cn": { groups: [
        { name: "便利店零食", words: ["关东煮", "鱼丸", "三明治", "热狗"] },
        { name: "「牛」字组词", words: ["牛逼", "牛肉", "蜗牛", "牛市"] },
        { name: "中国传统节日", words: ["中元节", "重阳节", "元宵节", "端午节"] },
        { name: "直播带货黑话", words: ["秒杀", "种草", "拔草", "打赏"] }
      ] },
      "zh-tw": { groups: [
        { name: "保齡球術語", words: ["溝球", "補中", "球瓶", "球道"] },
        { name: "撞球術語", words: ["母球", "進袋", "塞球", "開球"] },
        { name: "洗衣間物品", words: ["洗衣籃", "洗衣精", "烘衣機", "棉絮"] },
        { name: "一字多義「殺」", words: ["殺球", "殺價", "秒殺", "殺很大"] }
      ] }
    },

    { // 30
      en: { groups: [
        { name: "Tropical fruits", words: ["MANGO", "KIWI", "PAPAYA", "GUAVA"] },
        { name: "Coral reef life", words: ["ANEMONE", "KELP", "URCHIN", "PLANKTON"] },
        { name: "Building materials", words: ["MARBLE", "GRANITE", "OAK", "BRASS"] },
        { name: "Colors with a double life", words: ["RUBY", "OLIVE", "CORAL", "IVORY"] }
      ] },
      "zh-hk": { groups: [
        { name: "涼茶舖", words: ["廿四味", "感冒茶", "竹蔗水", "酸梅湯"] },
        { name: "香港舊式行業", words: ["補鞋匠", "剃頭佬", "打鐵佬", "收買佬"] },
        { name: "「頭」字組詞", words: ["頭家", "頭湯", "頭條", "頭痛"] },
        { name: "一字多義「靈」", words: ["靈堂", "靈感", "靈巧", "靈異"] }
      ] },
      "zh-cn": { groups: [
        { name: "养生茶饮", words: ["王老吉", "菊花茶", "酸梅汤", "罗汉果茶"] },
        { name: "传统手艺人", words: ["修鞋匠", "剃头匠", "铁匠", "收废品的"] },
        { name: "「头」字组词", words: ["头条", "头疼", "头绪", "头脑"] },
        { name: "一字多义「灵」", words: ["灵堂", "灵感", "灵巧", "灵异"] }
      ] },
      "zh-tw": { groups: [
        { name: "古早味退火飲品店", words: ["青草茶", "冬瓜茶", "酸梅湯", "仙草茶"] },
        { name: "台灣傳統行業", words: ["補鞋匠", "剃頭師傅", "打鐵師傅", "收酒矸的"] },
        { name: "「頭」字組詞", words: ["頭路", "頭殼", "苦頭", "甜頭"] },
        { name: "一字多義「牽」", words: ["牽手", "牽掛", "牽拖", "牽腸掛肚"] }
      ] }
    },

    { // 31
      en: { groups: [
        { name: "Ways to say fake", words: ["BOGUS", "PHONY", "SHAM", "COUNTERFEIT"] },
        { name: "Climbing knots", words: ["BOWLINE", "CLOVE", "GRANNY", "SLIP"] },
        { name: "Comic book sound effects", words: ["POW", "BAM", "ZAP", "WHACK"] },
        { name: "Words that mean to hit hard", words: ["SOCK", "CLOCK", "DECK", "CREAM"] }
      ] },
      "zh-hk": { groups: [
        { name: "燒臘店", words: ["叉燒", "燒鵝", "油雞", "化皮乳豬"] },
        { name: "茶記「餐」", words: ["常餐", "快餐", "午餐", "特餐"] },
        { name: "「大」字組詞", words: ["大牌檔", "大話精", "大近視", "大癲大肺"] },
        { name: "一字多義：貼士同冷熱門", words: ["貼士", "冷門", "熱門", "包尾"] }
      ] },
      "zh-cn": { groups: [
        { name: "烧腊卤味", words: ["叉烧", "烧鹅", "卤鸡", "烤乳猪"] },
        { name: "快餐种类", words: ["套餐", "快餐", "简餐", "工作餐"] },
        { name: "「大」字组词", words: ["大排档", "大话精", "大近视", "大大咧咧"] },
        { name: "一字多义：贴士和冷热门", words: ["贴士", "冷门", "热门", "垫底"] }
      ] },
      "zh-tw": { groups: [
        { name: "黑白切", words: ["大腸", "豬耳朵", "豆干", "黑輪"] },
        { name: "便當菜色", words: ["排骨便當", "雞腿便當", "焢肉便當", "素食便當"] },
        { name: "「大」字組詞", words: ["大心臟", "大近視", "大剌剌", "大嗓門"] },
        { name: "一字多義「熱」", words: ["熱門", "熱炒店", "熱身", "手感火熱"] }
      ] }
    },

    { // 32
      en: { groups: [
        { name: "Types of clouds", words: ["CUMULUS", "CIRRUS", "STRATUS", "NIMBUS"] },
        { name: "Coffee-shop sizes", words: ["TALL", "GRANDE", "VENTI", "SHORT"] },
        { name: "Basketball terms", words: ["DUNK", "REBOUND", "ALLEYOOP", "BUZZER"] },
        { name: "Basketball violations, in everyday life", words: ["TRAVEL", "FOUL", "CARRY", "PALM"] }
      ] },
      "zh-hk": { groups: [
        { name: "糖水舖甜品", words: ["芝麻糊", "楊枝甘露", "龜苓膏", "番薯糖水"] },
        { name: "考試相關", words: ["補習", "貼題", "天書", "操卷"] },
        { name: "屋邨小食", words: ["咖喱魚蛋", "生炒糯米飯", "煎釀三寶", "缽仔糕"] },
        { name: "「求其」同義詞", words: ["求其", "求祈", "馬虎", "隨便"] }
      ] },
      "zh-cn": { groups: [
        { name: "甜品店招牌", words: ["芝麻糊", "杨枝甘露", "龟苓膏", "红薯糖水"] },
        { name: "考试相关", words: ["补习", "押题", "教辅", "刷题"] },
        { name: "街头小吃", words: ["煎饼果子", "烤冷面", "麻辣烫", "炸串"] },
        { name: "「随便」近义词", words: ["随便", "随意", "马虎", "将就"] }
      ] },
      "zh-tw": { groups: [
        { name: "雲的種類", words: ["積雲", "卷雲", "層雲", "雨層雲"] },
        { name: "戶政事務所辦的事", words: ["遷戶籍", "換身分證", "登記結婚", "報戶口"] },
        { name: "籃球術語", words: ["灌籃", "籃板", "空中接力", "蜂鳴器"] },
        { name: "籃球違例動作，日常講法", words: ["走步", "犯規", "帶球走", "打手"] }
      ] }
    },

    { // 33
      en: { groups: [
        { name: "Ice cream toppings", words: ["SPRINKLES", "FUDGE", "CHERRY", "CARAMEL"] },
        { name: "Verbs meaning to defeat", words: ["CRUSH", "TROUNCE", "THRASH", "DEMOLISH"] },
        { name: "Camping gear", words: ["TENT", "COMPASS", "LANTERN", "CANTEEN"] },
        { name: "Sound like numbers", words: ["WON", "TOO", "FOR", "ATE"] }
      ] },
      "zh-hk": { groups: [
        { name: "街頭小食", words: ["雞蛋仔", "碗仔翅", "砵仔糕", "蔥油餅"] },
        { name: "「勁」字組詞", words: ["勁揪", "勁歌", "勁敵", "勁爆"] },
        { name: "娛樂圈用語", words: ["藝人", "收視率", "頒獎禮", "綠葉"] },
        { name: "一字多義「上」", words: ["上心", "上位", "上鏡", "上莊"] }
      ] },
      "zh-cn": { groups: [
        { name: "街头小吃", words: ["煎饺", "烤红薯", "糖葫芦", "葱油饼"] },
        { name: "「劲」字组词", words: ["劲爆", "劲敌", "使劲", "起劲"] },
        { name: "娱乐圈用语", words: ["艺人", "收视率", "颁奖礼", "绿叶"] },
        { name: "一字多义「上」", words: ["上心", "上位", "上镜", "上头"] }
      ] },
      "zh-tw": { groups: [
        { name: "剉冰配料", words: ["粉圓", "仙草", "芋圓", "煉乳"] },
        { name: "「揪」字慣用語", words: ["揪團", "揪甘心", "揪心", "揪出來"] },
        { name: "演藝圈用語", words: ["藝人", "收視率", "頒獎典禮", "綠葉"] },
        { name: "一字多義「上」", words: ["上心", "上位", "上鏡", "上工"] }
      ] }
    },

    { // 34
      en: { groups: [
        { name: "Garden tools", words: ["TROWEL", "RAKE", "HOE", "SHEARS"] },
        { name: "S'mores ingredients", words: ["GRAHAM", "MARSHMALLOW", "CHOCOLATE", "CRACKER"] },
        { name: "Family tree terms", words: ["ANCESTOR", "SIBLING", "DESCENDANT", "RELATIVE"] },
        { name: "___house", words: ["GREEN", "DOG", "TREE", "FIRE"] }
      ] },
      "zh-hk": { groups: [
        { name: "家長群組必備", words: ["WhatsApp", "補習", "面試", "交功課"] },
        { name: "「爆」字組詞", words: ["爆缸", "爆肚", "爆冷", "爆棚"] },
        { name: "茶記侍應叫法", words: ["走青", "走冰", "走甜", "少甜"] },
        { name: "一字多義「花」", words: ["花心", "花名", "花生友", "花王"] }
      ] },
      "zh-cn": { groups: [
        { name: "家长群必备", words: ["微信群", "补习班", "面试", "打卡"] },
        { name: "「爆」字组词", words: ["爆红", "爆单", "爆冷", "爆满"] },
        { name: "奶茶店点单用语", words: ["去冰", "半糖", "加料", "正常糖"] },
        { name: "一字多义「花」", words: ["花心", "花名", "花甲", "花期"] }
      ] },
      "zh-tw": { groups: [
        { name: "園藝工具", words: ["小鏟子", "耙子", "鋤頭", "剪刀"] },
        { name: "家長群組必備", words: ["LINE群組", "補習班", "面試", "交作業"] },
        { name: "「爆」字組詞", words: ["爆缸", "爆肝", "爆冷", "爆棚"] },
        { name: "超商必買", words: ["大冰奶", "茶葉蛋", "御飯糰", "集點貼紙"] }
      ] }
    },

    { // 35
      en: { groups: [
        { name: "Buildings of worship", words: ["CHURCH", "MOSQUE", "SYNAGOGUE", "CHAPEL"] },
        { name: "Types of seafood", words: ["SALMON", "TROUT", "COD", "HALIBUT"] },
        { name: "Architecture features", words: ["DOME", "PILLAR", "SPIRE", "BUTTRESS"] },
        { name: "Body parts hiding in plain sight", words: ["TEMPLE", "SOLE", "ARCH", "BRIDGE"] }
      ] },
      "zh-hk": { groups: [
        { name: "快餐店嘢食", words: ["碳燒堡", "薯條", "新地", "大杯可樂"] },
        { name: "「筍」字組詞", words: ["筍嘢", "筍工", "筍盤", "筍價"] },
        { name: "醫院部門", words: ["急症室", "骨科", "眼科", "牙科"] },
        { name: "一字多義「水」", words: ["水吧", "水皮", "水客", "水魚"] }
      ] },
      "zh-cn": { groups: [
        { name: "快餐店食物", words: ["汉堡", "薯条", "圣代", "大杯可乐"] },
        { name: "「靠谱」类近义词", words: ["靠谱", "划算", "实惠", "地道"] },
        { name: "医院科室", words: ["急诊室", "骨科", "眼科", "牙科"] },
        { name: "一字多义「水」", words: ["水军", "水货", "水分", "水灵"] }
      ] },
      "zh-tw": { groups: [
        { name: "台式速食店餐點", words: ["薯條", "蛋捲冰淇淋", "大杯可樂", "雞塊"] },
        { name: "CP值很高的近義詞", words: ["俗擱大碗", "划算", "破盤價", "銅板價"] },
        { name: "醫院部門", words: ["急診室", "骨科", "眼科", "牙科"] },
        { name: "一字多義「水」", words: ["水噹噹", "水貨", "水分", "水電工"] }
      ] }
    },

    { // 36
      en: { groups: [
        { name: "Winter sports", words: ["SKIING", "LUGE", "BOBSLED", "CURLING"] },
        { name: "Team sports", words: ["SOCCER", "RUGBY", "HOCKEY", "LACROSSE"] },
        { name: "Sense organs", words: ["EAR", "NOSE", "TONGUE", "SKIN"] },
        { name: "___ball", words: ["EYE", "SNOW", "BASE", "FOOT"] }
      ] },
      "zh-hk": { groups: [
        { name: "打邊爐配料", words: ["墨魚滑", "枝竹", "豆腐卜", "娃娃菜"] },
        { name: "香港天氣現象", words: ["回南天", "打風", "落雹", "打霜"] },
        { name: "中學生術語", words: ["補習天王", "貼堂", "留班", "記大過"] },
        { name: "一字多義「精」", words: ["精人", "味精", "妖精", "精讀"] }
      ] },
      "zh-cn": { groups: [
        { name: "火锅配菜", words: ["墨鱼滑", "腐竹", "豆腐泡", "娃娃菜"] },
        { name: "天气节气现象", words: ["回南天", "沙尘暴", "冰雹", "倒春寒"] },
        { name: "中学生黑话", words: ["学霸", "划水", "摸鱼", "内卷"] },
        { name: "一字多义「精」", words: ["精明", "味精", "妖精", "精读"] }
      ] },
      "zh-tw": { groups: [
        { name: "火鍋配菜", words: ["花枝丸", "豆皮", "豆腐泡", "娃娃菜"] },
        { name: "台灣天氣現象", words: ["梅雨", "焚風", "冰雹", "寒流"] },
        { name: "高中生用語", words: ["學霸", "打混", "蹺課", "挑燈夜戰"] },
        { name: "一字多義「拚」", words: ["打拚", "拚命", "拚場", "拚勁"] }
      ] }
    },

    { // 37
      en: { groups: [
        { name: "Jewelry", words: ["NECKLACE", "BRACELET", "ANKLET", "RING"] },
        { name: "Journalism terms", words: ["BYLINE", "EDITORIAL", "DEADLINE", "SCOOP"] },
        { name: "Manicure items", words: ["POLISH", "CUTICLE", "BUFFER", "FILE"] },
        { name: "Hiding a body part", words: ["EARRING", "ARMCHAIR", "HEADLINE", "TOENAIL"] }
      ] },
      "zh-hk": { groups: [
        { name: "屋企常見昆蟲", words: ["曱甴", "木虱", "蚊", "白蟻"] },
        { name: "職業俗稱", words: ["差人", "師奶", "走鬼", "判頭"] },
        { name: "港產片經典角色綽號", words: ["賭聖", "賭俠", "表哥", "古惑仔"] },
        { name: "香港廟宇", words: ["黃大仙", "車公廟", "文武廟", "天后廟"] }
      ] },
      "zh-cn": { groups: [
        { name: "家里常见虫子", words: ["蟑螂", "臭虫", "蚊子", "白蚁"] },
        { name: "职业俗称", words: ["片警", "大妈", "小贩", "包工头"] },
        { name: "网购物流用语", words: ["快递", "包邮", "尾款", "退货"] },
        { name: "网络谐音梗", words: ["集美", "芭比Q了", "绝绝子", "栓Q"] }
      ] },
      "zh-tw": { groups: [
        { name: "家裡常見昆蟲", words: ["蟑螂", "臭蟲", "蚊子", "白蟻"] },
        { name: "職業俗稱", words: ["條子", "歐巴桑", "小蜜蜂", "工頭"] },
        { name: "超商服務項目", words: ["代收費用", "影印", "取貨", "儲值"] },
        { name: "台灣廟宇", words: ["龍山寺", "行天宮", "北港朝天宮", "大甲鎮瀾宮"] }
      ] }
    },

    { // 38
      en: { groups: [
        { name: "Gift wrapping", words: ["RIBBON", "TAPE", "TAG", "PAPER"] },
        { name: "Card actions", words: ["SHUFFLE", "CUT", "DEAL", "DRAW"] },
        { name: "Boat vocabulary", words: ["OAR", "SAIL", "ANCHOR", "RUDDER"] },
        { name: "Ship parts, in disguise", words: ["BOW", "STERN", "DECK", "HULL"] }
      ] },
      "zh-hk": { groups: [
        { name: "便利店飲品", words: ["維他奶", "益力多", "陰陽茶", "檸檬茶"] },
        { name: "巴士相關", words: ["巴士站", "巴士迷", "尾班車", "特快線"] },
        { name: "中式婚禮習俗", words: ["過大禮", "撒穀", "上頭", "回門"] },
        { name: "一字多義「頂」", words: ["頂心杉", "頂癮", "頂唔順", "頂手"] }
      ] },
      "zh-cn": { groups: [
        { name: "便利店饮品", words: ["农夫山泉", "娃哈哈", "冰红茶", "脉动"] },
        { name: "公交地铁相关", words: ["公交站", "地铁族", "末班车", "快线"] },
        { name: "中式婚礼习俗", words: ["过大礼", "撒谷豆", "上头", "回门"] },
        { name: "一字多义「顶」", words: ["顶配", "顶流", "顶不住", "顶包"] }
      ] },
      "zh-tw": { groups: [
        { name: "超商飲品", words: ["舒跑", "御茶園", "每朝健康", "純喫茶"] },
        { name: "台鐵相關", words: ["自強號", "莒光號", "太魯閣號", "對號座"] },
        { name: "中式婚禮習俗", words: ["過大禮", "撒穀豆", "上頭", "回門"] },
        { name: "一字多義「衝」", words: ["衝一波", "衝浪", "衝堂", "衝業績"] }
      ] }
    },

    { // 39
      en: { groups: [
        { name: "Golf clubs", words: ["DRIVER", "PUTTER", "WEDGE", "IRON"] },
        { name: "Baseball positions", words: ["SHORTSTOP", "PITCHER", "CATCHER", "OUTFIELD"] },
        { name: "Card game words", words: ["JOKER", "ACE", "TRUMP", "DECK"] },
        { name: "Card suits with a double life", words: ["CLUB", "DIAMOND", "SPADE", "HEART"] }
      ] },
      "zh-hk": { groups: [
        { name: "香港行山熱點", words: ["獅子山", "大帽山", "龍脊", "西貢"] },
        { name: "「炒」字組詞", words: ["炒魷魚", "炒樓", "炒更", "炒冷飯"] },
        { name: "香港快餐連鎖店", words: ["大家樂", "大快活", "美心", "太興"] },
        { name: "一字多義「飛」", words: ["飛髮", "戲飛", "飛甩", "飛擒大咬"] }
      ] },
      "zh-cn": { groups: [
        { name: "中国热门徒步地", words: ["崂山", "武功山", "莫干山", "香山"] },
        { name: "「炒」字组词", words: ["炒鱿鱼", "炒房", "炒更", "炒冷饭"] },
        { name: "中国快餐连锁店", words: ["华莱士", "老乡鸡", "真功夫", "德克士"] },
        { name: "一字多义「刷」", words: ["刷题", "刷单", "刷脸", "刷屏"] }
      ] },
      "zh-tw": { groups: [
        { name: "夜市遊戲", words: ["撈金魚", "套圈圈", "打彈珠台", "射氣球"] },
        { name: "棒球守備位置", words: ["游擊手", "投手", "捕手", "外野手"] },
        { name: "撲克牌用語", words: ["鬼牌", "ACE", "王牌", "整副牌"] },
        { name: "花色有雙重身分", words: ["梅花", "方塊", "黑桃", "紅心"] }
      ] }
    },

    { // 40
      en: { groups: [
        { name: "Backyard features", words: ["PATIO", "DECK", "FENCE", "GAZEBO"] },
        { name: "World currencies", words: ["YEN", "EURO", "PESO", "RUPEE"] },
        { name: "Landscaping materials", words: ["GRAVEL", "MULCH", "PAVER", "SLATE"] },
        { name: "Units of measurement hiding in plain sight", words: ["FOOT", "YARD", "STONE", "POUND"] }
      ] },
      "zh-hk": { groups: [
        { name: "DSE核心科目", words: ["公民科", "中文", "英文", "數學"] },
        { name: "香港付款方式", words: ["八達通", "支付寶", "信用卡", "現金"] },
        { name: "香港電影金像獎獎項", words: ["最佳男主角", "最佳女主角", "最佳導演", "最佳電影"] },
        { name: "麻雀牌張種類", words: ["筒", "索", "萬", "字牌"] }
      ] },
      "zh-cn": { groups: [
        { name: "高考核心科目", words: ["语文", "数学", "英语", "综合"] },
        { name: "移动支付方式", words: ["微信支付", "支付宝", "银联", "现金"] },
        { name: "中国电影金鸡奖奖项", words: ["最佳男主角", "最佳女主角", "最佳导演", "最佳影片"] },
        { name: "麻将牌张种类", words: ["筒", "索", "万", "字牌"] }
      ] },
      "zh-tw": { groups: [
        { name: "學測核心科目", words: ["國文", "數學", "英文", "自然"] },
        { name: "行動支付方式", words: ["悠遊卡", "LINE Pay", "街口支付", "現金"] },
        { name: "金馬獎獎項", words: ["最佳男主角", "最佳女主角", "最佳導演", "最佳劇情片"] },
        { name: "麻將牌張種類", words: ["筒", "索", "萬", "字牌"] }
      ] }
    }

  ];
})();
