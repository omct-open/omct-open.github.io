/* OMCT · Sala de fundadores: certificado (imagen y PDF), registro para premios y adelanto.
   El contenido de la sala llega cifrado; este archivo solo le da vida cuando se abre.
   El registro se guarda en la base de datos del artefacto cuando está disponible;
   si no lo está (por ejemplo, en GitHub Pages), se prepara un correo para el OMCT. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CONTACTO = "omct.contacto@gmail.com";
  /* Formulario de Google de la cuenta del OMCT que recibe los registros */
  var GFORM = "https://docs.google.com/forms/d/e/1FAIpQLSeJOI5GHH67XHcypteIAR9kJFJDkEWB_mFvjFQZAXtODOBzpg/formResponse";
  var GCAMPOS = { nombre: "entry.665875284", correo: "entry.800331015", entidad: "entry.206645746", region: "entry.1446802239", edad: "entry.991613980",
    permiso: "entry.1201972174", r1: "entry.709416149", r2: "entry.524548442", r3: "entry.1615036041", r4: "entry.966591519",
    llave: "entry.2134520521", enviado: "entry.2100210888", acepto: "entry.1504876041", previo: "entry.533980840" };
  var CIERRE = new Date("2026-12-31T23:59:59-06:00").getTime();
  var REGION = { "Baja California": "Noroeste", "Baja California Sur": "Pacífico", "Nayarit": "Pacífico", "Sinaloa": "Pacífico", "Sonora": "Pacífico", "Quintana Roo": "Sureste" };
  function regionDe(ent) { return REGION[ent] || "Centro"; }
  async function enviarGoogle(reg) {
    var datos = new URLSearchParams();
    Object.keys(GCAMPOS).forEach(function (k) {
      var v = reg[k];
      if (k === "edad") v = reg.edad === "menor" ? "Menos de 18" : "18 o más";
      if (k === "permiso") v = reg.edad === "menor" ? (reg.permiso ? "Sí" : "No") : "No aplica";
      if (k === "acepto") v = "Sí";
      datos.append(GCAMPOS[k], v == null ? "" : String(v));
    });
    var ctl = "AbortController" in window ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    try {
      /* Google no deja leer la respuesta (modo no-cors): si la petición sale sin error, el registro llegó */
      await fetch(GFORM, { method: "POST", mode: "no-cors", body: datos, signal: ctl ? ctl.signal : undefined });
      return true;
    } catch (e) { return false; } finally { clearTimeout(t); }
  }
  var FRAG = [["OBSERVA", "#4167BC", "Territorio"], ["MÉXICO", "#2E8F7A", "Teledetección"], ["POR", "#C16210", "Biósfera"], ["ESFERAS", "#2B8A94", "Geósfera"]];
  /* Capacidades del artefacto (en claude.ai). Fuera de ahí, o si tardan, se usa el plan B */
  function capa(n, ms) {
    var p; try { p = window.claude && window.claude.use ? window.claude.use(n) : null; } catch (e) { p = null; }
    if (!p) return Promise.resolve(null);
    return Promise.race([Promise.resolve(p).catch(function () { return null; }), new Promise(function (ok) { setTimeout(function () { ok(null); }, ms || 6000); })]);
  }

  /* ---------- Certificado dibujado en lienzo ---------- */
  function cargar(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function folio(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return "OMCT-F-" + (h >>> 0).toString(36).toUpperCase().slice(0, 6).padStart(6, "0"); }
  function ajustar(cx, txt, max, tam, fuente) { var t = tam; do { cx.font = fuente.replace("{t}", t); t -= 2; } while (cx.measureText(txt).width > max && t > 30); }
  async function dibujarCert(nombre) {
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}
    var iso = await cargar("omct-isotipo-512.png");
    var W = 2000, H = 1414, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var cx = cv.getContext("2d"), SERIF = '"Newsreader", Georgia, serif', SANS = '"IBM Plex Sans", system-ui, sans-serif', MONO = '"IBM Plex Mono", ui-monospace, monospace';
    cx.fillStyle = "#FFFDF6"; cx.fillRect(0, 0, W, H);
    /* red de estaciones en las esquinas, muy tenue */
    var s = 7; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var pts = []; for (var i = 0; i < 70; i++) { var esq = i % 4; pts.push([(esq % 2 ? W - 60 - r() * 420 : 60 + r() * 420), (esq < 2 ? 60 + r() * 300 : H - 60 - r() * 300)]); }
    cx.lineWidth = 1.4;
    for (i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) { var d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d < 120) { cx.strokeStyle = "rgba(65,103,188," + (0.16 * (1 - d / 120)) + ")"; cx.beginPath(); cx.moveTo(pts[i][0], pts[i][1]); cx.lineTo(pts[j][0], pts[j][1]); cx.stroke(); } }
    pts.forEach(function (p, k) { cx.fillStyle = k % 7 ? "rgba(122,138,166,.35)" : "rgba(193,98,16,.45)"; cx.beginPath(); cx.arc(p[0], p[1], k % 7 ? 3 : 5, 0, 6.29); cx.fill(); });
    /* marcos */
    cx.strokeStyle = "#0C193A"; cx.lineWidth = 8; cx.strokeRect(50, 50, W - 100, H - 100);
    cx.lineWidth = 2; cx.strokeRect(72, 72, W - 144, H - 144);
    var cols = ["#4167BC", "#40ADB8", "#7F7BD0", "#C16210", "#41B79D"];
    cols.forEach(function (c, k) { cx.fillStyle = c; cx.fillRect(72 + k * (W - 144) / 5, 72, (W - 144) / 5, 10); });
    /* encabezado */
    if (iso) cx.drawImage(iso, W / 2 - 80, 140, 160, 160);
    cx.textAlign = "center"; cx.fillStyle = "#A54402"; cx.font = "500 30px " + MONO;
    if ("letterSpacing" in cx) cx.letterSpacing = "6px";
    cx.fillText("OBSERVATORIO MEXICANO DE CIENCIAS DE LA TIERRA", W / 2, 360);
    if ("letterSpacing" in cx) cx.letterSpacing = "0px";
    cx.fillStyle = "#0C193A"; cx.font = "500 92px " + SERIF; cx.fillText("Certificado de Observador/a fundador/a", W / 2, 490);
    cx.fillStyle = "#55627A"; cx.font = "400 36px " + SANS; cx.fillText("Se otorga a", W / 2, 580);
    cx.fillStyle = "#0C193A"; ajustar(cx, nombre, 1400, 124, "italic 500 {t}px " + SERIF); cx.fillText(nombre, W / 2, 725);
    cx.strokeStyle = "#0C193A"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(W / 2 - 620, 765); cx.lineTo(W / 2 + 620, 765); cx.stroke();
    cx.fillStyle = "#33405A"; cx.font = "400 34px " + SANS;
    cx.fillText("por abrir las cuatro cerraduras de «Desbloquea el Observatorio»", W / 2, 840);
    cx.fillText("antes de la apertura del OMCT, el 1 de enero de 2027.", W / 2, 890);
    /* cuatro sellos con la llave */
    var y0 = 1050, paso = 330, x0 = W / 2 - paso * 1.5;
    FRAG.forEach(function (f, k) {
      var x = x0 + k * paso;
      cx.fillStyle = f[1]; cx.globalAlpha = .12; cx.beginPath(); cx.arc(x, y0, 92, 0, 6.29); cx.fill(); cx.globalAlpha = 1;
      cx.strokeStyle = f[1]; cx.lineWidth = 4; cx.setLineDash([6, 8]); cx.beginPath(); cx.arc(x, y0, 92, 0, 6.29); cx.stroke(); cx.setLineDash([]);
      cx.fillStyle = f[1]; cx.beginPath(); cx.arc(x, y0, 68, 0, 6.29); cx.fill();
      cx.fillStyle = "#fff"; cx.font = "600 26px " + MONO; cx.fillText("0" + (k + 1), x, y0 - 14);
      ajustar(cx, f[0], 120, 30, "600 {t}px " + MONO); cx.fillText(f[0], x, y0 + 26);
      cx.fillStyle = "#55627A"; cx.font = "400 26px " + SANS; cx.fillText(f[2], x, y0 + 140);
    });
    /* pie */
    cx.fillStyle = "#55627A"; cx.font = "400 26px " + MONO;
    cx.textAlign = "left"; cx.fillText("Diciembre de 2026", 130, H - 120);
    cx.textAlign = "right"; cx.fillText("Folio " + folio(nombre + "|OBSERVA MEXICO POR ESFERAS"), W - 130, H - 120);
    cx.textAlign = "center"; cx.fillText("omct-open.github.io", W / 2, H - 120);
    return cv;
  }
  function archivo(nombre) { return "certificado-omct-" + (nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fundador") + ".png"; }

  function certificado(raiz) {
    var nom = raiz.querySelector("#cert-nombre"), crear = raiz.querySelector("#cert-crear"), marco = raiz.querySelector("#cert"), img = raiz.querySelector("#cert-img");
    var acc = raiz.querySelector("#cert-acciones"), bajar = raiz.querySelector("#cert-bajar"), imp = raiz.querySelector("#cert-imprimir"), aviso = raiz.querySelector("#cert-aviso");
    var blob = null, nombreActual = "";
    async function hacer() {
      var n = nom.value.trim().replace(/\s+/g, " ");
      if (!n) { nom.classList.add("invalido"); nom.focus(); return; }
      nom.classList.remove("invalido"); crear.disabled = true; crear.textContent = "Creando…";
      var cv = await dibujarCert(n);
      img.src = cv.toDataURL("image/png"); nombreActual = n;
      blob = await new Promise(function (ok) { cv.toBlob(ok, "image/png"); });
      marco.hidden = false; acc.hidden = false; aviso.textContent = "";
      crear.disabled = false; crear.textContent = "Actualizar certificado";
      if (!reduce) marco.scrollIntoView({ behavior: "smooth", block: "center" });
      if (window.OMCT_Retos) OMCT_Retos.fiesta();
    }
    crear.addEventListener("click", hacer);
    nom.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); hacer(); } });
    bajar.addEventListener("click", async function () {
      if (!blob) return;
      var fn = archivo(nombreActual), dl = await capa("downloads", 4000);
      if (dl) {
        try { await dl.save({ filename: fn, data: blob }); aviso.textContent = "Listo: tu certificado se descargó."; }
        catch (e) { aviso.textContent = e && e.code === "declined" ? "No se descargó. Puedes intentarlo de nuevo cuando quieras." : "No se pudo descargar aquí. Prueba con «Imprimir o guardar como PDF»."; }
        return;
      }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      aviso.textContent = "Listo: revisa tus descargas.";
    });
    imp.addEventListener("click", function () { window.print(); });
  }

  /* ---------- Registro para premios ---------- */
  function premios(raiz, llave) {
    var f = raiz.querySelector("#premios-form"), estado = raiz.querySelector("#pf-estado"), boton = raiz.querySelector("#pf-enviar");
    var permiso = raiz.querySelector("#pf-permiso"), listo = raiz.querySelector("#pf-listo"), listoTxt = raiz.querySelector("#pf-listo-txt");
    f.edad.addEventListener("change", function () { permiso.hidden = f.edad.value !== "menor"; });
    if (Date.now() > CIERRE) {
      f.hidden = true; listo.hidden = false;
      var ic = listo.querySelector("svg"); if (ic) ic.style.display = "none";
      listo.querySelector(".res-titulo").textContent = "El registro para premios ya cerró";
      listoTxt.textContent = "Cerró el 31 de diciembre a las 23:59 (hora del centro). Tu certificado sigue disponible aquí arriba. Los resultados se publicarán en el sitio y en nuestras redes.";
      return;
    }
    /* si ya envió desde este navegador, mostrarlo */
    try { var viejo = localStorage.getItem("omct-registro-enviado"); if (viejo && !localStorage.getItem("omct-registro-enviado-v2")) { var av = document.createElement("p"); av.className = "aviso-previo"; av.style.cssText = "border:2px solid #C16210;border-radius:12px;padding:.7rem 1rem;background:#F6E8DA;"; av.textContent = "Detectamos un registro anterior desde este navegador (" + new Date(viejo).toLocaleString("es-MX") + "). Por una falla técnica no se guardó: vuelve a enviarlo y respetaremos esa hora."; f.parentNode.insertBefore(av, f); } } catch (eP) {}
      try { var prev = localStorage.getItem("omct-registro-enviado-v2"); if (prev) { f.hidden = true; listo.hidden = false; listoTxt.textContent = "Ya enviaste tu registro desde este navegador el " + new Date(prev).toLocaleString("es-MX") + ". Si ganas, te escribiremos."; } } catch (e) {}
    function validar() {
      var malos = [];
      ["nombre", "correo", "entidad", "edad", "r1", "r2", "r3", "r4"].forEach(function (k) {
        var el = f[k], v = el.value.trim(), ok = !!v && (k !== "correo" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) && (!/^r\d$/.test(k) || v.length >= 15);
        el.classList.toggle("invalido", !ok); if (!ok) malos.push(el);
      });
      if (f.edad.value === "menor" && !f.permiso.checked) malos.push(f.permiso);
      if (!f.acepto.checked) malos.push(f.acepto);
      return malos;
    }
    f.addEventListener("input", function (e) { if (e.target.classList.contains("invalido")) e.target.classList.remove("invalido"); });
    f.addEventListener("submit", async function (e) {
      e.preventDefault();
      var malos = validar();
      if (malos.length) {
        estado.textContent = f.acepto.checked || malos[0] !== f.acepto ? "Revisa los campos marcados. Cada respuesta necesita al menos una frase." : "Para enviar, marca la casilla de aceptación.";
        if (malos[0] === f.permiso) estado.textContent = "Si tienes menos de 18 años, marca la casilla de permiso.";
        malos[0].focus(); if (window.OMCT_Retos) OMCT_Retos.sacudir(boton); return;
      }
      var reg = { previo: (function () { try { return localStorage.getItem("omct-registro-enviado") || ""; } catch (eV) { return ""; } })(), nombre: f.nombre.value.trim(), correo: f.correo.value.trim(), entidad: f.entidad.value, edad: f.edad.value, permiso: !!f.permiso.checked,
        r1: f.r1.value.trim(), r2: f.r2.value.trim(), r3: f.r3.value.trim(), r4: f.r4.value.trim(), llave: llave, enviado: new Date().toISOString(), region: regionDe(f.entidad.value) };
      boton.disabled = true; boton.textContent = "Enviando…"; estado.textContent = "";
      /* 1) Formulario de Google del OMCT (sitio público). 2) Base de datos del artefacto (vista de revisión en claude.ai). 3) Correo. */
      var guardado = await enviarGoogle(reg);
      if (!guardado) try {
        var db = await capa("db", 8000);
        var user = db ? await capa("user") : null, id = user ? await user.id() : null;
        if (db && id) { await db.doc("registros/" + id).set(reg); guardado = true; }
      } catch (err) { guardado = false; }
      boton.disabled = false; boton.textContent = "Enviar mi registro";
      if (guardado) {
        try { localStorage.setItem("omct-registro-enviado-v2", reg.enviado); } catch (e2) {}
        f.hidden = true; listo.hidden = false;
        listoTxt.textContent = "Guardamos tu participación con la hora de envío (" + new Date(reg.enviado).toLocaleString("es-MX") + "). Si ganas, te escribiremos a " + reg.correo + ".";
        if (window.OMCT_Retos) OMCT_Retos.fiesta();
        return;
      }
      /* Sin base de datos: se prepara el correo con todo el registro */
      var cuerpo = "Registro para los premios · Desbloquea el Observatorio\n\nNombre: " + reg.nombre + "\nCorreo: " + reg.correo + "\nEntidad: " + reg.entidad +
        "\nRegión: " + reg.region + "\nEdad: " + (reg.edad === "menor" ? "menos de 18 (con permiso)" : "18 o más") + "\nLlave: " + reg.llave + "\nEnviado: " + reg.enviado +
        "\n\n01 · " + reg.r1 + "\n\n02 · " + reg.r2 + "\n\n03 · " + reg.r3 + "\n\n04 · " + reg.r4;
      location.href = "mailto:" + CONTACTO + "?subject=" + encodeURIComponent("Registro de premios · " + reg.nombre + " · " + reg.entidad) + "&body=" + encodeURIComponent(cuerpo);
      estado.textContent = "Abrimos tu app de correo con el registro listo: solo envíalo. Si no se abrió, escríbenos a " + CONTACTO + ".";
    });
  }

  /* ---------- Adelanto ---------- */
  function adelanto(raiz) {
    var bloque = raiz.querySelector(".adelanto"); if (!bloque) return;
    /* Se quita la frase «Tú ya conoces una muestra…» del texto cifrado de la sala */
    bloque.querySelectorAll("p").forEach(function (p) {
      var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue.indexOf("Tú ya conoces una muestra") > -1) n.nodeValue = n.nodeValue.replace(/\s*Tú ya conoces una muestra de cada una: las viste en las cuatro cerraduras\.?/, "");
        if (n.nodeValue.indexOf("Toca cualquiera") > -1) n.nodeValue = n.nodeValue.replace(/\s*Toca cualquiera para saber qué es\.?/, "");
      }
    });
    if (reduce || !("IntersectionObserver" in window)) bloque.classList.add("vivo");
    else { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { bloque.classList.add("vivo"); io.disconnect(); } }, { threshold: .25 }); io.observe(bloque); }
    var giro = bloque.querySelector(".ad-giro"), sats = bloque.querySelectorAll(".ad-sat"), chips = bloque.querySelectorAll(".ad-chip"), det = bloque.querySelector("#ad-detalle");
    function elegir(ch) {
      var r = ch.dataset.r;
      chips.forEach(function (c) { c.classList.toggle("foco", c === ch); });
      sats.forEach(function (s) { s.classList.toggle("foco", s.dataset.r === r); });
      giro.classList.add("hay-foco");
      det.innerHTML = ""; det.style.setProperty("--pc", ch.style.getPropertyValue("--pc")); det.classList.add("lleno");
      var t = document.createElement("p"); t.className = "ad-det-t"; t.textContent = ch.dataset.t;
      var d = document.createElement("p"); d.className = "ad-det-d"; d.textContent = ch.dataset.d;
      var f = document.createElement("p"); f.className = "ad-det-f"; f.textContent = "Ideal para: " + ch.dataset.f;
      det.append(t, d, f);
      det.classList.remove("cambia"); void det.offsetWidth; det.classList.add("cambia");
    }
    chips.forEach(function (c) { c.addEventListener("click", function () { elegir(c); }); c.addEventListener("mouseenter", function () { elegir(c); }); });
    /* Los nombres ya no se muestran al lado: cada bolita de la órbita lleva su ícono y, al tocarla, abre su ficha abajo */
    if (!det.classList.contains("lleno")) { det.innerHTML = ""; var ay = document.createElement("p"); ay.className = "ad-det-d"; ay.textContent = "Toca una bolita del logotipo para ver qué es cada recurso."; det.append(ay); }
    var IC = {
      infograf: "M5 19v-8M10 19V6M15 19v-5M20 19V9", tutorial: "M8 5l11 7-11 7z", guia: "M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z",
      material: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3", problem: "M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7V15M12 18.5v.01", cuaderno: "M6 3h12v18H6zM9 3v18M12 8h4M12 12h4",
      mapa: "M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11zM12 10.5v.01", datos: "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
      dilo: "M4 5h16v11H9l-5 4z", caso: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20", articulo: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
      podcast: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4", video: "M3 7h12v10H3zM15 10l6-3v10l-6-3z",
      curso: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"
    };
    var EXTRA = ["M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.9.7 1.5 1.6 1.5 2.6V17h4v-.5c0-1 .6-1.9 1.5-2.6A6 6 0 0 0 12 3z", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 2.5 15.5 0 18M12 3c-2.5 2.5-2.5 15.5 0 18",
      "M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10", "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5", "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
      "M4 7h4l2-3h4l2 3h4v12H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M8 8l-4 4 4 4M16 8l4 4-4 4", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "M12 3v18M3 12h18M6 6l12 12M18 6 6 18"];
    var usados = {}, extra = 0, NSV = "http://www.w3.org/2000/svg";
    function sinAc(t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
    function iconoDe(nom) {
      var n = sinAc(nom);
      for (var k in IC) if (n.indexOf(k) > -1 && !usados[k]) { usados[k] = 1; return IC[k]; }
      return EXTRA[extra++ % EXTRA.length];
    }
    var pos = [];
    sats.forEach(function (s) { pos.push([parseFloat(s.getAttribute("cx")) || 0, parseFloat(s.getAttribute("cy")) || 0]); });
    var minD = 999;
    for (var a = 0; a < pos.length; a++) for (var b = a + 1; b < pos.length; b++) minD = Math.min(minD, Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]));
    var rad = Math.max(8, Math.min(14, minD / 2 - 1.5));
    sats.forEach(function (s, k) {
      var ch = Array.prototype.filter.call(chips, function (c) { return c.dataset.r === s.dataset.r; })[0]; if (!ch) return;
      var nom = ch.dataset.t || ch.textContent.trim();
      s.setAttribute("r", rad.toFixed(1));
      s.setAttribute("tabindex", "0"); s.setAttribute("role", "button"); s.setAttribute("aria-label", nom);
      var fuera = document.createElementNS(NSV, "g"); fuera.setAttribute("class", "ad-ic"); fuera.setAttribute("aria-hidden", "true");
      fuera.setAttribute("transform", (s.getAttribute("transform") || "") + " translate(" + pos[k][0] + " " + pos[k][1] + ")");
      fuera.style.setProperty("--i", s.style.getPropertyValue("--i") || k);
      var gira = document.createElementNS(NSV, "g"); gira.setAttribute("class", "ad-ic-rot");
      var tam = rad * 1.25 / 24, p = document.createElementNS(NSV, "path");
      p.setAttribute("d", iconoDe(nom)); p.setAttribute("transform", "scale(" + tam.toFixed(3) + ") translate(-12 -12)");
      p.setAttribute("fill", "none"); p.setAttribute("stroke", "#fff"); p.setAttribute("stroke-width", "2.2"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
      gira.appendChild(p); fuera.appendChild(gira); s.parentNode.insertBefore(fuera, s.nextSibling);
      s.addEventListener("click", function () { elegir(ch); });
      s.addEventListener("mouseenter", function () { elegir(ch); });
      s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(ch); } });
    });
  }

  /* Rayos que giran detrás del logotipo de la portada */
  function rayos(raiz) {
    var g = raiz.querySelector(".sala-rayos-g"); if (!g) return;
    var cols = ["#4167BC", "#41B79D", "#C16210", "#40ADB8"], s = "";
    for (var i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2, a2 = a + Math.PI / 48; s += '<path d="M200 200L' + (200 + 200 * Math.cos(a)).toFixed(1) + " " + (200 + 200 * Math.sin(a)).toFixed(1) + "L" + (200 + 200 * Math.cos(a2)).toFixed(1) + " " + (200 + 200 * Math.sin(a2)).toFixed(1) + 'Z" fill="' + cols[i % 4] + '" opacity=".14"/>'; }
    g.innerHTML = s;
  }

  window.OMCT_Sala = {
    iniciar: function (raiz, llave) { rayos(raiz); certificado(raiz); premios(raiz, llave); adelanto(raiz); }
  };
})();
