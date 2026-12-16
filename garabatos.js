/* Garabatos a mano · OMCT (v1). Capa decorativa: si falla, el sitio sigue igual. */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  /* Letra manuscrita (la misma familia del calendario) */
  if (!document.getElementById("gb-fuente")) {
    var l = document.createElement("link"); l.id = "gb-fuente"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap"; document.head.appendChild(l);
  }
  /* Filtro de grafito: tiembla un poco el borde para que parezca lápiz */
  var defs = document.createElementNS(NS, "svg"); defs.setAttribute("width", "0"); defs.setAttribute("height", "0");
  defs.setAttribute("aria-hidden", "true"); defs.style.position = "absolute";
  defs.innerHTML = '<filter id="gb-grafito" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>';
  document.body.appendChild(defs);

  var D = {
    sub:    { vb: "0 0 200 20", ps: ["M4 9C48 4 104 5 196 7", "M22 15C76 11 132 12 186 14"], ar: "none" },
    ray:    { vb: "0 0 24 24",  ps: ["M3 5L9 9", "M2 12.5L9.5 12.3", "M3.5 20L9.5 15.5"] },
    circ:   { vb: "0 0 120 50", ps: ["M74 7C44 2 9 9 6 25C3 41 38 47 70 45C101 43 117 33 113 19C109 7 86 3 56 8"], ar: "none" },
    izq:    { vb: "0 0 60 36",  ps: ["M57 8C44 3 26 6 7 24", "M5 13L6.5 25L18 26"] },
    check:  { vb: "0 0 24 24",  ps: ["M3 13C5.5 14.5 7.5 17 9 20C12 12 16 7 22 3"] },
    chispa: { vb: "0 0 24 24",  ps: ["M12 2.5L12.3 8.5", "M12.2 15.5L11.8 21.5", "M2.5 12.3L8.5 11.9", "M15.5 12L21.5 12.4", "M5.5 5.5L8.6 8.4", "M16 15.8L18.6 18.5"] },
    admira: { vb: "0 0 36 40",  ps: ["M10 4C10.5 12 11 19 11.6 25", "M11.8 32.5L12 33.2", "M24 8C23.6 14 23.4 19 23.2 23", "M23 29.8L23.2 30.4"] },
    rayI:   { vb: "0 0 32 40",  ps: ["M28 12L14 4", "M27 20L8 20", "M28 28L14 36"] },
    abajo:  { vb: "0 0 44 48",  ps: ["M4 6C22 4 34 14 32 40", "M23 32L32 42L39 30"] },
    rayD:   { vb: "0 0 32 40",  ps: ["M4 12L18 4", "M5 20L24 20", "M4 28L18 36"] }
  };
  function trazo(tipo, cls, retraso) {
    var d = D[tipo], s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", d.vb); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    if (d.ar) s.setAttribute("preserveAspectRatio", d.ar);
    s.setAttribute("class", "gb gb-lapiz " + cls);
    if (retraso) s.style.setProperty("--gd", retraso);
    d.ps.forEach(function (p, i) { var e = document.createElementNS(NS, "path"); e.setAttribute("d", p); e.setAttribute("pathLength", "1"); e.style.setProperty("--pi", i); s.appendChild(e); });
    return s;
  }
  var io = (!reduce && "IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" }) : null;
  function ver(el) { if (io) io.observe(el); else el.classList.add("in"); return el; }
  function poner(host, hostCls, tipo, cls, retraso) {
    if (!host || host.querySelector(":scope > .gb." + cls)) return;
    host.classList.add(hostCls); host.appendChild(ver(trazo(tipo, cls, retraso)));
  }

  /* 1 y 2 · Portada */
  var em = document.querySelector(".hero h1 em");
  if (em) { var ws = em.querySelectorAll(".w"), ult = ws.length ? ws[ws.length - 1] : em; poner(ult, "gb-sub-h", "sub", "gb-sub", "1.2s"); }
  poner(document.querySelector(".hero .reloj-lbl"), "gb-ray-h", "ray", "gb-ray", ".8s");

  /* 4 · Chispa en Reconocimientos */
  var tp = document.getElementById("t-premios");
  if (tp) { var s2 = document.createElement("span"); s2.className = "gb-chispa-h"; while (tp.firstChild) s2.appendChild(tp.firstChild); tp.appendChild(s2); poner(s2, "gb-chispa-h", "chispa", "gb-chispa", ".5s"); }

  /* 5 y 6 · Bases */
  poner(document.querySelector(".destacado.dest-cert"), "dest-cert", "admira", "gb-admira", ".4s");
  document.querySelectorAll(".bases .base ul:not([class])").forEach(function (u) { u.classList.add("gb-lista"); });

  /* 3 · Tablero (se vuelve a pintar a menudo, así que se decora cada vez) */
  function tablero() {
    var t = document.getElementById("tablero"); if (!t) return;
    var primera = t.querySelector(".cerradura.abierta");
    t.querySelectorAll(".cerradura").forEach(function (c) {
      var est = c.querySelector(".c-estado"); if (!est || est.querySelector(".gb")) return;
      if (c === primera) {
        poner(est, "gb-circ-h", "circ", "gb-circ", ".6s");
        if (!c.querySelector(".gb-empieza")) {
          var n = document.createElement("span"); n.className = "gb-mano gb-nota gb-empieza"; n.setAttribute("aria-hidden", "true");
          n.textContent = "¡empieza aquí!"; n.style.setProperty("--gd", "1.3s");
          n.appendChild(trazo("izq", "gb-flecha-izq", "1.6s")); c.appendChild(ver(n));
          n.querySelectorAll(".gb").forEach(ver);
        }
      } else if (c.classList.contains("resuelta")) poner(est, "gb-check-h", "check", "gb-check", ".4s");
    });
  }
  var tb = document.getElementById("tablero");
  if (tb && "MutationObserver" in window) { new MutationObserver(function () { tablero(); }).observe(tb, { childList: true }); }
  tablero();

  /* 8 · Reto 1: nota a mano junto al título «Pistas», con flecha hacia las tarjetas */
  var hp = document.querySelector('section[aria-label="Pistas"] > h2');
  if (hp && !hp.querySelector(".gb-pistas")) {
    hp.classList.add("gb-pistas-h");
    var np = document.createElement("span"); np.className = "gb-mano gb-nota gb-pistas"; np.setAttribute("aria-hidden", "true");
    np.textContent = "4 pistas, 4 extremos"; np.style.setProperty("--gd", ".5s");
    np.appendChild(trazo("abajo", "gb-flecha-abajo", ".8s")); hp.appendChild(ver(np));
    np.querySelectorAll(".gb").forEach(ver);
  }

  /* 7 · Retos: festejo alrededor del fragmento ganado */
  function frags() {
    document.querySelectorAll(".res-frag").forEach(function (f) {
      if (f.querySelector(":scope > .gb")) return;
      f.classList.add("gb-frag-h"); f.appendChild(ver(trazo("rayI", "gb-rayos-i", ".9s"))); f.appendChild(ver(trazo("rayD", "gb-rayos-d", ".9s")));
    });
  }
  if ("MutationObserver" in window && document.querySelector(".reto-prog, .etapa")) new MutationObserver(frags).observe(document.body, { childList: true, subtree: true });
  frags();
})();
