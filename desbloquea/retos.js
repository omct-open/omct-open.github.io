/* OMCT · Desbloquea el Observatorio · Movimiento compartido de las páginas de reto:
   progreso, aparición de secciones, candado que reacciona a la llave y celebración.
   Se carga antes de animaciones.js. Respeta «reducir movimiento». */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var colorReto = getComputedStyle(document.body).getPropertyValue("--c").trim() || "#4366AF";
  function llavero() { try { return JSON.parse(localStorage.getItem("omct-llavero-v1") || "{}") || {}; } catch (e) { return {}; } }

  /* ---------- Progreso: cuatro cerraduras ---------- */
  function pintarProgreso() {
    var cfg = window.OMCT_ETAPAS, ll = llavero();
    document.querySelectorAll(".reto-prog").forEach(function (ol) {
      var n = +ol.getAttribute("data-n"); ol.innerHTML = "";
      (cfg ? cfg.etapas : [1, 2, 3, 4].map(function (k) { return { n: k, color: colorReto }; })).forEach(function (e) {
        var li = document.createElement("li"); li.style.setProperty("--pc", e.color);
        if (e.n === n) li.className = "aqui"; else if (ll[e.n]) li.className = "hecho";
        li.title = "Cerradura 0" + e.n + (ll[e.n] ? " · abierta" : "");
        ol.appendChild(li);
      });
      var s = document.createElement("small"); s.textContent = n + " de 4"; ol.appendChild(s);
      ol.setAttribute("aria-label", "Cerradura " + n + " de 4");
    });
  }
  pintarProgreso();

  /* ---------- Secciones que aparecen al desplazarse ---------- */
  var cuerpo = document.querySelector(".etapa > .wrap");
  if (cuerpo) Array.prototype.forEach.call(cuerpo.children, function (el) {
    if (el.hidden) return;
    el.classList.add("rv");
  });

  /* Elementos que arrancan su animación al verse: [data-anima] recibe .vivo */
  var vivos = document.querySelectorAll("[data-anima]");
  if (reduce || !("IntersectionObserver" in window)) vivos.forEach(function (el) { el.classList.add("vivo"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vivo"); e.target.dispatchEvent(new Event("vivo")); io.unobserve(e.target); } });
    }, { threshold: 0.3 });
    vivos.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Candado junto al campo de la llave ---------- */
  function candado() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 52 56"); s.setAttribute("class", "reto-candado"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path class="arco" d="M16 22v-6a10 10 0 0 1 20 0v6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="8" y="22" width="36" height="28" rx="6" fill="currentColor"/>' +
      '<circle cx="26" cy="34" r="4" fill="#fff"/><rect x="24.5" y="35" width="3" height="8" rx="1.5" fill="#fff"/>';
    return s;
  }
  document.querySelectorAll("form[data-cerradura] > label").forEach(function (lab) {
    var fila = document.createElement("div"); fila.className = "llave-fila";
    lab.parentNode.insertBefore(fila, lab); fila.append(candado(), lab);
  });

  function sacudir(el) { if (!el) return; el.classList.remove("sacude"); void el.getBoundingClientRect(); el.classList.add("sacude"); }

  /* Las letras del fragmento aparecen una por una */
  function letras(raiz) {
    (raiz || document).querySelectorAll(".res-frag b").forEach(function (b) {
      if (b.dataset.partido) return; b.dataset.partido = "1";
      var t = b.textContent; b.textContent = ""; b.setAttribute("aria-label", t);
      Array.prototype.forEach.call(t, function (ch, i) { var x = document.createElement("i"); x.textContent = ch; x.style.setProperty("--i", i); x.setAttribute("aria-hidden", "true"); b.appendChild(x); });
    });
  }

  /* ---------- Confeti ---------- */
  function fiesta(colores) {
    if (reduce) return;
    colores = colores || [colorReto, "#4167BC", "#2E8F7A", "#C16210", "#7F7BD0", "#F2C14E"];
    var cv = document.createElement("canvas"); cv.className = "confeti"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; var cx = cv.getContext("2d"); cx.scale(dpr, dpr);
    var ps = [];
    for (var i = 0; i < 140; i++) {
      var lado = i % 2 ? 1 : -1, a = (-Math.PI / 2) + lado * (0.25 + Math.random() * 0.55);
      var v = 9 + Math.random() * 9;
      ps.push({ x: lado < 0 ? W * 0.08 : W * 0.92, y: H * 0.95, vx: -lado * Math.abs(Math.cos(a)) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4,
        w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: colores[i % colores.length] });
    }
    var t0 = performance.now();
    (function cuadro(now) {
      var t = now - t0; cx.clearRect(0, 0, W, H);
      ps.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.99; p.vy *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.globalAlpha = Math.max(0, 1 - t / 3200);
        cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); cx.restore();
      });
      if (t < 3200) requestAnimationFrame(cuadro); else cv.remove();
    })(t0);
  }

  document.addEventListener("omct:fallo", function (e) { sacudir(e.detail && e.detail.form && e.detail.form.querySelector(".reto-candado")); });
  document.addEventListener("omct:abierta", function (e) {
    var f = e.detail && e.detail.form, c = f && f.querySelector(".reto-candado");
    if (c) c.classList.add("abierto");
    letras(e.detail && e.detail.el);
    fiesta();
    pintarProgreso();
    document.querySelectorAll(".reto-prog li.aqui").forEach(function (li) { li.classList.add("hecho"); });
  });

  /* ---------- Fondo de las portadas: una red de estaciones de observación ----------
     Nodos que derivan despacio, enlaces entre los cercanos y pulsos de datos que viajan por ellos. */
  (function () {
    var cv = document.getElementById("red-fondo"); if (!cv || !cv.getContext) return;
    var cx = cv.getContext("2d"), nodos = [], pulsos = [], W = 0, H = 0, dpr = 1, visible = true, ult = 0;
    var css = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
    var PAL = [colorReto, "#4167BC", "#2E8F7A", "#C16210", "#7F7BD0"];
    function hex(c, a) { var n = parseInt(c.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
    var s = 99; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function medir() {
      var r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
      var n = Math.round(Math.min(70, Math.max(24, W * H / 9000)));
      nodos = []; s = 99;
      for (var i = 0; i < n; i++) nodos.push({ x: rnd() * W, y: rnd() * H, vx: (rnd() - .5) * .18, vy: (rnd() - .5) * .18,
        est: rnd() < .22, c: PAL[Math.floor(rnd() * PAL.length)], f: rnd() * 6.28 });
    }
    var D = 150;
    function cuadro(now) {
      if (!visible && !reduce) { requestAnimationFrame(cuadro); return; }
      var dt = Math.min(50, now - (ult || now)); ult = now;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      var linea = css("--line") || "#D5DCE5";
      nodos.forEach(function (n) {
        if (!reduce) { n.x += n.vx * dt / 16; n.y += n.vy * dt / 16; }
        if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20; if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
      });
      var enlaces = [];
      for (var i = 0; i < nodos.length; i++) for (var j = i + 1; j < nodos.length; j++) {
        var a = nodos[i], b = nodos[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < D) {
          enlaces.push([a, b]);
          cx.strokeStyle = hex(a.est || b.est ? (a.est ? a.c : b.c) : "#7A8AA6", (1 - d / D) * (a.est || b.est ? .7 : .45));
          cx.lineWidth = a.est || b.est ? 1.4 : 1; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
        }
      }
      /* pulsos de datos */
      if (!reduce && enlaces.length && pulsos.length < 10 && Math.random() < .07) {
        var e = enlaces[Math.floor(Math.random() * enlaces.length)], ida = Math.random() < .5;
        pulsos.push({ a: ida ? e[0] : e[1], b: ida ? e[1] : e[0], t: 0, c: (e[0].est ? e[0] : e[1]).c });
      }
      pulsos = pulsos.filter(function (p) {
        p.t += dt / 1400; if (p.t >= 1) return false;
        var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        cx.fillStyle = hex(p.c, .9); cx.beginPath(); cx.arc(x, y, 3, 0, 6.29); cx.fill();
        cx.fillStyle = hex(p.c, .22); cx.beginPath(); cx.arc(x, y, 9, 0, 6.29); cx.fill();
        return true;
      });
      nodos.forEach(function (n) {
        if (n.est) {
          var lat = reduce ? 0 : (Math.sin(now / 900 + n.f) + 1) / 2;
          cx.strokeStyle = hex(n.c, .35 * (1 - lat)); cx.lineWidth = 1.2;
          cx.beginPath(); cx.arc(n.x, n.y, 6 + lat * 12, 0, 6.29); cx.stroke();
          cx.fillStyle = hex(n.c, .85); cx.beginPath(); cx.moveTo(n.x, n.y - 5.5); cx.lineTo(n.x + 5, n.y + 3.5); cx.lineTo(n.x - 5, n.y + 3.5); cx.closePath(); cx.fill();
        } else {
          cx.fillStyle = hex("#7A8AA6", .75); cx.beginPath(); cx.arc(n.x, n.y, 2.4, 0, 6.29); cx.fill();
        }
      });
      if (!reduce) requestAnimationFrame(cuadro);
    }
    medir();
    var tr = 0; addEventListener("resize", function () { clearTimeout(tr); tr = setTimeout(function () { medir(); if (reduce) requestAnimationFrame(cuadro); }, 150); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
    requestAnimationFrame(cuadro);
  })();

  window.OMCT_Retos = { fiesta: fiesta, letras: letras, sacudir: sacudir, progreso: pintarProgreso, reduce: reduce };
})();
