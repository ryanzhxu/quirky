/* Quirky dataset — Rewind (guess the year).
   45 years, three famous events each. Events are deliberately unambiguous and
   verifiable; each trio mixes domains (politics/science/pop culture) so no
   single interest group gets a free win. Event text is locale-keyed and
   TRANSCREATED (natural HK 口語 / mainland casual), not literal. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.rewind = [
    { y: 1903, e: [
      { en: "The Wright brothers fly the first powered airplane", "zh-hk": "萊特兄弟完成人類第一次動力飛行", "zh-cn": "莱特兄弟完成人类第一次动力飞行", "zh-tw": "萊特兄弟完成人類史上第一次動力飛行" },
      { en: "The first Tour de France is held", "zh-hk": "第一屆環法單車賽開鑼", "zh-cn": "第一届环法自行车赛开赛", "zh-tw": "第一屆環法自行車賽開賽" },
      { en: "Marie Curie wins her first Nobel Prize", "zh-hk": "居里夫人攞到佢第一個諾貝爾獎", "zh-cn": "居里夫人拿到她的第一个诺贝尔奖", "zh-tw": "居禮夫人獲得她的第一座諾貝爾獎" }
    ] },
    { y: 1912, e: [
      { en: "The Titanic sinks on its maiden voyage", "zh-hk": "鐵達尼號處女航撞冰山沉船", "zh-cn": "泰坦尼克号处女航撞冰山沉没", "zh-tw": "鐵達尼號處女航撞上冰山沉沒" },
      { en: "The Republic of China is proclaimed", "zh-hk": "中華民國宣告成立", "zh-cn": "中华民国宣告成立", "zh-tw": "中華民國宣告成立" },
      { en: "Stockholm hosts the Summer Olympics", "zh-hk": "斯德哥爾摩舉行夏季奧運", "zh-cn": "斯德哥尔摩举办夏季奥运会", "zh-tw": "斯德哥爾摩舉辦夏季奧運" }
    ] },
    { y: 1914, e: [
      { en: "World War I begins", "zh-hk": "第一次世界大戰爆發", "zh-cn": "第一次世界大战爆发", "zh-tw": "第一次世界大戰爆發" },
      { en: "The Panama Canal opens", "zh-hk": "巴拿馬運河通航", "zh-cn": "巴拿马运河通航", "zh-tw": "巴拿馬運河通航" },
      { en: "Charlie Chaplin's Tramp character debuts", "zh-hk": "差利卓別靈嘅流浪漢造型首次登場", "zh-cn": "卓别林的流浪汉形象首次登场", "zh-tw": "卓別林的流浪漢造型首次登場" }
    ] },
    { y: 1929, e: [
      { en: "The Wall Street Crash triggers the Great Depression", "zh-hk": "華爾街股災引爆大蕭條", "zh-cn": "华尔街股灾引爆大萧条", "zh-tw": "華爾街股災引爆經濟大蕭條" },
      { en: "The first Academy Awards ceremony is held", "zh-hk": "第一屆奧斯卡頒獎禮舉行", "zh-cn": "第一届奥斯卡颁奖礼举行", "zh-tw": "第一屆奧斯卡頒獎典禮舉行" },
      { en: "The comic hero Tintin first appears", "zh-hk": "漫畫主角丁丁首次亮相", "zh-cn": "漫画主角丁丁首次亮相", "zh-tw": "漫畫主角丁丁首次登場" }
    ] },
    { y: 1936, e: [
      { en: "Berlin hosts the Summer Olympics; Jesse Owens wins 4 golds", "zh-hk": "柏林奧運舉行，Jesse Owens 狂掃四金", "zh-cn": "柏林奥运会举行，杰西·欧文斯狂揽四金", "zh-tw": "柏林奧運舉行，傑西·歐文斯狂奪四面金牌" },
      { en: "The BBC launches the world's first regular TV service", "zh-hk": "BBC 開始全球第一個定期電視廣播", "zh-cn": "BBC 开播全球第一个定期电视服务", "zh-tw": "BBC 開播全球第一個定期電視服務" },
      { en: "King Edward VIII abdicates for love", "zh-hk": "英王愛德華八世為愛情退位", "zh-cn": "英王爱德华八世为爱情退位", "zh-tw": "英王愛德華八世為愛情退位" }
    ] },
    { y: 1939, e: [
      { en: "World War II begins with the invasion of Poland", "zh-hk": "德國入侵波蘭，二戰爆發", "zh-cn": "德国入侵波兰，二战爆发", "zh-tw": "德國入侵波蘭，二戰爆發" },
      { en: "The Wizard of Oz and Gone with the Wind both premiere", "zh-hk": "《綠野仙蹤》同《亂世佳人》同年上映", "zh-cn": "《绿野仙踪》和《乱世佳人》同年上映", "zh-tw": "《綠野仙蹤》與《亂世佳人》同年上映" },
      { en: "Batman first appears in comics", "zh-hk": "蝙蝠俠喺漫畫首次登場", "zh-cn": "蝙蝠侠在漫画中首次登场", "zh-tw": "蝙蝠俠在漫畫中首次登場" }
    ] },
    { y: 1945, e: [
      { en: "World War II ends", "zh-hk": "第二次世界大戰結束", "zh-cn": "第二次世界大战结束", "zh-tw": "第二次世界大戰結束" },
      { en: "The United Nations is founded", "zh-hk": "聯合國成立", "zh-cn": "联合国成立", "zh-tw": "聯合國成立" },
      { en: "The first atomic bombs are used in war", "zh-hk": "原子彈首次用於戰爭", "zh-cn": "原子弹首次用于战争", "zh-tw": "原子彈首次用於戰爭" }
    ] },
    { y: 1947, e: [
      { en: "India and Pakistan gain independence", "zh-hk": "印度同巴基斯坦獨立", "zh-cn": "印度和巴基斯坦独立", "zh-tw": "印度與巴基斯坦獨立" },
      { en: "Chuck Yeager breaks the sound barrier", "zh-hk": "Chuck Yeager 突破音障", "zh-cn": "查克·耶格尔突破音障", "zh-tw": "查克·葉格突破音障" },
      { en: "The transistor is invented at Bell Labs", "zh-hk": "貝爾實驗室發明電晶體", "zh-cn": "贝尔实验室发明晶体管", "zh-tw": "貝爾實驗室發明電晶體" }
    ] },
    { y: 1949, e: [
      { en: "The People's Republic of China is founded", "zh-hk": "中華人民共和國成立", "zh-cn": "中华人民共和国成立", "zh-tw": "中華人民共和國成立" },
      { en: "NATO is established", "zh-hk": "北約成立", "zh-cn": "北约成立", "zh-tw": "北約成立" },
      { en: "George Orwell publishes Nineteen Eighty-Four", "zh-hk": "歐威爾出版《一九八四》", "zh-cn": "奥威尔出版《一九八四》", "zh-tw": "歐威爾出版《一九八四》" }
    ] },
    { y: 1953, e: [
      { en: "Hillary and Norgay reach the summit of Everest", "zh-hk": "希拉里同丹增首次登頂珠峰", "zh-cn": "希拉里和丹增首次登顶珠峰", "zh-tw": "希拉里與丹增首次登頂聖母峰" },
      { en: "The structure of DNA is discovered", "zh-hk": "DNA 雙螺旋結構被發現", "zh-cn": "DNA 双螺旋结构被发现", "zh-tw": "DNA 雙螺旋結構被發現" },
      { en: "Queen Elizabeth II is crowned", "zh-hk": "英女王伊利沙伯二世加冕", "zh-cn": "英女王伊丽莎白二世加冕", "zh-tw": "英國女王伊莉莎白二世加冕" }
    ] },
    { y: 1955, e: [
      { en: "Disneyland opens in California", "zh-hk": "加州迪士尼樂園開幕", "zh-cn": "加州迪士尼乐园开园", "zh-tw": "加州迪士尼樂園開幕" },
      { en: "Rosa Parks refuses to give up her bus seat", "zh-hk": "Rosa Parks 喺巴士上拒絕讓座", "zh-cn": "罗莎·帕克斯在巴士上拒绝让座", "zh-tw": "羅莎·帕克斯拒絕在公車上讓座" },
      { en: "James Dean stars in Rebel Without a Cause", "zh-hk": "占士甸主演《阿飛正傳》(Rebel Without a Cause)", "zh-cn": "詹姆斯·迪恩主演《无因的反叛》", "zh-tw": "詹姆士·狄恩主演《養子不教誰之過》" }
    ] },
    { y: 1957, e: [
      { en: "The Soviet Union launches Sputnik, the first satellite", "zh-hk": "蘇聯發射第一個人造衛星 Sputnik", "zh-cn": "苏联发射第一颗人造卫星斯普特尼克", "zh-tw": "蘇聯發射第一顆人造衛星史普尼克號" },
      { en: "The Treaty of Rome creates the European Economic Community", "zh-hk": "《羅馬條約》成立歐洲經濟共同體", "zh-cn": "《罗马条约》成立欧洲经济共同体", "zh-tw": "《羅馬條約》創立歐洲經濟共同體" },
      { en: "Dr. Seuss publishes The Cat in the Hat", "zh-hk": "蘇斯博士出版《戴帽子的貓》", "zh-cn": "苏斯博士出版《戴帽子的猫》", "zh-tw": "蘇斯博士出版《戴帽子的貓》" }
    ] },
    { y: 1961, e: [
      { en: "Yuri Gagarin becomes the first human in space", "zh-hk": "加加林成為第一個上太空嘅人類", "zh-cn": "加加林成为第一个进入太空的人类", "zh-tw": "加加林成為第一位進入太空的人類" },
      { en: "Construction of the Berlin Wall begins", "zh-hk": "柏林圍牆開始興建", "zh-cn": "柏林墙开始修建", "zh-tw": "柏林圍牆開始興建" },
      { en: "Breakfast at Tiffany's premieres", "zh-hk": "《珠光寶氣》(Breakfast at Tiffany's) 上映", "zh-cn": "《蒂凡尼的早餐》上映", "zh-tw": "《第凡內早餐》上映" }
    ] },
    { y: 1963, e: [
      { en: "President John F. Kennedy is assassinated", "zh-hk": "美國總統甘迺迪遇刺", "zh-cn": "美国总统肯尼迪遇刺", "zh-tw": "美國總統甘迺迪遇刺身亡" },
      { en: "Martin Luther King gives his 'I Have a Dream' speech", "zh-hk": "馬丁路德金發表〈我有一個夢〉演說", "zh-cn": "马丁·路德·金发表《我有一个梦想》演讲", "zh-tw": "馬丁·路德·金恩發表〈我有一個夢想〉演說" },
      { en: "Doctor Who first airs on the BBC", "zh-hk": "《Doctor Who》喺 BBC 首播", "zh-cn": "《神秘博士》在 BBC 首播", "zh-tw": "《超時空博士》在 BBC 首播" }
    ] },
    { y: 1964, e: [
      { en: "The Beatles conquer America on The Ed Sullivan Show", "zh-hk": "披頭四上 Ed Sullivan Show 征服美國", "zh-cn": "披头士上艾德·苏利文秀征服美国", "zh-tw": "披頭四登上《艾德蘇利文秀》征服美國" },
      { en: "Tokyo hosts Asia's first Olympic Games", "zh-hk": "東京舉行亞洲第一次奧運", "zh-cn": "东京举办亚洲第一次奥运会", "zh-tw": "東京舉辦亞洲首屆奧運" },
      { en: "Japan's Shinkansen bullet train begins service", "zh-hk": "日本新幹線通車", "zh-cn": "日本新干线通车", "zh-tw": "日本新幹線通車" }
    ] },
    { y: 1969, e: [
      { en: "Apollo 11 lands the first humans on the Moon", "zh-hk": "阿波羅11號送人類首次登月", "zh-cn": "阿波罗11号实现人类首次登月", "zh-tw": "阿波羅11號完成人類首次登月" },
      { en: "The Woodstock music festival takes place", "zh-hk": "Woodstock 音樂節舉行", "zh-cn": "伍德斯托克音乐节举行", "zh-tw": "胡士托音樂節舉行" },
      { en: "The first message is sent over ARPANET, the internet's ancestor", "zh-hk": "互聯網始祖 ARPANET 發出第一個訊息", "zh-cn": "互联网鼻祖 ARPANET 发出第一条信息", "zh-tw": "網路始祖 ARPANET 發出第一則訊息" }
    ] },
    { y: 1972, e: [
      { en: "The Watergate break-in is discovered", "zh-hk": "水門事件竊聽案被揭發", "zh-cn": "水门事件窃听案被揭发", "zh-tw": "水門案竊聽事件被揭發" },
      { en: "Atari releases Pong, kicking off video games", "zh-hk": "Atari 推出 Pong，開啟電子遊戲時代", "zh-cn": "雅达利推出 Pong，开启电子游戏时代", "zh-tw": "雅達利推出《Pong》，開啟電玩時代" },
      { en: "The Godfather premieres", "zh-hk": "《教父》上映", "zh-cn": "《教父》上映", "zh-tw": "《教父》上映" }
    ] },
    { y: 1973, e: [
      { en: "The Sydney Opera House opens", "zh-hk": "悉尼歌劇院開幕", "zh-cn": "悉尼歌剧院落成开幕", "zh-tw": "雪梨歌劇院開幕" },
      { en: "The first handheld mobile phone call is made", "zh-hk": "人類第一個手提電話通話成功", "zh-cn": "人类第一通手持移动电话拨通", "zh-tw": "人類第一通手持行動電話通話成功" },
      { en: "An oil crisis shocks the world economy", "zh-hk": "石油危機震撼全球經濟", "zh-cn": "石油危机震撼全球经济", "zh-tw": "石油危機震撼全球經濟" }
    ] },
    { y: 1975, e: [
      { en: "The Vietnam War ends with the fall of Saigon", "zh-hk": "西貢陷落，越戰結束", "zh-cn": "西贡陷落，越战结束", "zh-tw": "西貢淪陷，越戰結束" },
      { en: "Bill Gates and Paul Allen found Microsoft", "zh-hk": "蓋茨同艾倫創辦微軟", "zh-cn": "盖茨和艾伦创办微软", "zh-tw": "蓋茲與艾倫創辦微軟" },
      { en: "Jaws invents the summer blockbuster", "zh-hk": "《大白鯊》開創暑期大片時代", "zh-cn": "《大白鲨》开创暑期大片时代", "zh-tw": "《大白鯊》開創暑期強檔電影時代" }
    ] },
    { y: 1977, e: [
      { en: "Star Wars premieres", "zh-hk": "《星球大戰》上映", "zh-cn": "《星球大战》上映", "zh-tw": "《星際大戰》上映" },
      { en: "Elvis Presley dies at Graceland", "zh-hk": "貓王皮禮士利喺 Graceland 逝世", "zh-cn": "猫王普雷斯利在雅园逝世", "zh-tw": "貓王艾維斯·普里斯萊於葛雷斯蘭莊園逝世" },
      { en: "The Voyager space probes launch toward the outer planets", "zh-hk": "航行者探測器啟程飛向外行星", "zh-cn": "旅行者号探测器启程飞向外行星", "zh-tw": "航海家太空探測器啟程飛向外行星" }
    ] },
    { y: 1979, e: [
      { en: "Sony launches the Walkman", "zh-hk": "Sony 推出 Walkman 隨身聽", "zh-cn": "索尼推出 Walkman 随身听", "zh-tw": "Sony 推出隨身聽 Walkman" },
      { en: "Margaret Thatcher becomes the UK's first female PM", "zh-hk": "戴卓爾夫人成為英國首位女首相", "zh-cn": "撒切尔夫人成为英国首位女首相", "zh-tw": "柴契爾夫人成為英國首位女首相" },
      { en: "The Iranian Revolution topples the Shah", "zh-hk": "伊朗革命推翻巴列維王朝", "zh-cn": "伊朗革命推翻巴列维王朝", "zh-tw": "伊朗革命推翻巴勒維王朝" }
    ] },
    { y: 1981, e: [
      { en: "The first Space Shuttle, Columbia, launches", "zh-hk": "第一架穿梭機哥倫比亞號升空", "zh-cn": "第一架航天飞机哥伦比亚号升空", "zh-tw": "第一架太空梭哥倫比亞號升空" },
      { en: "MTV begins broadcasting", "zh-hk": "MTV 開台", "zh-cn": "MTV 开播", "zh-tw": "MTV 開播" },
      { en: "Prince Charles marries Lady Diana", "zh-hk": "查理斯王子迎娶戴安娜", "zh-cn": "查尔斯王子迎娶戴安娜", "zh-tw": "查爾斯王子迎娶黛安娜王妃" }
    ] },
    { y: 1984, e: [
      { en: "Apple launches the Macintosh", "zh-hk": "蘋果推出 Macintosh 電腦", "zh-cn": "苹果发布 Macintosh 电脑", "zh-tw": "蘋果推出 Macintosh 電腦" },
      { en: "Los Angeles hosts the Summer Olympics", "zh-hk": "洛杉磯舉行夏季奧運", "zh-cn": "洛杉矶举办夏季奥运会", "zh-tw": "洛杉磯舉辦夏季奧運" },
      { en: "Tetris is created in Moscow", "zh-hk": "俄羅斯方塊喺莫斯科誕生", "zh-cn": "俄罗斯方块在莫斯科诞生", "zh-tw": "俄羅斯方塊在莫斯科誕生" }
    ] },
    { y: 1985, e: [
      { en: "The Live Aid concerts are watched by over a billion people", "zh-hk": "Live Aid 演唱會全球超過十億人收睇", "zh-cn": "Live Aid 演唱会全球超十亿人收看", "zh-tw": "Live Aid 演唱會全球超過十億人收看" },
      { en: "Nintendo releases Super Mario Bros.", "zh-hk": "任天堂推出《超級瑪利歐兄弟》", "zh-cn": "任天堂发售《超级马力欧兄弟》", "zh-tw": "任天堂推出《超級瑪利歐兄弟》" },
      { en: "The wreck of the Titanic is found", "zh-hk": "鐵達尼號殘骸被發現", "zh-cn": "泰坦尼克号残骸被发现", "zh-tw": "鐵達尼號殘骸被發現" }
    ] },
    { y: 1986, e: [
      { en: "The Chernobyl nuclear disaster occurs", "zh-hk": "切爾諾貝爾核災難發生", "zh-cn": "切尔诺贝利核灾难发生", "zh-tw": "車諾比核災發生" },
      { en: "The Space Shuttle Challenger breaks apart after launch", "zh-hk": "挑戰者號穿梭機升空後解體", "zh-cn": "挑战者号航天飞机升空后解体", "zh-tw": "挑戰者號太空梭升空後解體" },
      { en: "Halley's Comet makes its once-in-76-years visit", "zh-hk": "哈雷彗星 76 年一遇回歸", "zh-cn": "哈雷彗星 76 年一遇回归", "zh-tw": "哈雷彗星 76 年一遇回歸" }
    ] },
    { y: 1989, e: [
      { en: "The Berlin Wall falls", "zh-hk": "柏林圍牆倒下", "zh-cn": "柏林墙倒塌", "zh-tw": "柏林圍牆倒塌" },
      { en: "Nintendo releases the Game Boy", "zh-hk": "任天堂推出 Game Boy", "zh-cn": "任天堂发售 Game Boy", "zh-tw": "任天堂推出 Game Boy" },
      { en: "Tim Berners-Lee proposes the World Wide Web", "zh-hk": "Tim Berners-Lee 提出萬維網構想", "zh-cn": "蒂姆·伯纳斯-李提出万维网构想", "zh-tw": "提姆·柏內茲-李提出全球資訊網構想" }
    ] },
    { y: 1990, e: [
      { en: "Nelson Mandela is released after 27 years in prison", "zh-hk": "曼德拉坐咗 27 年監之後獲釋", "zh-cn": "曼德拉在狱中 27 年后获释", "zh-tw": "曼德拉服刑 27 年後獲釋" },
      { en: "The Hubble Space Telescope launches", "zh-hk": "哈勃太空望遠鏡升空", "zh-cn": "哈勃太空望远镜升空", "zh-tw": "哈伯太空望遠鏡升空" },
      { en: "East and West Germany reunify", "zh-hk": "東西德統一", "zh-cn": "东西德统一", "zh-tw": "東西德統一" }
    ] },
    { y: 1991, e: [
      { en: "The Soviet Union is dissolved", "zh-hk": "蘇聯解體", "zh-cn": "苏联解体", "zh-tw": "蘇聯解體" },
      { en: "The World Wide Web opens to the public", "zh-hk": "萬維網向公眾開放", "zh-cn": "万维网向公众开放", "zh-tw": "全球資訊網對外開放" },
      { en: "Nirvana releases Smells Like Teen Spirit", "zh-hk": "Nirvana 推出《Smells Like Teen Spirit》", "zh-cn": "涅槃乐队发行《Smells Like Teen Spirit》", "zh-tw": "超脫樂團推出《Smells Like Teen Spirit》" }
    ] },
    { y: 1994, e: [
      { en: "Nelson Mandela becomes South Africa's president", "zh-hk": "曼德拉當選南非總統", "zh-cn": "曼德拉当选南非总统", "zh-tw": "曼德拉當選南非總統" },
      { en: "The Channel Tunnel links Britain and France", "zh-hk": "英法海底隧道通車", "zh-cn": "英法海底隧道通车", "zh-tw": "英法海底隧道通車" },
      { en: "The Lion King and Forrest Gump both premiere", "zh-hk": "《獅子王》同《阿甘正傳》同年上映", "zh-cn": "《狮子王》和《阿甘正传》同年上映", "zh-tw": "《獅子王》與《阿甘正傳》同年上映" }
    ] },
    { y: 1997, e: [
      { en: "Hong Kong is handed over to China", "zh-hk": "香港回歸", "zh-cn": "香港回归", "zh-tw": "香港主權移交中國" },
      { en: "The first Harry Potter book is published", "zh-hk": "第一本《哈利波特》出版", "zh-cn": "第一本《哈利·波特》出版", "zh-tw": "第一本《哈利波特》出版" },
      { en: "Titanic becomes the biggest film ever at the time", "zh-hk": "《鐵達尼號》成為當時史上最賣座電影", "zh-cn": "《泰坦尼克号》成为当时影史最卖座电影", "zh-tw": "《鐵達尼號》成為當時影史最賣座電影" }
    ] },
    { y: 1998, e: [
      { en: "Google is founded in a garage", "zh-hk": "Google 喺車房創立", "zh-cn": "谷歌在车库里创立", "zh-tw": "Google 在車庫裡創立" },
      { en: "France wins its first football World Cup at home", "zh-hk": "法國喺主場首奪世界盃", "zh-cn": "法国在主场首夺世界杯", "zh-tw": "法國在主場首奪世界盃冠軍" },
      { en: "Construction of the International Space Station begins", "zh-hk": "國際太空站開始興建", "zh-cn": "国际空间站开始建造", "zh-tw": "國際太空站開始興建" }
    ] },
    { y: 2001, e: [
      { en: "The September 11 attacks strike the United States", "zh-hk": "美國發生 911 恐怖襲擊", "zh-cn": "美国发生 9·11 恐怖袭击", "zh-tw": "美國發生 911 恐怖攻擊" },
      { en: "Wikipedia launches", "zh-hk": "維基百科上線", "zh-cn": "维基百科上线", "zh-tw": "維基百科上線" },
      { en: "Apple introduces the iPod", "zh-hk": "蘋果推出 iPod", "zh-cn": "苹果发布 iPod", "zh-tw": "蘋果推出 iPod" }
    ] },
    { y: 2003, e: [
      { en: "The Human Genome Project is completed", "zh-hk": "人類基因組計劃完成", "zh-cn": "人类基因组计划完成", "zh-tw": "人類基因組計畫完成" },
      { en: "Concorde makes its final flight", "zh-hk": "和諧式客機最後一次飛行", "zh-cn": "协和式客机完成最后一次飞行", "zh-tw": "協和號客機完成最後一次飛行" },
      { en: "SARS breaks out across Asia", "zh-hk": "沙士 (SARS) 喺亞洲爆發", "zh-cn": "非典 (SARS) 在亚洲爆发", "zh-tw": "SARS 疫情在亞洲爆發" }
    ] },
    { y: 2004, e: [
      { en: "Facebook launches from a college dorm", "zh-hk": "Facebook 喺大學宿舍誕生", "zh-cn": "脸书在大学宿舍诞生", "zh-tw": "Facebook 在大學宿舍誕生" },
      { en: "The Olympics return home to Athens", "zh-hk": "奧運返回發源地雅典舉行", "zh-cn": "奥运会回到发源地雅典举办", "zh-tw": "奧運回到發源地雅典舉行" },
      { en: "A devastating tsunami strikes the Indian Ocean", "zh-hk": "印度洋發生大海嘯", "zh-cn": "印度洋发生大海啸", "zh-tw": "印度洋發生強烈海嘯" }
    ] },
    { y: 2007, e: [
      { en: "Steve Jobs unveils the first iPhone", "zh-hk": "喬布斯發布第一代 iPhone", "zh-cn": "乔布斯发布第一代 iPhone", "zh-tw": "賈伯斯發表第一代 iPhone" },
      { en: "The final Harry Potter book is released", "zh-hk": "最後一本《哈利波特》出版", "zh-cn": "最后一本《哈利·波特》出版", "zh-tw": "最後一本《哈利波特》出版" },
      { en: "Netflix begins streaming video", "zh-hk": "Netflix 開始網上串流服務", "zh-cn": "网飞开始流媒体服务", "zh-tw": "Netflix 開始線上影音串流服務" }
    ] },
    { y: 2008, e: [
      { en: "A global financial crisis erupts", "zh-hk": "全球金融海嘯爆發", "zh-cn": "全球金融危机爆发", "zh-tw": "全球金融海嘯爆發" },
      { en: "Beijing hosts the Summer Olympics", "zh-hk": "北京舉辦夏季奧運", "zh-cn": "北京举办夏季奥运会", "zh-tw": "北京舉辦夏季奧運" },
      { en: "Barack Obama is elected US president", "zh-hk": "奧巴馬當選美國總統", "zh-cn": "奥巴马当选美国总统", "zh-tw": "歐巴馬當選美國總統" }
    ] },
    { y: 2010, e: [
      { en: "The Burj Khalifa opens as the world's tallest building", "zh-hk": "全球最高建築哈利法塔開幕", "zh-cn": "全球最高建筑哈利法塔落成", "zh-tw": "全球最高建築哈里發塔開幕" },
      { en: "Instagram launches", "zh-hk": "Instagram 上線", "zh-cn": "Instagram 上线", "zh-tw": "Instagram 上線" },
      { en: "33 Chilean miners are rescued after 69 days underground", "zh-hk": "33 名智利礦工被困 69 日後獲救", "zh-cn": "33 名智利矿工被困 69 天后获救", "zh-tw": "33 名智利礦工受困 69 天後獲救" }
    ] },
    { y: 2012, e: [
      { en: "London hosts the Summer Olympics", "zh-hk": "倫敦舉行夏季奧運", "zh-cn": "伦敦举办夏季奥运会", "zh-tw": "倫敦舉辦夏季奧運" },
      { en: "Gangnam Style becomes YouTube's first billion-view video", "zh-hk": "《江南Style》成為 YouTube 首條十億點擊影片", "zh-cn": "《江南Style》成为 YouTube 首个十亿播放视频", "zh-tw": "《江南Style》成為 YouTube 首支破十億點閱影片" },
      { en: "The Curiosity rover lands on Mars", "zh-hk": "好奇號探測車登陸火星", "zh-cn": "好奇号探测车登陆火星", "zh-tw": "好奇號探測車登陸火星" }
    ] },
    { y: 2015, e: [
      { en: "Nearly 200 nations sign the Paris climate agreement", "zh-hk": "近二百個國家簽署巴黎氣候協定", "zh-cn": "近两百个国家签署巴黎气候协定", "zh-tw": "近兩百個國家簽署巴黎氣候協定" },
      { en: "NASA's New Horizons flies past Pluto", "zh-hk": "新視野號飛掠冥王星", "zh-cn": "新视野号飞掠冥王星", "zh-tw": "NASA 新視野號飛掠冥王星" },
      { en: "The musical Hamilton opens on Broadway", "zh-hk": "音樂劇《Hamilton》百老匯首演", "zh-cn": "音乐剧《汉密尔顿》百老汇首演", "zh-tw": "音樂劇《漢密爾頓》百老匯首演" }
    ] },
    { y: 2016, e: [
      { en: "The UK votes to leave the European Union", "zh-hk": "英國公投決定脫歐", "zh-cn": "英国公投决定脱欧", "zh-tw": "英國公投決定脫歐" },
      { en: "AlphaGo defeats Go champion Lee Sedol", "zh-hk": "AlphaGo 擊敗圍棋冠軍李世石", "zh-cn": "AlphaGo 击败围棋冠军李世石", "zh-tw": "AlphaGo 擊敗圍棋冠軍李世乭" },
      { en: "Pokémon GO sends millions hunting monsters outdoors", "zh-hk": "Pokémon GO 令全球出街捉精靈", "zh-cn": "宝可梦GO 让全球出门抓精灵", "zh-tw": "《寶可夢GO》掀起全球抓寶熱潮" }
    ] },
    { y: 2019, e: [
      { en: "Notre-Dame cathedral catches fire in Paris", "zh-hk": "巴黎聖母院大火", "zh-cn": "巴黎圣母院大火", "zh-tw": "巴黎聖母院大火" },
      { en: "Scientists reveal the first image of a black hole", "zh-hk": "科學家公開史上第一張黑洞照片", "zh-cn": "科学家公布史上第一张黑洞照片", "zh-tw": "科學家公布史上第一張黑洞照片" },
      { en: "Avengers: Endgame becomes the highest-grossing film", "zh-hk": "《復仇者聯盟4》登上影史票房冠軍", "zh-cn": "《复联4》登顶影史票房冠军", "zh-tw": "《復仇者聯盟：終局之戰》登上影史票房冠軍" }
    ] },
    { y: 2020, e: [
      { en: "A global pandemic locks down much of the world", "zh-hk": "全球疫情大流行，多地封城", "zh-cn": "全球疫情大流行，多地封城", "zh-tw": "全球疫情大流行，多地封城" },
      { en: "SpaceX flies astronauts for the first time", "zh-hk": "SpaceX 首次載人上太空", "zh-cn": "SpaceX 首次载人上太空", "zh-tw": "SpaceX 首次載人飛行成功" },
      { en: "Parasite wins Best Picture at the Oscars", "zh-hk": "《上流寄生族》攞奧斯卡最佳電影", "zh-cn": "《寄生虫》拿下奥斯卡最佳影片", "zh-tw": "《寄生上流》奪得奧斯卡最佳影片" }
    ] },
    { y: 2021, e: [
      { en: "The delayed Tokyo Olympics are held without spectators", "zh-hk": "延期一年嘅東京奧運閉門舉行", "zh-cn": "延期一年的东京奥运会空场举行", "zh-tw": "延後一年的東京奧運閉門舉行" },
      { en: "A container ship blocks the Suez Canal for six days", "zh-hk": "貨櫃船卡住蘇彝士運河成六日", "zh-cn": "集装箱船卡住苏伊士运河六天", "zh-tw": "貨櫃船卡住蘇伊士運河長達六天" },
      { en: "The James Webb Space Telescope launches on Christmas Day", "zh-hk": "韋伯太空望遠鏡聖誕日升空", "zh-cn": "韦伯太空望远镜圣诞节升空", "zh-tw": "韋伯太空望遠鏡於聖誕節升空" }
    ] },
    { y: 2022, e: [
      { en: "The Webb telescope releases its first stunning images", "zh-hk": "韋伯望遠鏡公開首批震撼照片", "zh-cn": "韦伯望远镜公布首批震撼照片", "zh-tw": "韋伯望遠鏡公開首批震撼影像" },
      { en: "Queen Elizabeth II dies after 70 years on the throne", "zh-hk": "英女王伊利沙伯二世在位 70 年後駕崩", "zh-cn": "英女王伊丽莎白二世在位 70 年后去世", "zh-tw": "英國女王伊莉莎白二世在位 70 年後駕崩" },
      { en: "ChatGPT launches and reaches a million users in five days", "zh-hk": "ChatGPT 推出，五日破百萬用戶", "zh-cn": "ChatGPT 上线，五天破百万用户", "zh-tw": "ChatGPT 上線，五天內用戶突破百萬" }
    ] },
    { y: 2023, e: [
      { en: "King Charles III is crowned", "zh-hk": "英王查理斯三世加冕", "zh-cn": "英王查尔斯三世加冕", "zh-tw": "英王查爾斯三世加冕" },
      { en: "Barbie and Oppenheimer create the 'Barbenheimer' summer", "zh-hk": "《芭比》同《奧本海默》製造 Barbenheimer 現象", "zh-cn": "《芭比》和《奥本海默》造就 Barbenheimer 现象", "zh-tw": "《芭比》與《奧本海默》掀起「芭本海默」現象" },
      { en: "India's Chandrayaan-3 lands near the Moon's south pole", "zh-hk": "印度月船三號喺月球南極附近着陸", "zh-cn": "印度月船三号在月球南极附近着陆", "zh-tw": "印度月船三號在月球南極附近成功著陸" }
    ] },
    { y: 1919, e: [
      { en: "The Treaty of Versailles formally ends World War I", "zh-hk": "《凡爾賽條約》正式為一戰畫上句號", "zh-cn": "《凡尔赛条约》正式为一战画上句号", "zh-tw": "《凡爾賽條約》正式為一戰畫下句點" },
      { en: "Alcock and Brown fly non-stop across the Atlantic", "zh-hk": "Alcock 同 Brown 首次不停站飛越大西洋", "zh-cn": "阿尔科克和布朗首次不间断飞越大西洋", "zh-tw": "阿爾科克與布朗首次不著陸飛越大西洋" },
      { en: "An eclipse proves Einstein's general relativity", "zh-hk": "日食觀測證實愛因斯坦廣義相對論", "zh-cn": "日食观测证实爱因斯坦广义相对论", "zh-tw": "日食觀測證實愛因斯坦的廣義相對論" }
    ] },
    { y: 1924, e: [
      { en: "The first Winter Olympics are held in Chamonix", "zh-hk": "第一屆冬季奧運喺夏蒙尼舉行", "zh-cn": "第一届冬奥会在夏蒙尼举行", "zh-tw": "第一屆冬季奧運在夏慕尼舉行" },
      { en: "The first insulin-treated patients transform diabetes care", "zh-hk": "胰島素療法開始改寫糖尿病治療", "zh-cn": "胰岛素疗法开始改写糖尿病治疗", "zh-tw": "胰島素療法問世，改寫糖尿病治療歷史" },
      { en: "The Ottoman caliphate is abolished", "zh-hk": "奧斯曼哈里發制度被廢除", "zh-cn": "奥斯曼哈里发制度被废除", "zh-tw": "鄂圖曼哈里發制度遭廢除" }
    ] },
    { y: 1933, e: [
      { en: "Franklin D. Roosevelt launches the New Deal", "zh-hk": "羅斯福推出新政", "zh-cn": "罗斯福推出新政", "zh-tw": "羅斯福推出新政" },
      { en: "King Kong climbs the Empire State Building on screen", "zh-hk": "《金剛》喺大銀幕爬上帝國大廈", "zh-cn": "《金刚》在大银幕爬上帝国大厦", "zh-tw": "《金剛》在大銀幕爬上帝國大廈" },
      { en: "Prohibition ends in the United States", "zh-hk": "美國廢除禁酒令", "zh-cn": "美国废除禁酒令", "zh-tw": "美國廢除禁酒令" }
    ] },
    { y: 1941, e: [
      { en: "Pearl Harbor is attacked; the US enters World War II", "zh-hk": "珍珠港遇襲，美國參戰", "zh-cn": "珍珠港遇袭，美国参战", "zh-tw": "珍珠港遇襲，美國參戰" },
      { en: "Citizen Kane premieres", "zh-hk": "《大國民》上映", "zh-cn": "《公民凯恩》上映", "zh-tw": "《大國民》上映" },
      { en: "Penicillin is first used on a human patient", "zh-hk": "青霉素首次用喺病人身上", "zh-cn": "青霉素首次用在病人身上", "zh-tw": "盤尼西林首次用於病患身上" }
    ] },
    { y: 1951, e: [
      { en: "The first color TV broadcasts begin in the US", "zh-hk": "美國開始彩色電視廣播", "zh-cn": "美国开始彩色电视广播", "zh-tw": "美國開始彩色電視廣播" },
      { en: "UNIVAC I, the first commercial computer, is delivered", "zh-hk": "首部商用電腦 UNIVAC I 交付使用", "zh-cn": "首台商用电脑 UNIVAC I 交付使用", "zh-tw": "第一台商用電腦 UNIVAC I 交付使用" },
      { en: "J.D. Salinger publishes The Catcher in the Rye", "zh-hk": "沙林傑出版《麥田捕手》", "zh-cn": "塞林格出版《麦田里的守望者》", "zh-tw": "沙林傑出版《麥田捕手》" }
    ] },
    { y: 1959, e: [
      { en: "The Barbie doll debuts at a New York toy fair", "zh-hk": "Barbie 公仔喺紐約玩具展首度亮相", "zh-cn": "芭比娃娃在纽约玩具展首次亮相", "zh-tw": "芭比娃娃在紐約玩具展首度亮相" },
      { en: "Alaska and Hawaii become US states", "zh-hk": "阿拉斯加同夏威夷成為美國州份", "zh-cn": "阿拉斯加和夏威夷成为美国州", "zh-tw": "阿拉斯加與夏威夷成為美國州份" },
      { en: "The Soviet Luna 2 becomes the first craft to reach the Moon", "zh-hk": "蘇聯月球2號成為首個登月探測器", "zh-cn": "苏联月球2号成为首个抵达月球的探测器", "zh-tw": "蘇聯月球2號成為首個抵達月球的探測器" }
    ] },
    { y: 1967, e: [
      { en: "The first human heart transplant is performed", "zh-hk": "人類首次心臟移植手術成功", "zh-cn": "人类首例心脏移植手术完成", "zh-tw": "人類首例心臟移植手術成功" },
      { en: "The Beatles release Sgt. Pepper's", "zh-hk": "披頭四推出《Sgt. Pepper's》大碟", "zh-cn": "披头士发行《佩珀军士》专辑", "zh-tw": "披頭四推出《Sgt. Pepper's》專輯" },
      { en: "The first Super Bowl is played", "zh-hk": "第一屆超級碗開波", "zh-cn": "第一届超级碗开赛", "zh-tw": "第一屆超級盃開打" }
    ] },
    { y: 1982, e: [
      { en: "The compact disc goes on sale", "zh-hk": "CD 光碟開始發售", "zh-cn": "CD 光盘开始发售", "zh-tw": "CD 光碟開始發售" },
      { en: "E.T. becomes the biggest film of the decade", "zh-hk": "《E.T.外星人》成為十年最賣座電影", "zh-cn": "《E.T.外星人》成为十年最卖座电影", "zh-tw": "《E.T.外星人》成為十年來最賣座電影" },
      { en: "Michael Jackson releases Thriller", "zh-hk": "米高積遜推出《Thriller》", "zh-cn": "迈克尔·杰克逊发行《颤栗》", "zh-tw": "麥可·傑克森推出《顫慄》專輯" }
    ] },
    { y: 1996, e: [
      { en: "Dolly the sheep, the first cloned mammal, is born", "zh-hk": "首隻複製哺乳動物綿羊多莉誕生", "zh-cn": "首只克隆哺乳动物多莉羊诞生", "zh-tw": "首隻複製哺乳動物綿羊桃莉誕生" },
      { en: "Nintendo launches Pokémon in Japan", "zh-hk": "任天堂喺日本推出 Pokémon", "zh-cn": "任天堂在日本推出宝可梦", "zh-tw": "任天堂在日本推出《神奇寶貝》" },
      { en: "The Spice Girls release Wannabe", "zh-hk": "Spice Girls 推出《Wannabe》", "zh-cn": "辣妹组合发行《Wannabe》", "zh-tw": "辣妹合唱團推出《Wannabe》" }
    ] },
    { y: 2005, e: [
      { en: "YouTube uploads its first video, 'Me at the zoo'", "zh-hk": "YouTube 上載第一條片《Me at the zoo》", "zh-cn": "YouTube 上传第一条视频《我在动物园》", "zh-tw": "YouTube 上傳第一支影片《Me at the zoo》" },
      { en: "Hurricane Katrina devastates New Orleans", "zh-hk": "颶風卡特里娜重創新奧爾良", "zh-cn": "飓风卡特里娜重创新奥尔良", "zh-tw": "卡崔娜颶風重創紐奧良" },
      { en: "The Kyoto Protocol on climate change takes effect", "zh-hk": "《京都議定書》正式生效", "zh-cn": "《京都议定书》正式生效", "zh-tw": "《京都議定書》正式生效" }
    ] }
  ];
})();
