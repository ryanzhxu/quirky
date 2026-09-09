/* Riddler — dataset of daily mystery objects for a "20 Questions"-shaped
   reveal-in-6 guessing game. Every clue is a plain, checkable fact about the
   object, written in first person as a riddle line — never a fabricated or
   exaggerated claim (same discipline as data/bluff.js and data/trivia.js).
   clues[0] is the most cryptic; clues[5] is a near-giveaway dictionary-style
   definition that deliberately never states the object's own name (same rule
   stargaze's constellation hints already enforce by test). Objects are
   universal, culture-neutral nouns (natural features, everyday tools) so the
   riddles transcreate cleanly instead of relying on English wordplay. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  window.Quirky.data = window.Quirky.data || {};

  Quirky.data.riddler = [
    {
      id: "volcano",
      name: { en: "Volcano", "zh-tw": "火山", "zh-hk": "火山", "zh-cn": "火山" },
      clues: {
        en: [
          "I can stay silent for centuries, then wake up without warning.",
          "Deep inside me, rock gets so hot it flows instead of breaking.",
          "When I finally erupt, ash can darken the sky for miles around.",
          "I am a mountain, but no one built me by stacking stones.",
          "Glowing melted rock, called lava once it reaches open air, pours from my top.",
          "I am an opening in the Earth's crust that can erupt ash, gas and lava."
        ],
        "zh-tw": [
          "我可以沉默好幾百年，然後毫無預警地甦醒。",
          "在我體內深處，岩石熱到不會碎裂，只會像液體一樣流動。",
          "等我終於爆發，灰燼可能讓方圓幾公里的天空都變暗。",
          "我是一座山，但沒有人是靠堆石頭把我蓋出來的。",
          "發光的熔岩一接觸空氣，就會從我的頂端傾瀉而下。",
          "我是地殼上一個會噴出灰燼、氣體和岩漿的開口。"
        ],
        "zh-hk": [
          "我可以靜靜哋瞓好幾百年，然後毫無先兆咁醒返。",
          "我體內深處嘅岩石熱到唔會爆裂，淨係會好似液體咁樣流動。",
          "我一旦爆發，灰燼可以令周圍成幾公里嘅天空都變暗。",
          "我係一座山，但冇人係靠堆石仔堆返我出嚟嘅。",
          "發光嘅岩漿一接觸到空氣，就會由我個頂噴瀉出嚟。",
          "我係地殼上面一個會噴出灰燼、氣體同岩漿嘅開口。"
        ],
        "zh-cn": [
          "我能沉默好几百年，然后毫无预兆地醒过来。",
          "我体内深处的岩石热到不会破裂，只会像液体一样流动。",
          "我一旦爆发，灰烬能让方圆几公里的天空都变暗。",
          "我是一座山，但没有人是靠堆石头把我堆出来的。",
          "发光的熔岩一接触空气，就会从我的顶部倾泻而下。",
          "我是地壳上一个能喷出灰烬、气体和岩浆的开口。"
        ]
      }
    },
    {
      id: "compass",
      name: { en: "Compass", "zh-tw": "指南針", "zh-hk": "指南針", "zh-cn": "指南针" },
      clues: {
        en: [
          "I have a face, but no eyes, mouth or expression.",
          "Wherever you carry me, I quietly point the same direction.",
          "Sailors trusted me centuries before anyone launched a satellite.",
          "My needle is a tiny magnet, always chasing the Earth's own magnetic pull.",
          "I mark north, south, east and west, but I never step into any of them.",
          "My needle settles to point toward magnetic north wherever you are."
        ],
        "zh-tw": [
          "我有一張臉，但沒有眼睛、嘴巴或表情。",
          "不管你把我帶到哪裡，我都靜靜指向同一個方向。",
          "早在有人發射衛星的好幾百年前，水手就已經信任我。",
          "我的指針是一顆小磁鐵，總是追著地球本身的磁力跑。",
          "我標出東南西北，但我自己從來沒踏進任何一個方向。",
          "我的指針會靜止下來，指向地磁北方。"
        ],
        "zh-hk": [
          "我有塊面，但冇眼、冇嘴、冇表情。",
          "唔理你帶我去邊，我都會靜靜哋指住同一個方向。",
          "未有人發射人造衛星嗰幾百年前，水手就已經信我。",
          "我個指針係一舊細細嘅磁鐵，成日追住地球自己嘅磁力走。",
          "我標住東南西北，但自己從來冇踏過入去任何一個方向。",
          "我個指針會定落嚟，指向地磁北方。"
        ],
        "zh-cn": [
          "我有一张脸，但没有眼睛、嘴巴或表情。",
          "不管你把我带到哪里，我都会安静地指向同一个方向。",
          "早在有人发射卫星的好几百年前，水手就已经信任我了。",
          "我的指针是一块小磁铁，总是追着地球自身的磁力跑。",
          "我标出东南西北，但自己从来没踏进任何一个方向。",
          "我的指针会静止下来，指向地磁北方。"
        ]
      }
    },
    {
      id: "rainbow",
      name: { en: "Rainbow", "zh-tw": "彩虹", "zh-hk": "彩虹", "zh-cn": "彩虹" },
      clues: {
        en: [
          "I appear after tears fall from the sky, but I never cry myself.",
          "You can walk toward me forever and never actually stand under me.",
          "I need both sunlight and water in the air to exist at all.",
          "I always curve the same way, never a straight line.",
          "I show the same order of colours every single time I appear.",
          "Sunlight bending through raindrops splits into red through violet to form me."
        ],
        "zh-tw": [
          "我在天空落下眼淚之後才會出現，但我自己從不哭泣。",
          "你可以一直朝我走去，卻永遠沒辦法真正站到我下面。",
          "我需要陽光，也需要空氣中的水，兩者缺一不可。",
          "我永遠是彎的，從來不是一條直線。",
          "每次出現，我顏色排列的順序都一模一樣。",
          "陽光穿過雨滴彎折，分裂成紅到紫的顏色，構成了我。"
        ],
        "zh-hk": [
          "我要等天空落淚之後先會出現，但我自己從來唔會喊。",
          "你可以一直行去搵我，但永遠都企唔到我下面。",
          "我需要陽光，亦需要空氣入面嘅水分，兩樣缺一唔可。",
          "我永遠都係彎嘅，從來唔係一條直線。",
          "每次出現，我啲顏色嘅排列次序都一模一樣。",
          "陽光穿過雨滴彎折，散開成由紅到紫嘅顏色，砌成咗我。"
        ],
        "zh-cn": [
          "我要等天空落泪之后才会出现，但我自己从不哭。",
          "你可以一直朝我走去，却永远没法真正站到我下面。",
          "我既需要阳光，也需要空气里的水分，两样缺一不可。",
          "我永远是弯的，从来不是一条直线。",
          "每次出现，我颜色排列的顺序都一模一样。",
          "阳光穿过雨滴发生弯折，散开成红到紫的颜色，组成了我。"
        ]
      }
    },
    {
      id: "echo",
      name: { en: "Echo", "zh-tw": "回音", "zh-hk": "回音", "zh-cn": "回声" },
      clues: {
        en: [
          "I repeat what you say, but I have never spoken a word of my own.",
          "You will only ever hear me after you have already spoken.",
          "Canyons, empty halls and mountains are the places I like best.",
          "The right kind of open space makes me answer back clearly.",
          "In an old Greek story, a nymph with my name could only repeat others' words.",
          "The sound that bounces back to you after you shout into a canyon is me."
        ],
        "zh-tw": [
          "我會重複你說的話，但我從來沒說過一句自己的話。",
          "你一定要先開口，才有可能聽到我回應。",
          "峽谷、空盪的大廳和山區，是我最喜歡出現的地方。",
          "空間夠開闊，我才會清楚地回答你。",
          "在古希臘的故事裡，有個和我同名的仙女，只能重複別人說的話。",
          "你朝峽谷大喊之後彈回來的聲音，就是我。"
        ],
        "zh-hk": [
          "我會重複你講嘅嘢，但我從來冇講過一句自己嘅說話。",
          "你要先開口，我先有可能答返你。",
          "峽谷、空蕩蕩嘅大廳同山區，係我最中意出現嘅地方。",
          "空間夠開闊，我先會清楚咁答返你。",
          "喺古希臘嘅故仔入面，有個同我同名嘅仙女，淨係識重複人哋講嘅說話。",
          "你朝住峽谷大嗌之後彈返嚟嘅聲音，就係我。"
        ],
        "zh-cn": [
          "我会重复你说的话，但我从来没说过一句自己的话。",
          "你得先开口，我才有可能回应你。",
          "峡谷、空荡荡的大厅和山区，是我最喜欢出现的地方。",
          "空间够开阔，我才会清楚地回答你。",
          "在古希腊的故事里，有个和我同名的仙女，只能重复别人说过的话。",
          "你朝峡谷大喊之后弹回来的声音，就是我。"
        ]
      }
    },
    {
      id: "glacier",
      name: { en: "Glacier", "zh-tw": "冰河", "zh-hk": "冰川", "zh-cn": "冰川" },
      clues: {
        en: [
          "I move so slowly that you would need months, not minutes, to see me travel.",
          "I was born from snow that never got the chance to melt away.",
          "Some of the water sealed inside me fell as snow thousands of years ago.",
          "I can carve valleys into solid rock just by pressing down for long enough.",
          "As the climate warms, most of my kind are shrinking around the world.",
          "I am a slow-moving mass of compacted snow and ice, built up over centuries."
        ],
        "zh-tw": [
          "我移動得非常慢，你得花上好幾個月，而不是幾分鐘，才能看出我在動。",
          "我是由一直沒機會融化的雪誕生的。",
          "我體內封存的水，有些是好幾千年前落下的雪。",
          "只要壓得夠久，我就能在堅硬的岩石上刻出山谷。",
          "隨著氣候變暖，全世界大多數的我都在縮小。",
          "我是一大片緩慢移動、被壓實的雪和冰，經過好幾個世紀累積而成。"
        ],
        "zh-hk": [
          "我郁得非常慢，你要用幾個月，而唔係幾分鐘，先睇得出我喺度郁緊。",
          "我係由一直冇機會融化嘅雪誕生出嚟嘅。",
          "我體內封住嘅水，有啲係幾千年前落嘅雪。",
          "淨係要壓得夠耐，我就可以喺堅硬嘅岩石度刻出山谷。",
          "隨住氣候變暖，而家全世界大部分嘅我都喺度縮緊。",
          "我係一大片緩慢移動、俾人壓實咗嘅雪同冰，經過好幾個世紀積埋而成。"
        ],
        "zh-cn": [
          "我移动得非常慢，你得花上好几个月，而不是几分钟，才能看出我在动。",
          "我是由一直没机会融化的雪诞生的。",
          "我体内封存的水，有些是几千年前落下的雪。",
          "只要压得够久，我就能在坚硬的岩石上刻出山谷。",
          "随着气候变暖，全世界大多数的我都在缩小。",
          "我是一大片缓慢移动、被压实的雪和冰，经过好几个世纪累积而成。"
        ]
      }
    },
    {
      id: "beehive",
      name: { en: "Beehive", "zh-tw": "蜂巢", "zh-hk": "蜂巢", "zh-cn": "蜂巢" },
      clues: {
        en: [
          "Thousands of us live together, and most of us never travel far from home.",
          "Inside me, every room is the same six-sided shape, repeated over and over.",
          "One resident lays nearly every egg; the rest spend their lives working.",
          "I hold something sweet that humans have harvested for thousands of years.",
          "My walls are built from wax the residents make from their own bodies.",
          "I am the wax structure of six-sided cells where bees live and store honey."
        ],
        "zh-tw": [
          "我們數千個住在一起，大多數一輩子都不會離家太遠。",
          "我裡面的每個房間都是同樣的六角形，一個接一個重複著。",
          "只有一位住戶負責產下幾乎所有的卵，其他人一輩子都在工作。",
          "我裡面裝著人類已經採集了幾千年的甜食。",
          "我的牆是住戶用自己身體分泌的蠟蓋出來的。",
          "我是蜜蜂居住、儲存蜂蜜的六角形蠟造結構。"
        ],
        "zh-hk": [
          "我哋成千上萬一齊住，大部分一世都唔會離開屋企太遠。",
          "我入面每間房都係同一個六角形，一個接一個咁重複。",
          "淨係得一個住客負責生幾乎所有嘅卵，其他個個一世都喺度做嘢。",
          "我入面裝住人類已經採咗幾千年嘅甜嘢。",
          "我啲牆係住客用自己身體分泌嘅蠟起返嚟嘅。",
          "我係蜜蜂用嚟住同埋儲蜜糖嘅六角形蠟造結構。"
        ],
        "zh-cn": [
          "我们成千上万住在一起，大多数一辈子都不会离家太远。",
          "我里面的每个房间都是同样的六边形，一个接一个重复着。",
          "只有一位住户负责产下几乎所有的卵，其他成员一辈子都在工作。",
          "我里面装着人类已经采集了几千年的甜食。",
          "我的墙是住户用自己身体分泌的蜡建成的。",
          "我是蜜蜂居住、储存蜂蜜的六边形蜡造结构。"
        ]
      }
    },
    {
      id: "boomerang",
      name: { en: "Boomerang", "zh-tw": "迴力鏢", "zh-hk": "迴力鏢", "zh-cn": "回旋镖" },
      clues: {
        en: [
          "Throw me away, and if you do it right, I come straight back to you.",
          "My curved shape makes me spin as I cut through the air.",
          "I was used for hunting long before I became a toy.",
          "Not every one of my kind returns — only the ones shaped just right.",
          "Indigenous Australians are famous for mastering how to throw me.",
          "I am a curved, flat throwing tool shaped to spin back to the thrower."
        ],
        "zh-tw": [
          "把我丟出去，如果你丟對了，我會直接飛回你手上。",
          "我彎曲的形狀讓我劃過空氣時不斷旋轉。",
          "我很早以前是拿來打獵的工具，後來才變成玩具。",
          "不是每一支我這種東西都會飛回來，只有形狀對的才行。",
          "澳洲原住民以精通丟我的技巧聞名。",
          "我是一種彎曲扁平、丟出去能旋轉飛回投擲者手中的工具。"
        ],
        "zh-hk": [
          "掟我出去，如果你掟得啱，我就會直接飛返你手度。",
          "我彎彎哋嘅形狀令我喺空中飛嘅時候一路轉緊圈。",
          "我好早以前係用嚟打獵嘅工具，後尾先變成玩具。",
          "唔係支支我呢種嘢都會飛返嚟，淨係形狀啱先得。",
          "澳洲原住民以精通掟我聞名於世。",
          "我係一種彎彎哋扁扁哋、掟出去識轉返嚟嘅工具。"
        ],
        "zh-cn": [
          "把我扔出去，如果你扔得对，我会直接飞回你手上。",
          "我弯曲的形状让我划过空气时不断旋转。",
          "我很早以前是用来打猎的工具，后来才变成玩具。",
          "不是每一支我这种东西都能飞回来，只有形状对的才行。",
          "澳大利亚原住民以精通投掷我的技巧闻名。",
          "我是一种弯曲扁平、扔出去能旋转飞回投掷者手中的工具。"
        ]
      }
    },
    {
      id: "lighthouse",
      name: { en: "Lighthouse", "zh-tw": "燈塔", "zh-hk": "燈塔", "zh-cn": "灯塔" },
      clues: {
        en: [
          "I stay lit all night so that others can find their way safely.",
          "I stand where land meets water, usually somewhere quite lonely.",
          "Long before radio or GPS, ships trusted my light alone.",
          "My light doesn't just glow — it sweeps around and around.",
          "One of the most famous of my kind once stood in ancient Alexandria.",
          "I am a tower with a rotating light, built to warn ships away from rocky coasts."
        ],
        "zh-tw": [
          "我整晚都亮著，好讓別人可以安全地找到路。",
          "我站在陸地和海水交界的地方，通常相當偏僻。",
          "早在有無線電或衛星導航之前，船隻只靠我的燈光就能信任。",
          "我的燈光不只是亮著而已，還會不停轉圈掃過四周。",
          "我這一族最有名的一座，曾經矗立在古代的亞歷山卓。",
          "我是一座裝有旋轉燈光的塔，用來警告船隻遠離多岩石的海岸。"
        ],
        "zh-hk": [
          "我成晚都亮住，等其他人可以安全咁搵到路。",
          "我企喺陸地同海水交界嘅地方，通常都幾偏僻。",
          "未有無線電或者衛星導航嗰陣，船隻淨係靠我盞燈已經信得過。",
          "我盞燈唔止亮住咁簡單，仲會不停轉圈掃過四周。",
          "我呢一族最出名嘅一座，以前就企喺古代嘅亞歷山卓。",
          "我係一座裝住轉動燈光嘅塔，用嚟提醒船隻遠離多岩石嘅海岸。"
        ],
        "zh-cn": [
          "我整晚都亮着，好让别人能安全地找到路。",
          "我立在陆地和海水交界的地方，通常相当偏僻。",
          "早在有无线电或卫星导航之前，船只只靠我的灯光就能信任。",
          "我的灯光不只是亮着而已，还会不停转圈扫过四周。",
          "我这一族最有名的一座，曾经矗立在古代的亚历山大城。",
          "我是一座装有旋转灯光的塔，用来警告船只远离多岩石的海岸。"
        ]
      }
    }
  ];
})();
