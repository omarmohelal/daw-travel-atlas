/* Mockup C, the moving map. Coordinates below are copied from src/content/places.json (lat, lon) and
   route order from src/content/routes.json. Projection: equirectangular fitted to a fixed box,
   north up and east right in both languages (the SVG is never mirrored). */
(function () {
  "use strict";
  var C = window.DAW_CONTENT;
  var NS = "http://www.w3.org/2000/svg";
  var TIMES = ["dawn", "afternoon", "dusk"];

  var PLACES = {
    "eminonu-pier": [41.01713, 28.97627], "galata-bridge": [41.02001, 28.97312], "karakoy-pier": [41.02143, 28.97673],
    "st-stephen": [41.03178, 28.94969], "phanar-college": [41.02922, 28.94939], "kiremit-street": [41.02953, 28.94764],
    "mihrimah-uskudar": [41.02682, 29.01597], "semsi-pasha": [41.02594, 29.01135], "maidens-tower": [41.02105, 29.00413]
  };
  var ROUTES = {
    dawn: ["eminonu-pier", "galata-bridge", "karakoy-pier"],
    afternoon: ["st-stephen", "phanar-college", "kiremit-street"],
    dusk: ["mihrimah-uskudar", "semsi-pasha", "maidens-tower"]
  };

  /* Schematic coastline (lat, lon), drawn by hand around the stops. Water is the background. */
  var EUROPE_NORTH = [[41.045, 28.93], [41.0405, 28.93], [41.0385, 28.9385], [41.0362, 28.9465], [41.0335, 28.954], [41.0295, 28.9595], [41.0258, 28.9665], [41.0224, 28.973], [41.0228, 28.9748], [41.025, 28.9815], [41.032, 28.9915], [41.0385, 29.0], [41.045, 29.0115]];
  var PENINSULA = [[41.0215, 28.9855], [41.0192, 28.979], [41.0182, 28.973], [41.0212, 28.9645], [41.0255, 28.957], [41.0298, 28.9515], [41.0322, 28.9487], [41.0345, 28.943], [41.0385, 28.9345], [41.04, 28.93], [40.992, 28.93], [40.995, 28.94], [41.002, 28.96], [41.006, 28.971], [41.011, 28.978], [41.016, 28.9815]];
  var ASIA = [[41.045, 29.0345], [41.037, 29.0235], [41.0315, 29.017], [41.0283, 29.0128], [41.0259, 29.0108], [41.0225, 29.0085], [41.0195, 29.0082], [41.0125, 29.0105], [41.005, 29.012], [40.998, 29.0135], [40.992, 29.019], [40.992, 29.06], [41.045, 29.06]];
  var BRIDGE = [[41.0178, 28.9738], [41.022, 28.973]];

  var WATER = {
    gh: { en: "Golden Horn", ar: "القرن الذهبي", rot: 36, pts: [[41.0217, 28.9695], [41.0243, 28.9645], [41.0283, 28.957], [41.0352, 28.9445]] },
    bos: { en: "Bosphorus", ar: "البوسفور", rot: -42, pts: [[41.0235, 28.995], [41.0275, 28.9988], [41.037, 29.012]] },
    mar: { en: "Sea of Marmara", ar: "بحر مرمرة", rot: -12, pts: [[40.998, 28.985], [41.002, 28.99]] }
  };

  var LON0 = 28.93, LON1 = 29.03, LAT0 = 41.045, LAT1 = 40.992;
  var COS = Math.cos(((LAT0 + LAT1) / 2) * Math.PI / 180);
  var K = 1000 / ((LON1 - LON0) * COS);
  var VBW = 1000, VBH = (LAT0 - LAT1) * K;
  function proj(p) { return [(p[1] - LON0) * COS * K, (LAT0 - p[0]) * K]; }

  var q = new URLSearchParams(location.search);
  var state = { lang: q.get("lang") === "ar" ? "ar" : "en", time: TIMES.indexOf(q.get("time")) >= 0 ? q.get("time") : "dawn" };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wide = window.matchMedia("(min-width: 900px)");
  var $ = function (id) { return document.getElementById(id); };
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function poly(pts, close) { return pts.map(function (p, i) { var c = proj(p); return (i ? "L" : "M") + c[0].toFixed(1) + " " + c[1].toFixed(1); }).join("") + (close ? "Z" : ""); }

  var ui = function () { return C.ui[state.lang]; };
  var edition = function (t) { return C.editions["istanbul-" + (t || state.time)]; };

  /* ---------- static map ---------- */
  var svg = $("svg"), stopsG = $("stops"), routesG = $("routes"), ghostsG = $("ghosts"), wlG = $("waterlabels"), landG = $("land");
  var mini = $("mini");
  var routeEls = {}, casingEls = {}, stopGroups = {}, labelEls = {}, wlEls = {};

  [EUROPE_NORTH, PENINSULA, ASIA].forEach(function (pts) {
    var d = poly(pts, true);
    el("path", { d: d, class: "land" }, landG);
    el("path", { d: d, class: "land-edge" }, landG);
    el("path", { d: d, class: "m-land" }, mini);
  });
  el("path", { d: poly(BRIDGE), class: "bridge" }, landG);

  Object.keys(WATER).forEach(function (k) {
    var w = WATER[k]; var g = { list: [] };
    w.pts.forEach(function (pt) {
      var c = proj(pt);
      var t = el("text", { class: "wl", x: c[0].toFixed(1), y: c[1].toFixed(1), transform: "rotate(" + w.rot + " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + ")" }, wlG);
      g.list.push({ node: t, c: c });
    });
    wlEls[k] = g;
  });

  TIMES.forEach(function (t) {
    var pts = ROUTES[t].map(function (id) { return PLACES[id]; });
    var d = poly(pts);
    el("path", { d: d, class: "ghost" }, ghostsG);
    casingEls[t] = el("path", { d: d, pathLength: 1, class: "route-casing off" }, routesG);
    routeEls[t] = el("path", { d: d, pathLength: 1, class: "route off" }, routesG);
    el("path", { d: d, class: "m-route", "data-t": t }, mini);
    var g = el("g", { class: "stopg off" }, stopsG);
    var markers = [];
    ROUTES[t].forEach(function (id, i) {
      var c = proj(PLACES[id]);
      var dot = el("circle", { class: "stop-dot" + (i === 0 ? " first" : ""), cx: c[0], cy: c[1], r: 0 }, g);
      var num = el("text", { class: "stop-n", x: c[0], y: c[1] }, g); num.textContent = i + 1;
      var lab = el("text", { class: "stop-label" + (i === 0 ? " first" : "") }, g);
      markers.push({ c: c, dot: dot, num: num, lab: lab });
    });
    stopGroups[t] = { g: g, markers: markers };
  });
  var camRect = el("rect", { class: "m-cam" }, mini);

  /* ---------- text ---------- */
  function renderChrome() {
    var L = state.lang, u = ui(), h = document.documentElement;
    h.lang = L; h.dir = L === "ar" ? "rtl" : "ltr";
    $("brand").innerHTML = DAWBrand.lockup(L, { size: window.innerWidth < 600 ? 28 : 34 });
    $("nav-fieldbook").textContent = u.navFieldbook;
    $("nav-colophon").textContent = u.navColophon;
    var lang = $("nav-lang"); lang.textContent = u.switchLocale; lang.setAttribute("aria-label", u.switchLocaleLabel);
    lang.setAttribute("hreflang", L === "ar" ? "en" : "ar");
    $("city-legend").textContent = u.chooseCity;
    $("hours-legend").textContent = u.chooseTime;
    $("first-k").textContent = u.firstStop;
    $("go").textContent = u.explore;
    $("map-title").textContent = u.routePreview + ", " + C.cities.istanbul.name[L];
    document.title = "DAW, " + u.routePreview;
    $("credit-btn").textContent = u.photoBy;

    var row = $("city-row"); row.innerHTML = "";
    ["istanbul", "cairo", "siwa"].forEach(function (c) {
      var lab = document.createElement("label"); lab.className = "opt";
      var inp = document.createElement("input"); inp.type = "radio"; inp.name = "city"; inp.value = c;
      inp.checked = c === "istanbul"; inp.disabled = c !== "istanbul";
      var s = document.createElement("span"); s.textContent = C.cities[c].name[L];
      lab.appendChild(inp); lab.appendChild(s); row.appendChild(lab);
    });
    var hr = $("hours-row"); hr.innerHTML = "";
    TIMES.forEach(function (t) {
      var lab = document.createElement("label"); lab.className = "opt";
      var inp = document.createElement("input"); inp.type = "radio"; inp.name = "hour"; inp.value = t; inp.checked = t === state.time;
      var s = document.createElement("span");
      s.innerHTML = DAWBrand.arcSvg(t).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true" focusable="false"');
      var tx = document.createElement("span"); tx.className = "hours-label"; tx.style.cssText = "border:0;min-height:0;padding:0;min-width:0;background:none;box-shadow:none;display:block";
      tx.textContent = C.times[t][L];
      s.appendChild(tx);
      lab.appendChild(inp); lab.appendChild(s); hr.appendChild(lab);
      inp.addEventListener("change", function () { if (inp.checked) select(t); });
    });
    lang.href = "?lang=" + (L === "ar" ? "en" : "ar") + "&time=" + state.time;
  }

  /* ---------- camera ---------- */
  var cam = { x: 0, y: 0, w: VBW, h: VBH };
  var FW = 1, FH = 1, camToken = 0;
  function frame() { var r = svg.getBoundingClientRect(); FW = Math.max(r.width, 1); FH = Math.max(r.height, 1); }
  function applyCam() {
    var h = cam.w * FH / FW; cam.h = h;
    svg.setAttribute("viewBox", cam.x.toFixed(2) + " " + cam.y.toFixed(2) + " " + cam.w.toFixed(2) + " " + h.toFixed(2));
    svg.style.setProperty("--u", (cam.w / FW).toFixed(5));
    var u = cam.w / FW, mUnits = 0.004492 * K, opts = [100, 250, 500, 1000, 2000], m = opts[0];
    for (var i = 0; i < opts.length; i++) { m = opts[i]; if (mUnits * (m / 500) / u >= 56) break; }
    $("scale-bar").style.inlineSize = (mUnits * (m / 500) / u).toFixed(0) + "px";
    $("scale-t").textContent = state.lang === "ar" ? (m >= 1000 ? (m / 1000) + " كم" : m + " م") : (m >= 1000 ? (m / 1000) + " km" : m + " m");
    camRect.setAttribute("x", cam.x.toFixed(1)); camRect.setAttribute("y", cam.y.toFixed(1));
    camRect.setAttribute("width", cam.w.toFixed(1)); camRect.setAttribute("height", h.toFixed(1));
  }
  function target(t) {
    var pts = ROUTES[t].map(function (id) { return proj(PLACES[id]); });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var minx = Math.min.apply(0, xs), maxx = Math.max.apply(0, xs), miny = Math.min.apply(0, ys), maxy = Math.max.apply(0, ys);
    var rw = maxx - minx, rh = maxy - miny, ar = FW / FH;
    var fx = 0.5, fy = wide.matches ? 0.62 : 0.5;
    var span = wide.matches ? 0.36 : 0.5;
    var w = Math.max(rw / 0.4, rh * ar / span, wide.matches ? 150 : 130);
    w = Math.min(w, VBW);
    var h = w * FH / FW;
    return { x: (minx + maxx) / 2 - fx * w, y: (miny + maxy) / 2 - fy * h, w: w };
  }
  function moveCam(to, instant, done) {
    var token = ++camToken;
    if (instant || reduce.matches) { cam.x = to.x; cam.y = to.y; cam.w = to.w; applyCam(); done && done(); return; }
    var from = { x: cam.x, y: cam.y, w: cam.w }, t0 = performance.now(), D = 400;
    (function step(now) {
      if (token !== camToken) return;
      var p = Math.min((now - t0) / D, 1), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      cam.x = from.x + (to.x - from.x) * e; cam.y = from.y + (to.y - from.y) * e; cam.w = from.w + (to.w - from.w) * e;
      applyCam();
      if (p < 1) requestAnimationFrame(step); else done && done();
    })(t0);
  }
  function toPx(c) { return [(c[0] - cam.x) / cam.w * FW, (c[1] - cam.y) / cam.h * FH]; }

  /* ---------- labels ---------- */
  function sizeMarkers() {
    var u = cam.w / FW;
    TIMES.forEach(function (t) { stopGroups[t].markers.forEach(function (m, i) { m.dot.setAttribute("r", ((i === 0 ? 11 : 9) * u).toFixed(3)); }); });
  }
  function overlap(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
  function placeLabels(leaderRect) {
    var t = state.time, G = stopGroups[t], u = cam.w / FW, names = edition(t).stops[state.lang];
    var small = FW < 520, fs = small ? 12.5 : 13.5;
    var obstacles = [];
    var dockEl = document.querySelector(".dock");
    var mapR = svg.getBoundingClientRect();
    if (wide.matches) { var dr = dockEl.getBoundingClientRect(); obstacles.push({ x: dr.left - mapR.left, y: dr.top - mapR.top, w: dr.width, h: dr.height }); }
    var mr = document.querySelector(".mini").getBoundingClientRect();
    obstacles.push({ x: mr.left - mapR.left - 6, y: mr.top - mapR.top - 6, w: mr.width + 12, h: mr.height + 12 });
    if (leaderRect) obstacles.push(leaderRect);
    var pxs = G.markers.map(function (m) { return toPx(m.c); });
    pxs.forEach(function (p) { obstacles.push({ x: p[0] - 13, y: p[1] - 13, w: 26, h: 26 }); });
    var placed = [];
    G.markers.forEach(function (m, i) {
      var lab = m.lab; lab.textContent = names[i];
      var p = pxs[i], first = i === 0;
      var wpx = names[i].length * (first ? 8.2 : 7.6) + 10, hpx = 18;
      var showAll = !small || first;
      var opts = [
        { dx: 16, dy: 0, a: "start", r: { x: p[0] + 14, y: p[1] - hpx / 2, w: wpx, h: hpx } },
        { dx: -16, dy: 0, a: "end", r: { x: p[0] - 14 - wpx, y: p[1] - hpx / 2, w: wpx, h: hpx } },
        { dx: 0, dy: -26, a: "middle", r: { x: p[0] - wpx / 2, y: p[1] - 26 - hpx / 2, w: wpx, h: hpx } },
        { dx: 0, dy: 26, a: "middle", r: { x: p[0] - wpx / 2, y: p[1] + 26 - hpx / 2, w: wpx, h: hpx } }
      ];
      var pick = null;
      for (var k = 0; k < opts.length && !pick; k++) {
        var r = opts[k].r;
        if (r.x < 6 || r.y < 6 || r.x + r.w > FW - 6 || r.y + r.h > FH - 6) continue;
        var bad = false;
        placed.forEach(function (o) { if (overlap(r, o)) bad = true; });
        obstacles.forEach(function (o, oi) { if (!(oi >= obstacles.length - pxs.length && oi - (obstacles.length - pxs.length) === i) && overlap(r, o)) bad = true; });
        if (!bad) pick = opts[k];
      }
      if (!pick || !showAll) { lab.classList.remove("on"); lab.style.display = showAll ? "" : "none"; if (!pick) lab.style.display = "none"; return; }
      lab.style.display = "";
      placed.push(pick.r);
      lab.setAttribute("x", (m.c[0] + pick.dx * u).toFixed(2));
      lab.setAttribute("y", (m.c[1] + pick.dy * u).toFixed(2));
      lab.setAttribute("text-anchor", pick.a);
      lab.setAttribute("dominant-baseline", "central");
      lab.classList.add("on");
    });
    /* water names: the first anchor inside the view, away from the route */
    Object.keys(WATER).forEach(function (k) {
      var chosen = false;
      wlEls[k].list.forEach(function (it) {
        var p = toPx(it.c), ok = !chosen && p[0] > FW * 0.12 && p[0] < FW * 0.88 && p[1] > FH * 0.1 && p[1] < FH * 0.9;
        if (ok) pxs.forEach(function (m) { if (Math.abs(m[0] - p[0]) < 90 && Math.abs(m[1] - p[1]) < 26) ok = false; });
        if (ok && wide.matches) { var dr2 = dockEl.getBoundingClientRect(); if (p[0] + mapR.left > dr2.left - 60 && p[0] + mapR.left < dr2.right + 60 && p[1] + mapR.top < dr2.bottom + 30) ok = false; }
        if (ok && p[0] > FW - 190 && p[1] > FH - 130) ok = false;
        if (ok) chosen = true;
        it.node.classList.toggle("on", ok);
        it.node.textContent = WATER[k][state.lang];
      });
    });
  }

  /* ---------- leader line (wide layout only) ---------- */
  function leader(show) {
    var L = $("leader"), main = document.querySelector(".main");
    if (!wide.matches || !show) { L.classList.remove("on"); return null; }
    var mr = main.getBoundingClientRect(), sr = svg.getBoundingClientRect(), pr = $("shot").getBoundingClientRect();
    var c = toPx(stopGroups[state.time].markers[0].c);
    var sx = c[0] + sr.left - mr.left, sy = c[1] + sr.top - mr.top;
    var rtl = document.documentElement.dir === "rtl";
    var ex = (rtl ? pr.right : pr.left) - mr.left, ey = Math.min(Math.max(sy, pr.top - mr.top + 28), pr.bottom - mr.top - 120);
    var dir = rtl ? -1 : 1;
    var d = "M" + (sx + dir * 12) + " " + sy + "L" + (ex - dir * 28) + " " + sy + "L" + ex + " " + ey;
    $("leader-path").setAttribute("d", d);
    $("leader-dot").setAttribute("cx", ex); $("leader-dot").setAttribute("cy", ey);
    L.classList.add("on");
    var x0 = Math.min(sx, ex - dir * 28) - sr.left + mr.left;
    return { x: Math.min(c[0], (ex - dir * 28) - (sr.left - mr.left)), y: c[1] - 10, w: Math.abs((ex - dir * 28) - (sr.left - mr.left) - c[0]), h: 20 };
  }

  /* ---------- selection ---------- */
  var selToken = 0;
  function drawRoute(t) {
    TIMES.forEach(function (k) {
      var on = k === t;
      [routeEls[k], casingEls[k]].forEach(function (n) { n.setAttribute("class", n.getAttribute("class").split(" ")[0] + " off"); });
      stopGroups[k].g.setAttribute("class", "stopg off");
    });
    void svg.getBoundingClientRect();
    [routeEls[t], casingEls[t]].forEach(function (n) { n.setAttribute("class", n.getAttribute("class").split(" ")[0] + " on"); });
    stopGroups[t].g.setAttribute("class", "stopg on");
    Array.prototype.forEach.call(mini.querySelectorAll(".m-route"), function (n) { n.classList.toggle("on", n.getAttribute("data-t") === t); });
  }
  function setCard(t, token) {
    var ed = edition(t), L = state.lang, u = ui();
    var apply = function (url) {
      if (token !== selToken) return;
      if (url) $("photo").src = url;
      $("photo").alt = ed.caption[L];
      $("title").textContent = ed.headline[L];
      $("first-v").textContent = ed.stops[L][0];
      var cr = ed.credit, box = $("credit");
      box.innerHTML = "";
      var a = document.createElement("div"); a.textContent = u.photoBy + ": " + cr.creator; box.appendChild(a);
      var b = document.createElement("a"); b.href = cr.licenseUrl; b.textContent = u.license + ": " + cr.license; b.target = "_blank"; b.rel = "noopener"; box.appendChild(b);
      var c = document.createElement("a"); c.href = cr.sourceUrl; c.textContent = u.viewSource; c.target = "_blank"; c.rel = "noopener"; box.appendChild(c);
      $("credit-btn").setAttribute("aria-label", u.photoBy + ": " + cr.creator);
      document.documentElement.setAttribute("data-time", t);
      $("go").href = "#" + "istanbul-" + t;
    };
    var url = ed.photo.wide1536;
    var im = new Image();
    im.onload = function () { apply(url); };
    im.onerror = function () { apply(null); };
    im.src = url;
  }
  function select(t, first) {
    state.time = t;
    var token = ++selToken;
    var inp = document.querySelector('input[name="hour"][value="' + t + '"]'); if (inp) inp.checked = true;
    try { var p = new URLSearchParams(location.search); p.set("lang", state.lang); p.set("time", t); history.replaceState(null, "", "?" + p.toString()); } catch (e) {}
    $("nav-lang").href = "?lang=" + (state.lang === "ar" ? "en" : "ar") + "&time=" + t;
    $("leader").classList.remove("on");
    sizeMarkers();
    drawRoute(t);
    setCard(t, token);
    Object.keys(stopGroups).forEach(function (k) { stopGroups[k].markers.forEach(function (m) { m.lab.classList.remove("on"); }); });
    moveCam(target(t), false, function () {
      if (token !== selToken) return;
      sizeMarkers();
      var lr = leader(true);
      placeLabels(lr);
    });
  }

  /* ---------- init ---------- */
  function boot() {
    renderChrome();
    frame();
    cam = { x: 0, y: 0, w: VBW, h: VBH };
    applyCam();
    sizeMarkers();
    $("credit-btn").addEventListener("click", function () {
      var open = $("credit").hidden;
      $("credit").hidden = !open; $("credit-btn").setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("credit").hidden) { $("credit").hidden = true; $("credit-btn").setAttribute("aria-expanded", "false"); $("credit-btn").focus(); } });
    var main = document.querySelector(".main"); main.appendChild($("leader"));
    document.documentElement.setAttribute("data-time", state.time);
    select(state.time, true);
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        frame(); var to = target(state.time); cam.x = to.x; cam.y = to.y; cam.w = to.w; applyCam(); sizeMarkers();
        placeLabels(leader(true));
      }, 120);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeLabels(leader(true)); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
