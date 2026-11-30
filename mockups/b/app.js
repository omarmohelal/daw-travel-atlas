/* Mockup B, The Contact Sheet. Three frames are the hour radio group; the selected one takes slot 0 (focal),
   the others take slots 1 and 2 (filmstrip). Geometry lives in CSS per slot, so the expand is one
   continuous transition of the frame boxes (no transform scaling, the photographs never stretch). */
(function () {
  var C = window.DAW_CONTENT, B = window.DAWBrand;
  var TIMES = ["dawn", "afternoon", "dusk"];
  var root = document.documentElement;
  var q = new URLSearchParams(location.search);
  var lang = q.get("lang") === "ar" ? "ar" : "en";
  var state = { time: TIMES.indexOf(q.get("time")) >= 0 ? q.get("time") : "dawn", token: 0 };
  var ui = C.ui[lang];
  var rtl = lang === "ar";

  root.lang = lang; root.dir = rtl ? "rtl" : "ltr"; root.dataset.city = "istanbul";

  function ed(t) { return C.editions["istanbul-" + t]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function glyph(t) { return B.arcSvg(t).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true" focusable="false"'); }
  function srcset(p) {
    return [640, 1024, 1536, 1920].map(function (w) { return p.replace("wide-1536", "wide-" + w).replace("wide1536", "wide" + w) + " " + w + "w"; }).join(", ");
  }

  /* masthead */
  var other = rtl ? "en" : "ar";
  var cities = ["istanbul", "cairo", "siwa"].map(function (k) {
    var on = k === "istanbul";
    return '<button type="button" class="city" data-city="' + k + '" aria-pressed="' + on + '"' + (on ? "" : ' aria-disabled="true"') + '>' + esc(C.cities[k].name[lang]) + "</button>";
  }).join("");
  document.getElementById("mast").innerHTML =
    '<a class="brand" href="#" aria-label="' + esc(ui.siteName) + '">' + B.lockup(lang, { size: 34 }) + "</a>" +
    '<nav class="nav" aria-label="' + esc(ui.navAtlas) + '"><a href="#fieldbook">' + esc(ui.navFieldbook) + '</a><a href="#colophon">' + esc(ui.navColophon) + "</a></nav>" +
    '<span class="spacer"></span>' +
    '<div class="cities" role="group" aria-label="' + esc(ui.chooseCity) + '">' + cities + "</div>" +
    '<a class="lang" id="lang" href="#" lang="' + other + '" hreflang="' + other + '" aria-label="' + esc(ui.switchLocaleLabel) + '">' + esc(ui.switchLocale) + "</a>";
  document.getElementById("h1").textContent = ui.siteName + ": " + ui.tagline;

  /* frames */
  var stage = document.getElementById("stage");
  stage.setAttribute("aria-label", ui.chooseTime);
  stage.innerHTML = TIMES.map(function (t) {
    var e = ed(t), name = C.times[t][lang], head = e.headline[lang], stop = e.stops[lang][0];
    return '<div class="frame" data-time="' + t + '">' +
      '<div class="ph"><img src="' + e.photo.wide1536 + '" srcset="' + srcset(e.photo.wide1536) + '" sizes="(min-width: 641px) 64vw, 100vw" width="1536" height="1024" alt="" decoding="async"></div>' +
      '<span class="hour scrim" id="h-' + t + '">' + glyph(t) + "<span>" + esc(name) + "</span></span>" +
      '<div class="strip"><div class="cap"><p id="c-' + t + '">' + esc(head) + "</p></div>" +
      '<div class="full"><h2>' + esc(head) + '</h2><div class="route"><div class="stop"><small>' + esc(ui.firstStop) + "</small><b>" + esc(stop) + '</b></div>' +
      '<a class="go" href="#route-' + t + '">' + esc(ui.explore) + "</a></div></div></div>" +
      '<button type="button" class="pick" role="radio" aria-checked="false" tabindex="-1" data-time="' + t + '" aria-labelledby="h-' + t + " c-" + t + '"></button></div>';
  }).join("");
  var frames = {}, picks = {};
  TIMES.forEach(function (t) { frames[t] = stage.querySelector('.frame[data-time="' + t + '"]'); picks[t] = frames[t].querySelector(".pick"); });
  /* the alt text lives on the radio name, photographs are described by the caption block of the page */
  TIMES.forEach(function (t) { frames[t].querySelector("img").alt = ed(t).cityName[lang] + ", " + C.times[t][lang]; });

  function paint(t) {
    state.time = t;
    root.dataset.time = t;
    var order = [t].concat(TIMES.filter(function (x) { return x !== t; }));
    order.forEach(function (x, i) {
      frames[x].dataset.slot = i;
      var on = x === t;
      picks[x].setAttribute("aria-checked", on);
      picks[x].tabIndex = on ? 0 : -1;
      frames[x].querySelector(".full").inert = !on;
      frames[x].querySelector(".cap").inert = on;
    });
    var cr = ed(t).credit;
    document.getElementById("credit").innerHTML =
      esc(ui.photoBy) + ": " + esc(cr.creator) + ". " + esc(ui.license) + ': <a href="' + esc(cr.licenseUrl) + '" rel="noopener">' + esc(cr.license) + '</a>. ' +
      '<a href="' + esc(cr.sourceUrl) + '" rel="noopener">' + esc(ui.viewSource) + "</a>";
    q.set("lang", lang); q.set("time", t);
    try { history.replaceState(null, "", "?" + q.toString()); } catch (e) {}
    var lg = document.getElementById("lang");
    lg.href = "?lang=" + other + "&time=" + t;
    document.getElementById("live").textContent = C.times[t][lang] + ". " + ed(t).headline[lang];
  }

  function select(t, focus) {
    if (t === state.time) { if (focus) picks[t].focus(); return; }
    var mine = ++state.token;
    var img = frames[t].querySelector("img");
    /* the previous frame stays focal until the new photograph is decoded; the latest choice always wins */
    var ready = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    ready.then(function () {
      if (mine !== state.token) return;
      paint(t);
      if (focus) picks[t].focus();
    });
  }

  stage.addEventListener("click", function (e) {
    var b = e.target.closest(".pick");
    if (b) select(b.dataset.time, false);
  });
  stage.addEventListener("keydown", function (e) {
    var k = e.key, step = 0;
    if (k === "ArrowRight") step = rtl ? -1 : 1;
    else if (k === "ArrowLeft") step = rtl ? 1 : -1;
    else if (k === "ArrowDown") step = 1;
    else if (k === "ArrowUp") step = -1;
    else if (k === "Home") { e.preventDefault(); select(TIMES[0], true); return; }
    else if (k === "End") { e.preventDefault(); select(TIMES[2], true); return; }
    else return;
    e.preventDefault();
    var i = TIMES.indexOf(state.time);
    select(TIMES[(i + step + 3) % 3], true);
  });

  /* cities: only Istanbul has an edition in this preview */
  var note = document.getElementById("note");
  var msg = rtl ? "هذه المعاينة تعرض نسخة إسطنبول فقط." : "This preview shows the Istanbul edition only.";
  document.querySelector(".cities").addEventListener("click", function (e) {
    var b = e.target.closest(".city");
    if (b && b.getAttribute("aria-disabled") === "true") { note.textContent = ""; setTimeout(function () { note.textContent = msg; }, 30); }
  });

  paint(state.time);
  window.__daw = { select: select, state: state };
})();
