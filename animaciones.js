/* OMCT · Sitio provisional: movimiento e ilustraciones (dibujadas en código, sin imágenes de terceros).
   Todo se detiene con «reducir movimiento». */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var css = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  if (!reduce) document.documentElement.classList.add("anim");

  /* ---------- Curvas de nivel animadas (mismo método que el sitio del OMCT) ---------- */
  function field(x, y, t, seed) {
    return Math.sin(x * 1.3 + seed + t) * Math.cos(y * 1.1 - seed * .7) + .6 * Math.sin((x + y) * 0.8 + seed * 2 - t * .6) + .35 * Math.cos(x * 2.3 - y * 1.7 + seed);
  }
  function contours(ctx, w, h, t, seed, levels, colorFn, step) {
    var cols = Math.ceil(w / step) + 1, rows = Math.ceil(h / step) + 1, sc = 3.2 / Math.max(w, h);
    var v = new Float32Array(cols * rows);
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) v[j * cols + i] = field(i * step * sc * 3, j * step * sc * 3, t, seed);
    levels.forEach(function (L, li) {
      ctx.strokeStyle = colorFn(li); ctx.beginPath();
      for (var j = 0; j < rows - 1; j++) for (var i = 0; i < cols - 1; i++) {
        var a = v[j * cols + i], b = v[j * cols + i + 1], c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
        var k = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0); if (k === 0 || k === 15) continue;
        var x = i * step, y = j * step, lp = function (p, q) { return (L - p) / (q - p); };
        var T = [x + step * lp(a, b), y], R = [x + step, y + step * lp(b, c)], B = [x + step * lp(d, c), y + step], Lf = [x, y + step * lp(a, d)];
        var seg = { 1: [Lf, B], 2: [B, R], 3: [Lf, R], 4: [T, R], 5: [Lf, T, B, R], 6: [T, B], 7: [Lf, T], 8: [Lf, T], 9: [T, B], 10: [T, R, Lf, B], 11: [T, R], 12: [Lf, R], 13: [B, R], 14: [Lf, B] }[k];
        for (var s = 0; s < seg.length; s += 2) { ctx.moveTo(seg[s][0], seg[s][1]); ctx.lineTo(seg[s + 1][0], seg[s + 1][1]); }
      }
      ctx.stroke();
    });
  }
  var topo = document.getElementById("curvas");
  if (topo && topo.getContext) {
    var t0 = performance.now();
    var draw = function (now) {
      var r = topo.getBoundingClientRect(); if (!r.width) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      if (topo.width !== Math.round(r.width * dpr)) { topo.width = r.width * dpr; topo.height = r.height * dpr; }
      var ctx = topo.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, r.width, r.height);
      var t = reduce ? 0 : (now - t0) / 9000; ctx.lineWidth = 1;
      contours(ctx, r.width, r.height, t, 0.4, [-1.4, -1, -.6, -.2, .2, .6, 1, 1.4], function (i) {
        return i === 4 ? css("--teal") : i === 1 ? "rgba(193,98,16,.32)" : i === 6 ? "rgba(127,123,208,.42)" : css("--contour");
      }, 10);
    };
    var loop = function (now) { draw(now); if (!reduce) requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  /* ---------- Texto: palabras que suben y aparición al desplazarse ---------- */
  function split(el) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", n++); s.textContent = p; frag.appendChild(s);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    })(el);
    el.style.setProperty("--n", n);
  }
  document.querySelectorAll(".split").forEach(split);
  document.querySelectorAll(".eyebrow.tw").forEach(function (e) { e.style.setProperty("--c", e.textContent.length); });

  /* Notas a mano retiradas */
  false && (function () {
    document.querySelectorAll(".band:not(.descubre) .head h2, .base h2").forEach(function (h) {
      if (h.querySelector(".gar")) return;
      h.classList.add("con-gar");
      h.insertAdjacentHTML("beforeend", '<svg class="gar rv" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 9C45 3 85 12 125 7S178 4 197 8"/></svg>');
    });
    function nota(sitio, txt, cls) {
      sitio.insertAdjacentHTML("beforeend", '<div class="nota-v ' + cls + ' rv" aria-hidden="true"><span class="nv-txt"></span>' +
        '<svg class="nv-flecha" viewBox="0 0 90 70"><path pathLength="1" d="M6 6C40 2 70 20 78 60"/><path pathLength="1" d="M66 52L78 60L84 47" style="animation-delay:1.8s"/></svg></div>');
      sitio.lastElementChild.querySelector(".nv-txt").textContent = txt;
    }
    var NOTAS = { "1": "primera cerradura", "2": "ve más allá de lo visible", "3": "cada decisión cuenta", "4": "la última pieza" };
    var prog = document.querySelector(".reto-prog[data-n]");
    var txt = prog ? NOTAS[prog.getAttribute("data-n")] : (document.querySelector(".bases") ? "léelas antes de jugar" : null);
    var sitio = document.querySelector(".reto-hero .wrap");
    if (txt && sitio) nota(sitio, txt, "nv-reto");
    var ilu = document.querySelector(".hero-ilu");
    if (ilu) nota(ilu, "4 cerraduras, 1 llave", "nv-hero");
  })();

  var marcar = function (el) { el.classList.add("in"); };
  if (reduce || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".split,.rv,.tw").forEach(marcar);
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { marcar(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".split,.rv,.tw").forEach(function (el) { io.observe(el); });
  }

  /* ---------- Ilustración: detener la animación SVG si se pidió reducir movimiento ---------- */
  if (reduce) document.querySelectorAll("svg.anim-svg").forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });

  /* ---------- Llave que se arma con los fragmentos ---------- */
  function pintarLlave() {
    var ll = (window.OMCT_Cerradura && OMCT_Cerradura.leerLlavero()) || {};
    for (var n = 1; n <= 4; n++) {
      var p = document.getElementById("llave-" + n);
      if (p) p.classList.toggle("lleno", !!ll[n]);
    }
  }
  document.addEventListener("DOMContentLoaded", pintarLlave);
  pintarLlave();
})();
