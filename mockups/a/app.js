/* Mockup A, The Light Arc. Plain script. Content from window.DAW_CONTENT, arc from window.DAWBrand. */
(function () {
  "use strict";
  var C = window.DAW_CONTENT, B = window.DAWBrand;
  var TIMES = ["dawn", "afternoon", "dusk"];
  var CITIES = ["istanbul", "cairo", "siwa"];
  /* Per-photo crops. pd: wide frames (desktop, tablet). pm: tall frames on phones, tuned so the subject
     lands in the visible strip above the panel. */
  var POS = {
    dawn: { d: "70% 50%", m: "100% 66%" },
    afternoon: { d: "30% 50%", m: "34% 40%" },
    dusk: { d: "55% 50%", m: "50% 100%" }
  };
  var VB_X = -16, VB_W = 356; /* shared viewBox widened: 16 units of margin for the dawn label, room on the end for the route */
  var ROUTE_END = 322;

  var root = document.documentElement;
  var q = new URLSearchParams(location.search);
  var lang = q.get("lang") === "ar" ? "ar" : "en";
  var time = TIMES.indexOf(q.get("time")) >= 0 ? q.get("time") : "dawn";
  var ui = C.ui[lang];
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr";
  root.dataset.time = time; root.dataset.city = "istanbul";

  function ms(token) {
    var v = getComputedStyle(root).getPropertyValue(token).trim();
    var n = parseFloat(v) || 0;
    return /ms$/.test(v) ? n : n * 1000;
  }
  function ed(t) { return C.editions["istanbul-" + t]; }
  function pct(x) { return ((x - VB_X) / VB_W * 100).toFixed(2); }

  /* ---- masthead ---- */
  $("brand").innerHTML = B.lockup(lang, { size: 30 });
  function buildNav() {
    var other = lang === "ar" ? "en" : "ar";
    $("nav").innerHTML =
      '<a href="#fieldbook">' + ui.navFieldbook + "</a>" +
      '<a href="#colophon">' + ui.navColophon + "</a>" +
      '<a class="lang" id="lang" href="?lang=' + other + "&time=" + time + '" lang="' + other + '" hreflang="' + other + '" aria-label="' + ui.switchLocaleLabel + '">' + ui.switchLocale + "</a>";
  }
  buildNav();

  /* ---- city switcher (only Istanbul has an edition) ---- */
  $("lg-city").textContent = ui.chooseCity;
  CITIES.forEach(function (c) {
    var l = document.createElement("label");
    l.className = "city";
    l.innerHTML = '<input type="radio" name="city" value="' + c + '"' + (c === "istanbul" ? " checked" : " disabled") + '><span>' + C.cities[c].name[lang] + "</span>";
    $("cities").appendChild(l);
  });

  /* ---- the arc: shared geometry, widened to carry the route ---- */
  $("lg-time").textContent = ui.chooseTime;
  $("arc").innerHTML = B.arcSvg(time, { stops: true, label: ui.chooseTime });
  var svg = $("arc").firstChild;
  svg.setAttribute("viewBox", VB_X + " 0 " + VB_W + " 80");
  svg.removeAttribute("role"); svg.removeAttribute("aria-label"); svg.setAttribute("aria-hidden", "true");
  var NS = "http://www.w3.org/2000/svg";
  var route = document.createElementNS(NS, "path");
  route.setAttribute("class", "route"); route.setAttribute("d", "M232 72H" + (ROUTE_END - 8));
  var end = document.createElementNS(NS, "g"); end.setAttribute("class", "route-mark");
  end.innerHTML = '<circle class="route-end" cx="' + ROUTE_END + '" cy="72" r="8"/><circle class="route-dot" cx="' + ROUTE_END + '" cy="72" r="3.6"/>';
  var horizon = svg.querySelector(".daw-arc__horizon");
  horizon.parentNode.insertBefore(route, horizon.nextSibling);
  horizon.parentNode.insertBefore(end, route.nextSibling);
  var track = svg.querySelector(".daw-arc__track"), lit = svg.querySelector(".daw-arc__lit"), bead = svg.querySelector(".daw-arc__bead");
  var trackLen = track.getTotalLength();
  var curT = B.arc.positions[time].t;

  TIMES.forEach(function (t) {
    var p = B.arc.positions[t];
    var hit = document.createElement("label");
    hit.className = "hit"; hit.htmlFor = "t-" + t; hit.setAttribute("aria-hidden", "true");
    hit.style.setProperty("--x", pct(p.x)); hit.style.setProperty("--y", (p.y / 80 * 100).toFixed(2));
    $("arc").appendChild(hit);
    var lab = document.createElement("label");
    lab.className = "lab"; lab.style.setProperty("--x", pct(p.x));
    lab.innerHTML = '<input type="radio" name="time" id="t-' + t + '" value="' + t + '"' + (t === time ? " checked" : "") + "><span>" + C.times[t][lang] + "</span>";
    $("labels").appendChild(lab);
  });

  var rafId = 0;
  function setT(t) {
    var pt = track.getPointAtLength(t * trackLen);
    bead.setAttribute("cx", pt.x.toFixed(2)); bead.setAttribute("cy", pt.y.toFixed(2));
    lit.setAttribute("stroke-dasharray", (t * 100).toFixed(2) + " 100");
    curT = t;
  }
  function moveBead(to) {
    cancelAnimationFrame(rafId);
    var from = curT, dur = reduced.matches ? 0 : ms("--dur-base");
    var snap = function () {
      var p = B.arc.positions[Object.keys(B.arc.positions).filter(function (k) { return B.arc.positions[k].t === to; })[0]];
      setT(to); bead.setAttribute("cx", p.x); bead.setAttribute("cy", p.y);
    };
    if (dur <= 1) return snap();
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      setT(from + (to - from) * e);
      if (k < 1) rafId = requestAnimationFrame(step); else snap();
    })(t0);
  }

  /* ---- photographs: stacked layers, the old one stays until the new one has loaded ---- */
  var layers = {}, zTop = 1, tok = 0;
  function layerFor(t) {
    if (layers[t]) return layers[t];
    var e = ed(t), ph = e.photo;
    var el = document.createElement("div");
    el.className = "layer"; el.style.setProperty("--pd", POS[t].d); el.style.setProperty("--pm", POS[t].m);
    el.innerHTML = '<picture><source media="(max-width: 760px)" srcset="' + ph.tall828 + " 828w, " + ph.tall1080 + ' 1080w" sizes="100vw">' +
      '<img alt="" decoding="async" srcset="' + ph.wide1536 + " 1536w, " + ph.wide1920 + ' 1920w" sizes="100vw" src="' + ph.wide1536 + '"></picture>';
    var img = el.querySelector("img");
    var ready = new Promise(function (res) {
      if (img.complete && img.naturalWidth) return res();
      img.addEventListener("load", function () { res(); }); img.addEventListener("error", function () { res(); });
    });
    $("photo").appendChild(el);
    layers[t] = { el: el, ready: ready };
    return layers[t];
  }

  /* ---- text and credit ---- */
  function fade(el) {
    if (reduced.matches || ms("--dur-base") <= 1 || !el.animate) return;
    el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: ms("--dur-base"), easing: "cubic-bezier(0.22,1,0.36,1)" });
  }
  function render(t, animate) {
    var e = ed(t);
    root.dataset.time = t;
    $("title").textContent = e.headline[lang];
    $("stop-k").textContent = ui.firstStop;
    $("stop-v").textContent = e.stops[lang][0];
    $("go").textContent = ui.explore;
    var cr = e.credit;
    $("credit-sum").textContent = ui.photoBy + " " + cr.creator;
    $("credit-body").innerHTML = '<a href="' + cr.licenseUrl + '" rel="noopener">' + ui.license + " " + cr.license + '</a><a href="' + cr.sourceUrl + '" rel="noopener">' + ui.viewSource + "</a>";
    $("live").textContent = C.times[t][lang] + ": " + e.headline[lang];
    var l = $("lang"); if (l) l.href = "?lang=" + (lang === "ar" ? "en" : "ar") + "&time=" + t;
    if (animate) { fade($("title")); fade($("stop")); var m = svg.querySelector(".route-mark"); if (m.animate && !reduced.matches) m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms("--dur-base") }); }
  }
  document.querySelector(".stop").id = "stop";
  function fadeEl(id) { fade($(id)); }

  function commit(t) {
    var my = ++tok, L = layerFor(t);
    L.ready.then(function () {
      if (my !== tok) return; /* the last selection wins */
      time = t;
      L.el.style.zIndex = ++zTop; L.el.classList.add("on");
      render(t, true);
      moveBead(B.arc.positions[t].t);
      var u = new URL(location.href); u.searchParams.set("lang", lang); u.searchParams.set("time", t);
      try { history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (err) { /* file or sandbox */ }
      setTimeout(function () {
        if (my !== tok) return;
        Object.keys(layers).forEach(function (k) { if (k !== t) layers[k].el.classList.remove("on"); });
      }, ms("--dur-base") + 60);
    });
  }

  $("labels").addEventListener("change", function (ev) {
    if (ev.target.name === "time" && ev.target.value !== time) commit(ev.target.value);
  });

  /* ---- first paint: current photograph shown at once, the other two warmed afterwards ---- */
  render(time, false);
  var first = layerFor(time); first.el.classList.add("on");
  var warm = function () { TIMES.forEach(layerFor); };
  first.ready.then(function () { setTimeout(warm, 200); });
  var u0 = new URL(location.href); u0.searchParams.set("lang", lang); u0.searchParams.set("time", time);
  try { history.replaceState(null, "", u0.pathname + u0.search + u0.hash); } catch (err) { /* ignore */ }
})();
