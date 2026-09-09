/* Quirky dataset — Firstline (guess the work from its real opening line).
   10 famous, verified-verbatim opening lines — 8 books + 2 speeches, all
   public domain (pre-1930 works, or a US federal speech, which the
   government never copyrights) so quoting them in full raises no rights
   question at all. Every `line` was checked against a primary/authoritative
   source (Gutenberg text, a historical-archive transcript, or multiple
   independent quote sites agreeing verbatim) before being typed in here —
   see the campaign's PROGRESS.md entry for the exact sources checked. A
   trailing "…" marks a line intentionally trimmed mid-sentence; every other
   line is quoted complete.

   Locale design, deliberately different from GAME_IDEAS.md's original
   suggestion of a SEPARATE Chinese-classics pool: `line` is the one real,
   fixed source text and is shown UNTRANSLATED in every locale, the same way
   babel shows one real phrase in a mystery language to every viewer
   regardless of UI language (see apps/babel/app.js). Re-translating a
   canonical English/American opening line into Chinese would mean shipping
   either a fresh, uncredited retranslation (an invented fact dressed as a
   quotation) or a specific published translator's exact wording, which
   varies edition to edition and is much harder to verify to the letter than
   the English original. Only `title`/`author` (proper nouns with ordinary,
   well-established Chinese renderings) and the surrounding app chrome are
   transcreated per locale — that keeps every locale's game 100% factually
   solid at the cost of the puzzle text itself not being in the reader's own
   script. A follow-up pass could add a genuinely separate Chinese-classics
   pool as its own opt-in mode; this pilot does not attempt that. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.firstline = {
    categories: {
      book: { en: "Book", "zh-tw": "書", "zh-hk": "書", "zh-cn": "书" },
      speech: { en: "Speech", "zh-tw": "演說", "zh-hk": "演講", "zh-cn": "演讲" }
    },
    genres: {
      adventure: { en: "Adventure novel", "zh-tw": "冒險小說", "zh-hk": "冒險小說", "zh-cn": "冒险小说" },
      historical: { en: "Historical novel", "zh-tw": "歷史小說", "zh-hk": "歷史小說", "zh-cn": "历史小说" },
      manners: { en: "Novel of manners", "zh-tw": "世情小說", "zh-hk": "世情小說", "zh-cn": "世情小说" },
      tragedy: { en: "Tragic novel", "zh-tw": "悲劇小說", "zh-hk": "悲劇小說", "zh-cn": "悲剧小说" },
      fantasyKids: { en: "Children's fantasy", "zh-tw": "兒童奇幻小說", "zh-hk": "兒童奇幻小說", "zh-cn": "儿童奇幻小说" },
      crime: { en: "Crime novel", "zh-tw": "犯罪小說", "zh-hk": "犯罪小說", "zh-cn": "犯罪小说" },
      memorial: { en: "War memorial address", "zh-tw": "戰爭紀念演說", "zh-hk": "戰爭紀念演講", "zh-cn": "战争纪念演讲" },
      warDeclaration: { en: "War declaration speech", "zh-tw": "宣戰演說", "zh-hk": "宣戰演講", "zh-cn": "宣战演讲" }
    },
    list: [
      {
        id: "moby-dick", category: "book", genre: "adventure", year: 1851,
        line: "Call me Ishmael.",
        blanks: ["Ishmael"],
        title: { en: "Moby-Dick", "zh-tw": "白鯨記", "zh-hk": "白鯨記", "zh-cn": "白鲸记" },
        author: { en: "Herman Melville", "zh-tw": "赫爾曼·梅爾維爾", "zh-hk": "赫爾曼·梅爾維爾", "zh-cn": "赫尔曼·梅尔维尔" }
      },
      {
        id: "tale-of-two-cities", category: "book", genre: "historical", year: 1859,
        line: "It was the best of times, it was the worst of times…",
        blanks: [],
        title: { en: "A Tale of Two Cities", "zh-tw": "雙城記", "zh-hk": "雙城記", "zh-cn": "双城记" },
        author: { en: "Charles Dickens", "zh-tw": "查爾斯·狄更斯", "zh-hk": "查爾斯·狄更斯", "zh-cn": "查尔斯·狄更斯" }
      },
      {
        id: "pride-and-prejudice", category: "book", genre: "manners", year: 1813,
        line: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
        blanks: [],
        title: { en: "Pride and Prejudice", "zh-tw": "傲慢與偏見", "zh-hk": "傲慢與偏見", "zh-cn": "傲慢与偏见" },
        author: { en: "Jane Austen", "zh-tw": "珍·奧斯汀", "zh-hk": "珍·奧斯汀", "zh-cn": "简·奥斯汀" }
      },
      {
        id: "anna-karenina", category: "book", genre: "tragedy", year: 1877,
        line: "Happy families are all alike; every unhappy family is unhappy in its own way.",
        blanks: [],
        title: { en: "Anna Karenina", "zh-tw": "安娜·卡列尼娜", "zh-hk": "安娜·卡列尼娜", "zh-cn": "安娜·卡列尼娜" },
        author: { en: "Leo Tolstoy", "zh-tw": "列夫·托爾斯泰", "zh-hk": "列夫·托爾斯泰", "zh-cn": "列夫·托尔斯泰" }
      },
      {
        id: "alice-in-wonderland", category: "book", genre: "fantasyKids", year: 1865,
        line: "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do…",
        blanks: ["Alice"],
        title: { en: "Alice's Adventures in Wonderland", "zh-tw": "愛麗絲夢遊仙境", "zh-hk": "愛麗絲夢遊仙境", "zh-cn": "爱丽丝梦游仙境" },
        author: { en: "Lewis Carroll", "zh-tw": "路易斯·卡羅爾", "zh-hk": "路易斯·卡羅爾", "zh-cn": "刘易斯·卡罗尔" }
      },
      {
        id: "wizard-of-oz", category: "book", genre: "fantasyKids", year: 1900,
        line: "Dorothy lived in the midst of the great Kansas prairies, with Uncle Henry, who was a farmer, and Aunt Em, who was the farmer's wife.",
        blanks: ["Dorothy", "Kansas"],
        title: { en: "The Wonderful Wizard of Oz", "zh-tw": "綠野仙蹤", "zh-hk": "綠野仙蹤", "zh-cn": "绿野仙踪" },
        author: { en: "L. Frank Baum", "zh-tw": "萊曼·法蘭克·鮑姆", "zh-hk": "萊曼·法蘭克·鮑姆", "zh-cn": "莱曼·弗兰克·鲍姆" }
      },
      {
        id: "peter-pan", category: "book", genre: "fantasyKids", year: 1911,
        line: "All children, except one, grow up.",
        blanks: [],
        title: { en: "Peter Pan", "zh-tw": "彼得潘", "zh-hk": "彼得潘", "zh-cn": "彼得·潘" },
        author: { en: "J.M. Barrie", "zh-tw": "J·M·巴利", "zh-hk": "J·M·巴利", "zh-cn": "J·M·巴里" }
      },
      {
        id: "paul-clifford", category: "book", genre: "crime", year: 1830,
        line: "It was a dark and stormy night; the rain fell in torrents…",
        blanks: [],
        title: { en: "Paul Clifford", "zh-tw": "保羅·克利福德", "zh-hk": "保羅·克利福德", "zh-cn": "保罗·克利福德" },
        author: { en: "Edward Bulwer-Lytton", "zh-tw": "愛德華·布爾沃-利頓", "zh-hk": "愛德華·布爾沃-利頓", "zh-cn": "爱德华·布尔沃-利顿" }
      },
      {
        id: "gettysburg-address", category: "speech", genre: "memorial", year: 1863,
        line: "Four score and seven years ago our fathers brought forth on this continent a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.",
        blanks: [],
        title: { en: "The Gettysburg Address", "zh-tw": "蓋茲堡演說", "zh-hk": "蓋茲堡演說", "zh-cn": "葛底斯堡演说" },
        author: { en: "Abraham Lincoln", "zh-tw": "亞伯拉罕·林肯", "zh-hk": "亞伯拉罕·林肯", "zh-cn": "亚伯拉罕·林肯" }
      },
      {
        id: "day-of-infamy", category: "speech", genre: "warDeclaration", year: 1941,
        line: "Yesterday, December 7th, 1941—a date which will live in infamy—the United States of America was suddenly and deliberately attacked…",
        blanks: ["December 7th, 1941"],
        title: { en: "The Day of Infamy Speech", "zh-tw": "國恥演說", "zh-hk": "國恥演說", "zh-cn": "国耻演说" },
        author: { en: "Franklin D. Roosevelt", "zh-tw": "富蘭克林·羅斯福", "zh-hk": "富蘭克林·羅斯福", "zh-cn": "富兰克林·罗斯福" }
      }
    ]
  };
})();
