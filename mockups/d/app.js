(function () {
  "use strict";
  var C = window.DAW_CONTENT, B = window.DAWBrand;
  var TIMES = ["dawn", "afternoon", "dusk"];
  var CITIES = ["istanbul", "cairo", "siwa"];
  var root = document.documentElement;
  var q = new URLSearchParams(location.search);
  var state = {
    lang: q.get("lang") === "ar" ? "ar" : "en",
    time: TIMES.indexOf(q.get("time")) > -1 ? q.get("time") : "dawn"
  };
  var $ = function (id) { return document.getElementById(id); };
  var wide = window.matchMedia("(min-width: 900px)");
  var rowsEl = $("rows"), rowEls = {}, pickEls = {};
  var token = 0, cur = 0, layers = [$("l0"), $("l1")];

  function ed(t) { return C.editions["istanbul-" + t]; }
  function ui() { return C.ui[state.lang]; }

  function buildRows() {
    TIMES.forEach(function (t) {
      var row = document.createElement("div");
      row.className = "row";
      row.innerHTML =
        '<button type="button" class="pick" role="radio" data-hour="' + t + '" aria-controls="rv-' + t + '">' +
        '<span class="hour"><i class="bead" aria-hidden="true"></i><span class="hn"></span></span>' +
        '<span class="hl"></span></button>' +
        '<div class="reveal" id="rv-' + t + '"><div class="reveal-in"><div class="reveal-pad">' +
        '<p class="stop"><span class="sk"></span><span class="sn"></span></p>' +
        '<a class="go" href="#route-' + t + '"></a></div></div></div>';
      rowsEl.appendChild(row);
      rowEls[t] = row;
      pickEls[t] = row.querySelector(".pick");
      pickEls[t].addEventListener("click", function () { select(t, false); });
      pickEls[t].addEventListener("keydown", onKey);
    });
  }

  function onKey(e) {
    var i = TIMES.indexOf(state.time), n = TIMES.length, d = 0, rtl = state.lang === "ar";
    if (e.key === "ArrowDown") d = 1;
    else if (e.key === "ArrowUp") d = -1;
    else if (e.key === "ArrowRight") d = rtl ? -1 : 1;
    else if (e.key === "ArrowLeft") d = rtl ? 1 : -1;
    else if (e.key === "Home") { e.preventDefault(); select(TIMES[0], true); return; }
    else if (e.key === "End") { e.preventDefault(); select(TIMES[n - 1], true); return; }
    else return;
    e.preventDefault();
    select(TIMES[(i + d + n) % n], true);
  }

  function text() {
    var L = state.lang, u = ui();
    root.lang = L; root.dir = L === "ar" ? "rtl" : "ltr";
    $("brand").innerHTML = B.lockup(L, { size: 30 });
    $("nav-field").textContent = u.navFieldbook;
    $("nav-colo").textContent = u.navColophon;
    $("nav-lang").textContent = u.switchLocale;
    $("nav-lang").setAttribute("aria-label", u.switchLocaleLabel);
    $("nav-lang").setAttribute("hreflang", L === "ar" ? "en" : "ar");
    $("tagline").textContent = u.tagline;
    $("city-l").textContent = u.chooseCity;
    $("hour-l").textContent = u.chooseTime;
    var co = $("city-opts"); co.innerHTML = "";
    CITIES.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "city-opt"; b.setAttribute("role", "radio");
      var on = c === "istanbul";
      b.setAttribute("aria-checked", on ? "true" : "false");
      if (!on) { b.setAttribute("aria-disabled", "true"); b.tabIndex = -1; }
      b.textContent = C.cities[c].name[L];
      co.appendChild(b);
    });
    TIMES.forEach(function (t) {
      var e = ed(t), r = rowEls[t];
      r.querySelector(".hn").textContent = C.times[t][L];
      r.querySelector(".hl").textContent = e.headline[L];
      r.querySelector(".sk").textContent = u.firstStop;
      r.querySelector(".sn").textContent = e.stops[L][0];
      r.querySelector(".go").textContent = u.explore;
    });
  }

  function sync() {
    var p = new URLSearchParams(); p.set("lang", state.lang); p.set("time", state.time);
    try { history.replaceState(null, "", "?" + p.toString()); } catch (e) {}
    var o = new URLSearchParams();
    o.set("lang", state.lang === "ar" ? "en" : "ar"); o.set("time", state.time);
    $("nav-lang").href = "?" + o.toString();
    $("brand").href = "?" + p.toString();
  }

  function credit(t) {
    var c = ed(t).credit, u = ui();
    $("credit-sum").textContent = u.photoBy + ": " + c.creator;
    var body = $("credit-body"); body.innerHTML = "";
    var a1 = document.createElement("a"); a1.href = c.licenseUrl; a1.textContent = u.license + ": " + c.license;
    a1.rel = "noopener"; a1.target = "_blank";
    var a2 = document.createElement("a"); a2.href = c.sourceUrl; a2.textContent = u.viewSource;
    a2.rel = "noopener"; a2.target = "_blank";
    body.appendChild(a1); body.appendChild(a2);
  }

  function photoFor(t) {
    var p = ed(t).photo; return wide.matches ? p.tall828 : p.wide1536;
  }

  /* Old photo stays until the new one has loaded; the last choice wins. */
  function swapPhoto(t) {
    var my = ++token, src = photoFor(t), alt = ed(t).caption[state.lang];
    var next = layers[1 - cur], prev = layers[cur];
    if (prev.getAttribute("src") === src) { prev.alt = alt; return; }
    var im = new Image();
    im.onload = im.onerror = function () {
      if (my !== token) return;
      next.src = src; next.alt = alt;
      next.style.zIndex = 2; prev.style.zIndex = 1;
      next.classList.add("on");
      cur = 1 - cur;
      setTimeout(function () { if (my === token) prev.classList.remove("on"); }, 300);
    };
    im.src = src;
  }

  function paint(focus) {
    TIMES.forEach(function (t) {
      var on = t === state.time, r = rowEls[t], b = pickEls[t];
      r.classList.toggle("sel", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      r.querySelector(".reveal").inert = !on;
    });
    root.setAttribute("data-time", state.time);
    document.title = "DAW, " + ed(state.time).headline[state.lang];
    credit(state.time);
    if (focus) pickEls[state.time].focus();
  }

  function select(t, focus) {
    state.time = t; paint(focus); swapPhoto(t); sync();
  }

  buildRows(); text(); paint(false); sync();
  layers[0].src = photoFor(state.time);
  layers[0].alt = ed(state.time).caption[state.lang];
  layers[0].classList.add("on"); layers[0].style.zIndex = 2;
  wide.addEventListener("change", function () { swapPhoto(state.time); });
})();
