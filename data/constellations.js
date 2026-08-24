/* Quirky dataset — Stargaze (guess the constellation).
   18 well-known constellations as STYLIZED star maps: positions are
   hand-placed in a 100×100 box to preserve each figure's classic shape and
   topology (the Dipper's bowl, Orion's belt, Cassiopeia's W), not to be an
   ephemeris. mag 1 = brightest (drawn biggest). lines index into stars.
   hemi: N | S | Z (zodiac band, visible from both). season = best evening
   viewing season in the NORTHERN hemisphere (the app labels it as such). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.constellations = {
    seasons: {
      spring: { en: "Spring evenings", "zh-hk": "春季夜空", "zh-cn": "春季夜空" },
      summer: { en: "Summer evenings", "zh-hk": "夏季夜空", "zh-cn": "夏季夜空" },
      autumn: { en: "Autumn evenings", "zh-hk": "秋季夜空", "zh-cn": "秋季夜空" },
      winter: { en: "Winter evenings", "zh-hk": "冬季夜空", "zh-cn": "冬季夜空" }
    },
    hemis: {
      N: { en: "Northern sky", "zh-hk": "北天", "zh-cn": "北天" },
      S: { en: "Southern sky", "zh-hk": "南天", "zh-cn": "南天" },
      Z: { en: "Zodiac band (both hemispheres)", "zh-hk": "黃道帶（南北都見到）", "zh-cn": "黄道带（南北都可见）" }
    },
    list: [
      { id: "orion", name: { en: "Orion", "zh-hk": "獵戶座", "zh-cn": "猎户座" }, hemi: "N", season: "winter",
        hint: { en: "A hunter with a three-star belt", "zh-hk": "獵人腰間有三粒星嘅腰帶", "zh-cn": "猎人腰间有三颗星的腰带" },
        stars: [[30,12,1],[68,16,2],[26,44,3],[72,42,3],[42,50,2],[50,52,2],[58,54,2],[34,86,2],[66,84,1]],
        lines: [[0,2],[1,3],[0,4],[1,6],[4,5],[5,6],[2,7],[3,8],[4,7],[6,8]] },
      { id: "uma", name: { en: "Ursa Major (Big Dipper)", "zh-hk": "大熊座（北斗七星）", "zh-cn": "大熊座（北斗七星）" }, hemi: "N", season: "spring",
        hint: { en: "The most famous saucepan in the sky", "zh-hk": "天上最出名嗰隻「大湯勺」", "zh-cn": "天上最有名的那把「大勺子」" },
        stars: [[12,30,2],[26,24,2],[40,28,2],[52,36,2],[68,34,2],[84,44,2],[64,54,2]],
        lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]] },
      { id: "umi", name: { en: "Ursa Minor (Little Dipper)", "zh-hk": "小熊座（小北斗）", "zh-cn": "小熊座（小北斗）" }, hemi: "N", season: "summer",
        hint: { en: "Its handle ends at the North Star", "zh-hk": "勺柄末端就係北極星", "zh-cn": "勺柄末端就是北极星" },
        stars: [[20,16,1],[32,30,3],[42,42,3],[52,52,2],[68,50,3],[72,64,3],[56,66,2]],
        lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]] },
      { id: "cas", name: { en: "Cassiopeia", "zh-hk": "仙后座", "zh-cn": "仙后座" }, hemi: "N", season: "autumn",
        hint: { en: "A queen shaped like the letter W", "zh-hk": "成個 W 字形嘅皇后", "zh-cn": "长得像字母 W 的王后" },
        stars: [[10,58,2],[30,34,2],[50,52,2],[70,30,2],[90,44,2]],
        lines: [[0,1],[1,2],[2,3],[3,4]] },
      { id: "cyg", name: { en: "Cygnus", "zh-hk": "天鵝座", "zh-cn": "天鹅座" }, hemi: "N", season: "summer",
        hint: { en: "A swan flying down the Milky Way — also called the Northern Cross", "zh-hk": "沿住銀河飛嘅天鵝，又叫北十字", "zh-cn": "沿着银河飞的天鹅，又叫北十字" },
        stars: [[50,10,1],[50,34,3],[50,56,2],[50,84,2],[18,40,2],[82,44,2],[30,50,3],[70,52,3]],
        lines: [[0,1],[1,2],[2,3],[4,6],[6,2],[2,7],[7,5]] },
      { id: "lyr", name: { en: "Lyra", "zh-hk": "天琴座", "zh-cn": "天琴座" }, hemi: "N", season: "summer",
        hint: { en: "A tiny harp anchored by brilliant Vega", "zh-hk": "掛住織女星嗰個小豎琴", "zh-cn": "挂着织女星的小竖琴" },
        stars: [[42,14,1],[54,26,3],[36,30,3],[58,56,2],[40,60,2]],
        lines: [[0,1],[0,2],[1,2],[1,3],[2,4],[3,4]] },
      { id: "sco", name: { en: "Scorpius", "zh-hk": "天蠍座", "zh-cn": "天蝎座" }, hemi: "Z", season: "summer",
        hint: { en: "A scorpion with a red heart and a curled sting", "zh-hk": "有紅色心臟同捲尾針嘅蠍子", "zh-cn": "有红色心脏和卷尾针的蝎子" },
        stars: [[24,12,2],[16,20,2],[14,32,2],[26,30,1],[34,42,2],[40,56,2],[44,70,2],[54,82,2],[68,88,2],[80,82,2],[84,70,2]],
        lines: [[0,3],[1,3],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10]] },
      { id: "sgr", name: { en: "Sagittarius", "zh-hk": "人馬座", "zh-cn": "人马座" }, hemi: "Z", season: "summer",
        hint: { en: "An archer that looks exactly like a teapot", "zh-hk": "成個茶壺形嘅弓箭手", "zh-cn": "长得像茶壶的弓箭手" },
        stars: [[20,44,2],[36,32,2],[54,30,2],[64,44,2],[56,62,2],[34,64,2],[78,26,2],[88,42,3]],
        lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,6],[6,7],[7,3]] },
      { id: "leo", name: { en: "Leo", "zh-hk": "獅子座", "zh-cn": "狮子座" }, hemi: "Z", season: "spring",
        hint: { en: "A lion whose head is a backwards question mark", "zh-hk": "個頭似倒轉問號嘅獅子", "zh-cn": "头像反问号的狮子" },
        stars: [[70,20,3],[80,28,3],[78,40,2],[68,34,3],[66,50,1],[36,44,2],[16,58,2],[38,64,2]],
        lines: [[0,1],[1,2],[2,3],[3,0],[2,4],[4,7],[7,5],[5,6],[6,7]] },
      { id: "tau", name: { en: "Taurus", "zh-hk": "金牛座", "zh-cn": "金牛座" }, hemi: "Z", season: "winter",
        hint: { en: "A bull with a V-shaped face and one angry orange eye", "zh-hk": "塊面 V 形、隻眼橙紅色嘅牛", "zh-cn": "脸是 V 形、眼睛橙红色的牛" },
        stars: [[18,16,2],[82,12,2],[38,36,3],[62,34,3],[50,52,1],[44,56,3],[56,58,3],[50,70,3]],
        lines: [[0,2],[1,3],[2,4],[3,4],[4,5],[4,6],[5,7],[6,7]] },
      { id: "gem", name: { en: "Gemini", "zh-hk": "雙子座", "zh-cn": "双子座" }, hemi: "Z", season: "winter",
        hint: { en: "Two stick-figure twins holding hands", "zh-hk": "拖住手嘅火柴人孖生兄弟", "zh-cn": "手拉手的火柴人双胞胎" },
        stars: [[34,12,1],[62,14,1],[34,34,3],[62,36,3],[30,56,3],[66,58,3],[26,80,2],[70,82,2],[48,40,3]],
        lines: [[0,2],[2,4],[4,6],[1,3],[3,5],[5,7],[2,8],[3,8]] },
      { id: "cma", name: { en: "Canis Major", "zh-hk": "大犬座", "zh-cn": "大犬座" }, hemi: "S", season: "winter",
        hint: { en: "The big dog carrying the brightest star of the night", "zh-hk": "帶住全天最亮嗰粒星嘅大狗", "zh-cn": "带着全天最亮那颗星的大狗" },
        stars: [[46,18,1],[30,30,3],[60,34,3],[52,50,2],[36,66,2],[62,68,2],[30,86,2],[70,86,2]],
        lines: [[0,1],[0,2],[0,3],[3,4],[3,5],[4,6],[5,7]] },
      { id: "cru", name: { en: "Crux (Southern Cross)", "zh-hk": "南十字座", "zh-cn": "南十字座" }, hemi: "S", season: "spring",
        hint: { en: "The tiny cross on half the flags of the southern hemisphere", "zh-hk": "南半球一半國旗上面嗰個小十字", "zh-cn": "南半球一半国旗上的那个小十字" },
        stars: [[50,12,1],[50,84,1],[20,52,2],[78,46,2]],
        lines: [[0,1],[2,3]] },
      { id: "peg", name: { en: "Pegasus", "zh-hk": "飛馬座", "zh-cn": "飞马座" }, hemi: "N", season: "autumn",
        hint: { en: "A flying horse known mostly for its Great Square", "zh-hk": "以「秋季四邊形」聞名嘅飛馬", "zh-cn": "以「秋季四边形」闻名的飞马" },
        stars: [[30,26,2],[72,24,2],[74,64,2],[32,66,2],[14,40,3],[10,18,3],[88,12,3]],
        lines: [[0,1],[1,2],[2,3],[3,0],[0,4],[4,5],[1,6]] },
      { id: "dra", name: { en: "Draco", "zh-hk": "天龍座", "zh-cn": "天龙座" }, hemi: "N", season: "summer",
        hint: { en: "A dragon winding between the two bears", "zh-hk": "喺兩隻熊之間蜿蜒嘅龍", "zh-cn": "在两只熊之间蜿蜒的龙" },
        stars: [[24,14,2],[34,20,2],[30,30,3],[20,24,3],[44,34,3],[56,26,3],[68,34,3],[74,48,3],[66,62,3],[52,70,3],[42,82,2],[26,88,2]],
        lines: [[0,1],[1,2],[2,3],[3,0],[2,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11]] },
      { id: "boo", name: { en: "Boötes", "zh-hk": "牧夫座", "zh-cn": "牧夫座" }, hemi: "N", season: "spring",
        hint: { en: "A kite-shaped herdsman flying orange Arcturus", "zh-hk": "紙鳶形嘅牧人，拖住橙色嘅大角星", "zh-cn": "风筝形的牧人，拖着橙色的大角星" },
        stars: [[50,86,1],[34,60,2],[40,32,3],[54,14,3],[66,30,3],[64,58,2]],
        lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]] },
      { id: "per", name: { en: "Perseus", "zh-hk": "英仙座", "zh-cn": "英仙座" }, hemi: "N", season: "autumn",
        hint: { en: "The hero holding a winking demon star", "zh-hk": "手持「魔星」大陵五嘅英雄", "zh-cn": "手持「魔星」大陵五的英雄" },
        stars: [[52,12,2],[44,30,1],[38,48,2],[30,66,2],[24,84,3],[62,44,2],[70,60,2],[58,28,3]],
        lines: [[0,1],[1,2],[2,3],[3,4],[1,7],[7,5],[5,6]] },
      { id: "crb", name: { en: "Corona Borealis", "zh-hk": "北冕座", "zh-cn": "北冕座" }, hemi: "N", season: "summer",
        hint: { en: "A small crown of seven jewels", "zh-hk": "七粒寶石鑲成嘅小皇冠", "zh-cn": "七颗宝石镶成的小王冠" },
        stars: [[14,40,3],[26,56,3],[42,64,2],[58,64,1],[74,56,3],[84,42,3],[88,26,3]],
        lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]] }
    ]
  };
})();
