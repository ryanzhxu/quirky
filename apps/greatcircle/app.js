/* Great Circle — the daily airport guessing game.
   One deterministic mystery airport per day (from a curated famous-hub pool);
   guesses come from the full ~330-airport dataset with autocomplete. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, geo = Quirky.geo, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Great Circle", accent: "#38bdf8" });

  var APP_ID = "greatcircle";
  var MAX_GUESSES = 6;

  // Airports as objects.
  var airports = Quirky.data.airports.map(function (a) {
    return { iata: a[0], name: a[1], city: a[2], country: a[3], lat: a[4], lon: a[5] };
  });
  var byIata = {};
  airports.forEach(function (a) { byIata[a.iata] = a; });

  // ---- 3D globe (vendored globe.gl) — rotates to each guess, heat pins, ------
  // directional arcs toward the mystery airport; flies to the answer at the end.
  // Land/water are drawn as programmatic country polygons (light land, dark
  // ocean) rather than a baked texture, so contrast is exact and tunable.
  var world = null;
  (function initGlobe() {
    var elg = document.getElementById("globe");
    if (!elg || typeof Globe === "undefined") return;
    try {
      var size = Math.min(elg.clientWidth || 320, 440);
      world = Globe()(elg)
        .backgroundColor("rgba(0,0,0,0)")
        .showAtmosphere(true).atmosphereColor("#38bdf8").atmosphereAltitude(0.16)
        .width(size).height(size)
        .polygonsData(Quirky.data.globeCountries || [])
        .polygonCapColor(function () { return "#e7e2d2"; })
        .polygonSideColor(function () { return "rgba(8,14,26,0.55)"; })
        .polygonStrokeColor(function () { return "#0a1220"; })
        .polygonAltitude(0.006)
        .pointLat("lat").pointLng("lon").pointColor("color").pointAltitude(0.03).pointRadius("r").pointLabel("label")
        .arcStartLat("sLat").arcStartLng("sLng").arcEndLat("eLat").arcEndLng("eLng")
        .arcColor("color").arcStroke(0.7).arcAltitude(0.2)
        .arcDashLength(0.5).arcDashGap(0.25).arcDashAnimateTime(1600)
        .ringLat("lat").ringLng("lon")
        .ringColor(function () { return function (t) { return "rgba(251,191,36," + (1 - t).toFixed(2) + ")"; }; })
        .ringMaxRadius(6).ringPropagationSpeed(3).ringRepeatPeriod(800)
        .htmlLat("lat").htmlLng("lon").htmlAltitude(0.02)
        .htmlElement(function (d) {
          var outer = document.createElement("div");
          outer.className = "gc-arrow-wrap";
          var inner = document.createElement("div");
          inner.className = "gc-arrow";
          inner.style.color = d.color;
          inner.style.transform = "rotate(" + d.bearing + "deg)";
          outer.appendChild(inner);
          return outer;
        });
      try { world.globeMaterial().color.set("#0a1220"); } catch (e2) { /* flat-color fallback skipped */ }
      var c = world.controls();
      c.autoRotate = true; c.autoRotateSpeed = 0.5;
      window.addEventListener("resize", function () {
        var s = Math.min(elg.clientWidth || 320, 440); world.width(s).height(s);
      });
    } catch (e) { world = null; }
  })();

  function heatColor(km) {
    return km < 500 ? "#22c55e" : km < 1500 ? "#84cc16" : km < 3500 ? "#eab308" : km < 7000 ? "#f97316" : "#ef4444";
  }
  function destPoint(lat, lon, brng, distKm) {
    var R = 6371, d = Math.min(distKm, 2200) / R, b = brng * Math.PI / 180;
    var la1 = lat * Math.PI / 180, lo1 = lon * Math.PI / 180;
    var la2 = Math.asin(Math.sin(la1) * Math.cos(d) + Math.cos(la1) * Math.sin(d) * Math.cos(b));
    var lo2 = lo1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la1), Math.cos(d) - Math.sin(la1) * Math.sin(la2));
    return { lat: la2 * 180 / Math.PI, lon: ((lo2 * 180 / Math.PI + 540) % 360) - 180 };
  }
  function updateGlobe() {
    if (!world) return;
    var pts = state.guesses.map(function (iata) {
      var g = guessInfo(byIata[iata]);
      return { lat: g.airport.lat, lon: g.airport.lon, color: g.hit ? "#fbbf24" : heatColor(g.km), r: g.hit ? 0.8 : 0.45, label: g.airport.iata };
    });
    var arcs = [], arrows = [];
    world.ringsData([]);
    var note = document.getElementById("globe-note");
    if (state.done) {
      if (!state.won) pts.push({ lat: target.lat, lon: target.lon, color: "#fbbf24", r: 0.9, label: target.iata });
      var last = byIata[state.guesses[state.guesses.length - 1]];
      arcs = [{ sLat: last.lat, sLng: last.lon, eLat: target.lat, eLng: target.lon, color: ["#38bdf8", "#fbbf24"] }];
      world.ringsData([{ lat: target.lat, lon: target.lon }]);   // gold bloom at the answer
      world.controls().autoRotate = false;
      world.pointOfView({ lat: target.lat, lng: target.lon, altitude: 1.9 }, 1000);
      if (note) note.classList.add("hidden");
    } else if (state.guesses.length) {
      arcs = state.guesses.map(function (iata) {
        var g = guessInfo(byIata[iata]);
        var dp = destPoint(g.airport.lat, g.airport.lon, g.bearing, g.km);
        return { sLat: g.airport.lat, sLng: g.airport.lon, eLat: dp.lat, eLng: dp.lon, color: heatColor(g.km) };
      });
      // Arrowheads at each arc's landing point, rotated to the guess's compass
      // bearing — this point marks DIRECTION + capped distance, not a place,
      // which the arc's random-looking endpoint used to imply on its own.
      arrows = state.guesses.map(function (iata) {
        var g = guessInfo(byIata[iata]);
        var dp = destPoint(g.airport.lat, g.airport.lon, g.bearing, g.km);
        return { lat: dp.lat, lon: dp.lon, bearing: g.bearing, color: heatColor(g.km) };
      });
      var lg = byIata[state.guesses[state.guesses.length - 1]];
      world.controls().autoRotate = false;
      world.pointOfView({ lat: lg.lat, lng: lg.lon, altitude: 1.9 }, 900);
      if (note) note.classList.remove("hidden");
    } else if (note) {
      note.classList.add("hidden");
    }
    world.pointsData(pts).arcsData(arcs).htmlElementsData(arrows);
  }

  // Curated daily-answer pool: hubs most players can reasonably find.
  var POOL = ["ATL","LAX","ORD","DFW","DEN","JFK","SFO","SEA","LAS","MCO","MIA","IAH","BOS","HNL","ANC","YYZ","YVR","YUL","YYC","MEX","CUN","PTY","SJU","HAV","GRU","GIG","EZE","SCL","LIM","BOG","UIO","LHR","LGW","MAN","EDI","DUB","CDG","ORY","NCE","FRA","MUC","BER","AMS","BRU","ZRH","GVA","VIE","MAD","BCN","PMI","LIS","OPO","FCO","MXP","VCE","NAP","ATH","CPH","ARN","OSL","HEL","KEF","WAW","PRG","BUD","OTP","BEG","ZAG","DBV","IST","SAW","AYT","SVO","LED","KBP","RIX","TLL","VNO","MLA","DXB","AUH","DOH","RUH","JED","KWI","BAH","MCT","TLV","AMM","CAI","CMN","RAK","TUN","LOS","ACC","NBO","ADD","EBB","KGL","JNB","CPT","DUR","MRU","SEZ","NRT","HND","KIX","CTS","FUK","OKA","ICN","GMP","PUS","CJU","PEK","PKX","PVG","CAN","SZX","CTU","HKG","TPE","SIN","KUL","CGK","DPS","BKK","DMK","HKT","SGN","HAN","MNL","CEB","DEL","BOM","BLR","MAA","HYD","MLE","KTM","CMB","DAC","KHI","TAS","ALA","TBS","GYD","SYD","MEL","BNE","PER","ADL","CNS","AKL","WLG","CHC","ZQN","NAN","PPT","GUM"]
    .map(function (code) { return byIata[code]; })
    .filter(Boolean);

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  var FACTS_L = {
    en: {
      ATL: "The world's busiest airport by passengers almost every year since 1998.",
      LHR: "Europe's busiest hub — its two runways run at over 98% capacity.",
      HND: "One of the most punctual major airports on Earth.",
      SIN: "Home to a 40-metre indoor waterfall (the Rain Vortex at Jewel).",
      DXB: "The world's busiest airport for international passengers.",
      KEF: "Most transatlantic Icelandair flights connect through this lava-field airport.",
      HNL: "Runs an open-air terminal — you smell the ocean at the gate.",
      ANC: "A top-5 cargo hub worldwide thanks to its position between Asia and the US.",
      KIX: "Built entirely on an artificial island in Osaka Bay.",
      HKG: "Also built on reclaimed land — replacing the famously hair-raising Kai Tak.",
      ZQN: "One of the most scenic approaches in aviation, between mountain ranges.",
      PBH: "So challenging only a few dozen pilots are certified to land there.",
      MLE: "Sits on its own island — the runway starts and ends at the sea.",
      CDG: "France's biggest airport, named after the general who never flew from it.",
      AMS: "Lies about 4 metres below sea level — 'Schiphol' means ship's grave.",
      DEN: "Covers more land area than the city of San Francisco.",
      IST: "Opened in 2018 and designed to become the world's largest hub.",
      NRT: "Serves Tokyo from 60 km away — farmers famously contested its land for decades.",
      SYD: "Australia's oldest continuously operating commercial airport (since 1920).",
      GIG: "Gateway to Rio, with Sugarloaf visible on approach.",
      CPT: "Approach views of Table Mountain make window seats a competition.",
      DOH: "Home of the giant yellow teddy-bear lamp sculpture in its terminal.",
      ICN: "Regularly rated among the best airports in the world for service.",
      MAD: "Terminal 4's wavy bamboo roof is an architecture-award magnet.",
      JFK: "The TWA Flight Center here is now a retro 1960s hotel.",
      SFO: "Has an on-site museum program accredited like a real museum.",
      LAS: "Slot machines greet you at the gates.",
      VCE: "Water taxis, not cars, are the classic ride from this airport.",
      NAN: "Fiji's gateway — arrivals get live island music in the terminal.",
      GRU: "South America's busiest airport.",
      JNB: "Africa's busiest airport, at 1,700 m elevation.",
      BKK: "Its name, Suvarnabhumi, means 'Land of Gold'.",
      PPT: "Arrivals are greeted with flowers and ukulele bands.",
      CTS: "Connected to Sapporo — famous for a full ramen alley inside the terminal."
    },
    "zh-hk": {
      ATL: "由 1998 年開始，呢度年年都係全球載客量最多嘅機場，勁到冇朋友。",
      LHR: "Heathrow 係歐洲最忙嘅樞紐——兩條跑道用到成 98% 滿，飛機根本冇停過。",
      HND: "全球最準時嘅大型機場之一，班機基本上唔會遲到。",
      SIN: "Changi 嘅 Jewel 商場入面有個 40 米高嘅室內瀑布（Rain Vortex），落機即刻打卡。",
      DXB: "全球國際旅客量最多嘅機場，成日都係萬人空巷咁多人。",
      KEF: "大部分 Icelandair 嘅跨大西洋航班都要經呢個起喺熔岩地上嘅機場轉機。",
      HNL: "呢度嘅航站樓係露天㗎，喺登機閘口都聞到海水味。",
      ANC: "得天獨厚企喺亞洲同美國中間，令佢成為全球頭五大貨運樞紐。",
      KIX: "成個機場都係喺大阪灣度填海起出嚟嘅人工島。",
      HKG: "同樣係填海起嘅——取代咗當年令人心跳加速嘅啟德機場。",
      ZQN: "飛機喺兩座山脈之間降落，係全球最靚嘅其中一個進場畫面。",
      PBH: "呢度降落難度爆表，全球得幾十個機師有牌照可以降落。",
      MLE: "自成一個島，跑道兩頭都直接接埋大海。",
      CDG: "法國最大機場，命名自一位將軍——不過佢從未喺呢度搭過飛機。",
      AMS: "位置比海平面低成 4 米——「Schiphol」呢個名意思係「沉船之墓」。",
      DEN: "佔地面積仲大過成個三藩市市區。",
      IST: "2018 年開幕，目標係做全球最大嘅航空樞紐。",
      NRT: "距離東京市中心 60 公里，當年為咗徵地仲同農民打咗幾十年官司。",
      SYD: "澳洲歷史最悠久、由 1920 年一路運作到而家嘅商業機場。",
      GIG: "去里約嘅門戶，降落時仲睇到麵包山。",
      CPT: "降落時可以望到桌山，靠窗個位分分鐘要爭。",
      DOH: "航站樓入面有座巨型黃色泰迪熊燈飾雕塑，成為地標打卡位。",
      ICN: "服務質素長年都上全球最佳機場榜。",
      MAD: "四號航站樓嗰個波浪形竹製屋頂靚到攞盡建築獎。",
      JFK: "以前嘅 TWA Flight Center 而家已經變咗一間 1960 年代復古風格酒店。",
      SFO: "機場入面有個獲認證嘅博物館項目，同真正博物館一樣正經。",
      LAS: "一落機喺閘口就見到老虎機迎接你。",
      VCE: "由呢個機場出市區，正宗玩法係搭水上的士，唔係搭車。",
      NAN: "斐濟嘅門戶——落機仲有現場島嶼音樂喺航站樓迎接你。",
      GRU: "南美洲最繁忙嘅機場。",
      JNB: "非洲最繁忙嘅機場，海拔高達 1,700 米。",
      BKK: "佢個名 Suvarnabhumi，意思係「黃金之地」。",
      PPT: "落機有花環同尤克里里樂隊迎接你，度假感即刻爆棚。",
      CTS: "連接札幌——航站樓入面仲有成條拉麵橫丁，超出名。"
    },
    "zh-cn": {
      ATL: "从 1998 年起，这里几乎年年都是全球客运量最高的机场，稳坐第一。",
      LHR: "Heathrow 是欧洲最繁忙的枢纽——两条跑道使用率超过 98%，飞机几乎没停过。",
      HND: "全球最准时的大型机场之一，航班基本不会晚点。",
      SIN: "Changi 的 Jewel 商场里有座 40 米高的室内瀑布（Rain Vortex），下飞机就能打卡。",
      DXB: "全球国际旅客量最多的机场，永远人山人海。",
      KEF: "大部分 Icelandair 的跨大西洋航班都要经由这个建在熔岩地上的机场中转。",
      HNL: "这里的航站楼是露天的，在登机口就能闻到海水味。",
      ANC: "地处亚洲和美国中间的绝佳位置，让它成为全球前五大货运枢纽。",
      KIX: "整座机场都建在大阪湾填海造出来的人工岛上。",
      HKG: "同样是填海而建——取代了当年让人心跳加速的启德机场。",
      ZQN: "飞机在两座山脉之间降落，是全球最美的进场画面之一。",
      PBH: "这里的降落难度爆表，全球只有几十名机师获认证可以降落。",
      MLE: "自成一岛，跑道两端都直接连着大海。",
      CDG: "法国最大的机场，以一位将军命名——不过他从未在这里坐过飞机。",
      AMS: "地势比海平面低约 4 米——「Schiphol」这个名字的意思是「沉船之墓」。",
      DEN: "占地面积比整个旧金山市区还大。",
      IST: "2018 年开幕，目标是成为全球最大的航空枢纽。",
      NRT: "距离东京市中心 60 公里，当年为了征地跟农民打了几十年官司，非常出名。",
      SYD: "澳大利亚历史最悠久、自 1920 年起持续运营至今的商业机场。",
      GIG: "通往里约的门户，降落时还能看到糖面包山。",
      CPT: "降落时能看到桌山，靠窗座位常常一位难求。",
      DOH: "航站楼里有座巨型黄色泰迪熊灯饰雕塑，是热门打卡地标。",
      ICN: "服务质量常年位列全球最佳机场榜单。",
      MAD: "四号航站楼那波浪形竹制屋顶美到拿遍建筑奖。",
      JFK: "以前的 TWA Flight Center 现在已经变成一家 1960 年代复古风格的酒店。",
      SFO: "机场内设有获认证的博物馆项目，跟真正的博物馆一样正规。",
      LAS: "一下飞机在登机口就有老虎机迎接你。",
      VCE: "从这个机场进城的经典玩法是坐水上出租车，不是坐车。",
      NAN: "斐济的门户——下飞机在航站楼还有现场岛屿音乐迎接你。",
      GRU: "南美洲最繁忙的机场。",
      JNB: "非洲最繁忙的机场，海拔高达 1,700 米。",
      BKK: "它的名字 Suvarnabhumi，意思是「黄金之地」。",
      PPT: "下飞机有花环和尤克里里乐队迎接，度假气氛瞬间拉满。",
      CTS: "连接札幌——航站楼里还有一整条拉面横丁，非常出名。"
    }
  };

  // ---- Daily target + state ------------------------------------------------
  var link = Quirky.link.resolve(POOL, "greatcircle");
  var target = link.item;
  if (link.shared) Quirky.link.strip();
  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("gc:state", null);
  // Saved state is keyed on the date, but a shared link can hand you a
  // DIFFERENT puzzle on a day you have already played your own. Without the
  // index in the key you inherit that game's guesses, or land straight on a
  // finished screen for a puzzle you never saw.
  if (!state || state.date !== todayKey || state.idx !== link.idx) {
    state = { date: todayKey, idx: link.idx, guesses: [], done: false, won: false };
  }


  // ---- Autocomplete -----------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    var starts = [], contains = [];
    airports.forEach(function (a) {
      if (state.guesses.indexOf(a.iata) !== -1) return;
      var hay = (a.iata + " " + a.name + " " + a.city + " " + a.country).toLowerCase();
      if (a.iata.toLowerCase() === lq || a.city.toLowerCase().indexOf(lq) === 0) starts.push(a);
      else if (hay.indexOf(lq) !== -1) contains.push(a);
    });
    return starts.concat(contains).map(function (a) {
      return { label: a.iata + " · " + a.name, sub: a.city + ", " + a.country, value: a };
    });
  }, function (item) {
    input.value = "";
    makeGuess(item.value);
  });

  // ---- Game logic ---------------------------------------------------------------
  function guessInfo(a) {
    var km = geo.distanceKm(a.lat, a.lon, target.lat, target.lon);
    return {
      airport: a,
      km: Math.round(km),
      bearing: geo.bearingDeg(a.lat, a.lon, target.lat, target.lon),
      pct: geo.proximityPct(km),
      hit: a.iata === target.iata,
      sameCountry: a.country === target.country
    };
  }

  function makeGuess(a) {
    if (state.done || state.guesses.indexOf(a.iata) !== -1) return;
    state.guesses.push(a.iata);
    var g = guessInfo(a);
    if (g.hit) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("gc:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("gc_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering -------------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("gc.puzzleNo").replace("{n}", link.day);
    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (iata) {
      var g = guessInfo(byIata[iata]);
      var row = el("div", { class: "guess-row" + (g.hit ? " win" : "") }, [
        el("span", { class: "who" }, [
          el("span", { class: "code", text: g.airport.iata }),
          el("span", { text: g.airport.name }),
          el("span", { class: "place", text: g.airport.city + ", " + g.airport.country })
        ]),
        el("span", { class: "dist", text: g.hit ? "🎯" : g.km.toLocaleString() + " km" }),
        el("span", { class: "dir", "aria-label": g.hit ? t("dir.correct") : t("dir.toward").replace("{d}", t("dir." + geo.bearingToDir(g.bearing))), text: g.hit ? "✅" : geo.bearingToArrow(g.bearing) }),
        el("span", { class: "pct", text: g.pct + "%" })
      ]);
      if (!g.hit && g.sameCountry) {
        row.appendChild(el("span", { class: "same-country", text: t("gc.sameCountry") }));
      }
      list.appendChild(row);
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("gc.guess") + " " + (i + 1) }));
    }
    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;
    updateGlobe();
    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🎉" : "🛬";
    document.getElementById("end-title").textContent = state.won
      ? t("gc.won").replace("{n}", state.guesses.length)
      : t("gc.wasIt") + " " + target.iata + " — " + target.name;
    document.getElementById("end-fact").textContent =
      target.iata + " · " + target.name + " " + t("gc.serves") + " " + target.city + ", " + target.country + ". " +
      ((FACTS_L[curLang()] || FACTS_L.en)[target.iata] || "");
    document.getElementById("next-in").textContent = t("gc.nextIn");
    document.getElementById("btn-share").onclick = share;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    return state.guesses.map(function (iata) {
      var g = guessInfo(byIata[iata]);
      return g.hit ? "🎯✅" : geo.heatSquare(g.km) + geo.bearingToArrow(g.bearing);
    }).join("\n");
  }

  function share() {
    var head = "✈️ Great Circle #" + link.day + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    var url = Quirky.share.siteUrl("apps/greatcircle/index.html");
    if (link.idx !== -1) url = Quirky.link.encodeUrl(url, { day: link.day, idx: link.idx, locale: curLang() });
    Quirky.share.shareResult({
      title: "Great Circle",
      text: head + "\n" + shareGrid(),
      url: url
    });
  }

  // ---- Help & stats ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("gc.helpTitle"),
      body: "<p>" + t("gc.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("gc.help2") + "</li>" +
        "<li>" + t("gc.help3") + "</li>" +
        "<li>" + t("gc.help4") + "</li>" +
        "<li>" + t("gc.help5").replace(/</g, "&lt;") + "</li>" +
        "</ul><p class='faint'>" + t("gc.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("gc.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("gc.winRate")),
        statBox(s.streak, t("gc.streak")),
        statBox(s.bestStreak, t("gc.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("gc.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
})();
