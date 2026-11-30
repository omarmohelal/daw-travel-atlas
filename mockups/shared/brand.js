/* DAW brand kit. Plain script, no modules, works from file://.
   <script src="../shared/brand.js"></script>  then  window.DAWBrand.
   It injects its own small stylesheet once (id daw-brand-css), so lockup, mark and arc need no extra css file.
   Colours come from tokens.css (--ink-0, --detail, --surface-0, --line, --edge) with literal fallbacks.

   DAWBrand.lockup("en" or "ar", { size: "40px" or 40, label, className })  returns an HTML string
   DAWBrand.mark({ tile: true, size })                                      returns an SVG string, paths only
   DAWBrand.arc                                                             shared geometry { viewBox, path, positions }
   DAWBrand.arcSvg(time, { stops: true, label })                            returns an SVG string of the arc in one state */
(function () {
  "use strict";

  var ARC = {
    viewBox: "0 0 240 80",
    path: "M8 72A112 64 0 0 1 232 72",
    horizon: "M0 72H240",
    ellipse: { cx: 120, cy: 72, rx: 112, ry: 64 },
    /* x, y: bead centre in viewBox units. t: share of the arc length already travelled (0 to 1), for pathLength=100 dashes. */
    positions: {
      dawn: { x: 13.5, y: 52.2, t: 0.074 },
      afternoon: { x: 120, y: 8, t: 0.5 },
      dusk: { x: 226.5, y: 52.2, t: 0.926 }
    },
    beadRadius: 7,
    strokeWidth: 2.5
  };

  var CSS = [
    ".daw-lockup{--ar-k:.9;--bead-right:calc(var(--ar-k)*.2em);--arc-rise:.52em;--arc-w:.045em;--bead-d:.16em;position:relative;display:inline-flex;align-items:baseline;gap:.2em;padding-top:calc(var(--arc-rise) + .3em);color:var(--ink-0,currentColor);line-height:1;white-space:nowrap;direction:ltr}",
    ".daw-lockup--ar{direction:rtl;--ar-k:1}",
    ".daw-lockup__en{font-family:'Instrument Serif','Times New Roman',serif;font-weight:400;font-size:1em;letter-spacing:.01em;line-height:1}",
    ".daw-lockup__ar{font-family:'Aref Ruqaa','Times New Roman',serif;font-weight:700;font-size:calc(var(--ar-k)*1em);letter-spacing:0;line-height:1}",
    ".daw-lockup--ar .daw-lockup__en{font-size:.82em}",
    ".daw-lockup__arc{position:absolute;left:0;top:.12em;width:calc(100% - var(--bead-right));height:var(--arc-rise);overflow:visible;pointer-events:none}",
    ".daw-lockup__arc path{fill:none;stroke:currentColor;stroke-width:var(--arc-w);stroke-linecap:round;vector-effect:non-scaling-stroke}",
    ".daw-lockup__bead{position:absolute;right:var(--bead-right);top:calc(.12em + var(--arc-rise));width:var(--bead-d);height:var(--bead-d);border-radius:50%;background:var(--detail,#e0562f);transform:translate(50%,-50%)}",
    ".daw-mark{display:inline-block;inline-size:1em;block-size:1em;flex:none}",
    ".daw-mark .m-tile{fill:var(--mark-tile,#14202b)}.daw-mark .m-ink{fill:var(--mark-ink,#f6efe2)}.daw-mark .m-arc{fill:none;stroke:var(--mark-ink,#f6efe2);stroke-width:4;stroke-linecap:round}.daw-mark .m-bead{fill:var(--mark-bead,#e0562f)}",
    ".daw-arc{display:block;inline-size:100%;block-size:auto;overflow:visible}",
    ".daw-arc path{fill:none;stroke-linecap:round}",
    ".daw-arc__horizon{stroke:var(--line,currentColor);stroke-width:1}",
    ".daw-arc__track{stroke:var(--edge,currentColor);stroke-width:2.5}",
    ".daw-arc__lit{stroke:var(--ink-0,currentColor);stroke-width:2.5}",
    ".daw-arc__bead{fill:var(--detail,currentColor);stroke:var(--surface-0,transparent);stroke-width:3;paint-order:stroke}",
    ".daw-arc__stop{fill:var(--ink-1,currentColor);stroke:var(--surface-0,transparent);stroke-width:2;paint-order:stroke}"
  ].join("\n");

  function inject() {
    if (typeof document === "undefined" || document.getElementById("daw-brand-css")) return;
    var s = document.createElement("style");
    s.id = "daw-brand-css";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  inject();

  function px(size) { return typeof size === "number" ? size + "px" : String(size); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  var ARC_SVG = '<svg class="daw-lockup__arc" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50A50 50 0 0 1 100 50"/></svg><span class="daw-lockup__bead"></span>';

  function lockup(lang, opts) {
    opts = opts || {};
    var st = opts.size != null ? ' style="font-size:' + px(opts.size) + '"' : "";
    var cls = "daw-lockup daw-lockup--" + (lang === "ar" ? "ar" : "en") + (opts.className ? " " + esc(opts.className) : "");
    if (lang === "ar") {
      return '<span class="' + cls + '" role="img" aria-label="' + esc(opts.label || "ضَوّ، DAW") + '" dir="rtl"' + st + '>' +
        '<span class="daw-lockup__ar" lang="ar" aria-hidden="true">ضَوّ</span>' +
        '<span class="daw-lockup__en" lang="en" dir="ltr" aria-hidden="true">DAW</span>' + ARC_SVG + '</span>';
    }
    return '<span class="' + cls + '" role="img" aria-label="' + esc(opts.label || "DAW, ضَوّ") + '"' + st + '>' +
      '<span class="daw-lockup__en" lang="en" aria-hidden="true">DAW</span>' +
      '<span class="daw-lockup__ar" lang="ar" dir="rtl" aria-hidden="true">ضَوّ</span>' + ARC_SVG + '</span>';
  }

  /* Compact mark: an arc, a sun bead at its end, a horizon bar. 32 unit grid, no text.
     With tile:false the arc and bar take currentColor and the bead takes --detail, for use beside text. */
  function mark(opts) {
    opts = opts || {};
    var tile = opts.tile !== false;
    var s = [];
    if (opts.size != null) s.push("font-size:" + px(opts.size));
    if (!tile) s.push("--mark-ink:currentColor", "--mark-bead:var(--detail,#e0562f)");
    var st = s.length ? ' style="' + s.join(";") + '"' : "";
    return '<svg class="daw-mark" viewBox="0 0 32 32" role="img" aria-label="' + esc(opts.label || "DAW") + '"' + st + '>' +
      (tile ? '<path class="m-tile" d="M7 0H25A7 7 0 0 1 32 7V25A7 7 0 0 1 25 32H7A7 7 0 0 1 0 25V7A7 7 0 0 1 7 0Z"/>' : "") +
      '<path class="m-arc" d="M6 20A10 10 0 0 1 23.07 12.93"/>' +
      '<path class="m-ink" d="M8 24H24A2 2 0 0 1 24 28H8A2 2 0 0 1 8 24Z"/>' +
      '<path class="m-bead" d="M23 8.5A4.5 4.5 0 1 1 23 17.5A4.5 4.5 0 1 1 23 8.5Z"/></svg>';
  }

  /* The light arc in one state. time: dawn, afternoon or dusk. stops: true draws the three positions as route stops. */
  function arcSvg(time, opts) {
    opts = opts || {};
    var p = ARC.positions[time] || ARC.positions.dawn;
    var out = '<svg class="daw-arc" viewBox="' + ARC.viewBox + '" role="img" aria-label="' + esc(opts.label || "Light arc, " + time) + '" data-pos="' + time + '">';
    out += '<path class="daw-arc__horizon" d="' + ARC.horizon + '"/>';
    out += '<path class="daw-arc__track" d="' + ARC.path + '" pathLength="100"/>';
    out += '<path class="daw-arc__lit" d="' + ARC.path + '" pathLength="100" stroke-dasharray="' + (p.t * 100).toFixed(1) + ' 100"/>';
    if (opts.stops) {
      ["dawn", "afternoon", "dusk"].forEach(function (k) {
        var q = ARC.positions[k];
        out += '<circle class="daw-arc__stop" cx="' + q.x + '" cy="' + q.y + '" r="5"/>';
      });
    }
    out += '<circle class="daw-arc__bead" cx="' + p.x + '" cy="' + p.y + '" r="' + ARC.beadRadius + '"/></svg>';
    return out;
  }

  window.DAWBrand = { lockup: lockup, mark: mark, arc: ARC, arcSvg: arcSvg, version: "1" };
})();
