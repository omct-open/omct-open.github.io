/* OMCT · Desbloquea el Observatorio
   - Tablero de cerraduras y cuentas regresivas (index.html).
   - Motor de cerraduras: comprueba una respuesta descifrando el contenido de la etapa.
     La respuesta nunca está escrita en el código: el contenido va cifrado (AES-GCM) con
     una clave derivada de la respuesta (PBKDF2-SHA-256). Si la respuesta es incorrecta,
     el descifrado falla. Los paquetes cifrados se generan con herramientas/cifrar_etapa.py.
   - El llavero (fragmentos obtenidos) se guarda solo en este navegador. */
(function () {
  "use strict";

  /* ---------- Llavero (almacenamiento local, con tolerancia a fallos) ---------- */
  var CLAVE_LLAVERO = "omct-llavero-v1";
  function leerLlavero() {
    try { return JSON.parse(localStorage.getItem(CLAVE_LLAVERO) || "{}") || {}; }
    catch (e) { return {}; }
  }
  function guardarFragmento(n, fragmento) {
    var ll = leerLlavero();
    ll[n] = fragmento;
    try { localStorage.setItem(CLAVE_LLAVERO, JSON.stringify(ll)); } catch (e) { /* modo privado: no se guarda */ }
    return ll;
  }

  /* ---------- Motor de cerraduras ---------- */
  function normalizar(txt) {
    return String(txt || "")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  function b64(s) {
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  /* paquete: {v, iter, sal, iv, ct} en base64, generado por cifrar_etapa.py */
  async function abrir(paquete, respuesta) {
    if (!window.crypto || !crypto.subtle) throw new Error("sin-cripto");
    var enc = new TextEncoder();
    var base = await crypto.subtle.importKey("raw", enc.encode(normalizar(respuesta)), "PBKDF2", false, ["deriveKey"]);
    var clave = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: b64(paquete.sal), iterations: paquete.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    try {
      var claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(paquete.iv) }, clave, b64(paquete.ct));
      return JSON.parse(new TextDecoder().decode(claro));
    } catch (e) {
      return null; /* respuesta incorrecta */
    }
  }

  /* Conecta un formulario de etapa: <form data-cerradura="N"> con un <input name="respuesta">,
     un <div data-resultado> y un <script type="application/json" id="paquete-N">. */
  function conectarFormulario(form) {
    var n = form.getAttribute("data-cerradura");
    var paquete = JSON.parse(document.getElementById("paquete-" + n).textContent);
    var paquetes = Array.isArray(paquete) ? paquete : [paquete]; /* varias formas válidas de la misma respuesta */
    var salida = form.querySelector("[data-resultado]");
    var boton = form.querySelector("button[type=submit]");
    var intentos = 0;

    function mostrar(contenido) {
      salida.hidden = false;
      salida.className = "resultado ok";
      salida.innerHTML = "";
      var h = document.createElement("p"); h.className = "res-titulo"; h.textContent = contenido.titulo || "¡Cerradura abierta!";
      var p = document.createElement("p"); p.textContent = contenido.mensaje || "";
      var f = document.createElement("p"); f.className = "res-frag";
      f.innerHTML = "Tu fragmento de la llave: <b></b>"; f.querySelector("b").textContent = contenido.fragmento;
      salida.append(h, p, f);
      if (contenido.pregunta) {
        var q = document.createElement("p"); q.className = "res-nota";
        q.textContent = "Para el formulario final, recuerda cómo lo resolviste: " + contenido.pregunta;
        salida.append(q);
      }
      var a = document.createElement("a"); a.href = "index.html"; a.className = "btn"; a.textContent = "Volver al tablero";
      salida.append(a);
      guardarFragmento(n, contenido.fragmento);
      document.dispatchEvent(new CustomEvent("omct:abierta", { detail: { n: n, form: form, el: salida } }));
    }

    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var r = form.querySelector("[name=respuesta]").value;
      if (!normalizar(r)) return;
      boton.disabled = true; boton.textContent = "Comprobando…";
      try {
        var contenido = null;
        for (var i = 0; i < paquetes.length && !contenido; i++) contenido = await abrir(paquetes[i], r);
        if (contenido) { mostrar(contenido); form.querySelector(".campo").hidden = true; }
        else {
          intentos++;
          document.dispatchEvent(new CustomEvent("omct:fallo", { detail: { n: n, form: form, el: salida } }));
          salida.hidden = false; salida.className = "resultado no";
          salida.textContent = intentos < 3
            ? "La cerradura no cede. Revisa las pistas e inténtalo de nuevo."
            : "La cerradura no cede. Tip: escribe solo la palabra o el nombre, sin frases. Acentos, mayúsculas y espacios no importan.";
        }
      } catch (e) {
        salida.hidden = false; salida.className = "resultado no";
        salida.textContent = "Tu navegador no permite comprobar la respuesta. Prueba con una versión reciente de Chrome, Firefox, Safari o Edge.";
      }
      boton.disabled = false; boton.textContent = "Probar la llave";
    });
  }

  /* ---------- Fechas ---------- */
  var MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  /* Fecha legible en hora del centro de México, sin depender de la zona del dispositivo */
  function fechaCentro(iso) {
    var d = new Date(new Date(iso).getTime() - 6 * 3600e3);
    var h = d.getUTCHours(), m = d.getUTCMinutes();
    return DIAS[d.getUTCDay()] + " " + d.getUTCDate() + " " + MESES[d.getUTCMonth()] + ", " +
      String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }
  function partes(ms) {
    ms = Math.max(0, ms);
    return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
  }
  function dos(n) { return String(n).padStart(2, "0"); }

  /* ---------- Tablero ---------- */
  function candadoSVG(abierto, color) {
    var arco = abierto
      ? '<path d="M16 22v-6a10 10 0 0 1 19.6-2.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'
      : '<path d="M16 22v-6a10 10 0 0 1 20 0v6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 52 56" aria-hidden="true" class="candado" style="color:' + color + '">' + arco +
      '<rect x="8" y="22" width="36" height="28" rx="6" fill="currentColor"/>' +
      '<circle cx="26" cy="34" r="4" fill="#fff"/><rect x="24.5" y="35" width="3" height="8" rx="1.5" fill="#fff"/></svg>';
  }

  /* Íconos clave de cada reto (trazo, 24 × 24) */
  var ICONOS = {
    1: '<circle cx="12" cy="12" r="9"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5"/><path d="M15.2 8.8 13.2 13.2 8.8 15.2 10.8 10.8z"/>',
    2: '<rect x="9.2" y="9.2" width="5.6" height="5.6" rx="1" transform="rotate(45 12 12)"/><path d="M9.6 9.6 7 7M14.4 14.4 17 17"/><path d="M3.5 6.5 6.5 3.5 9 6 6 9zM15 18l3-3 2.5 2.5-3 3z"/><path d="M16.5 3.6a4.2 4.2 0 0 1 3.9 3.9M16.2 6.3a1.8 1.8 0 0 1 1.5 1.5"/>',
    3: '<path d="M12 13.2c-3.8 0-5.8-2.8-5.8-7.6 3.8 0 5.8 2.4 5.8 5.8 0-3.4 2-5.8 5.8-5.8 0 4.8-2 7.6-5.8 7.6z"/><path d="M2.5 17.2c2 0 2-1.4 4.4-1.4s2.4 1.4 4.6 1.4 2.4-1.4 4.6-1.4 2.4 1.4 5.4 1.4"/><path d="M2.5 20.6c2 0 2-1.4 4.4-1.4s2.4 1.4 4.6 1.4 2.4-1.4 4.6-1.4 2.4 1.4 5.4 1.4"/>',
    4: '<path d="M2 12h3.5l2-4.5 3 10 3.2-14 2.6 10.5 1.6-2H22"/>'
  };
  function icono(n) {
    return '<svg class="c-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICONOS[n] || "") + '</svg>';
  }

  function pintarTablero() {
    var cfg = window.OMCT_ETAPAS; if (!cfg) return;
    var cont = document.getElementById("tablero"); if (!cont) return;
    var ll = leerLlavero(), ahora = Date.now();
    cont.innerHTML = "";
    cfg.etapas.forEach(function (e) {
      var resuelta = !!ll[e.n];
      var abierta = e.publicada;
      var art = document.createElement("article");
      art.className = "cerradura rv " + (resuelta ? "resuelta" : abierta ? "abierta" : "cerrada");
      art.style.setProperty("--d", e.n - 1);
      if (cont.dataset.pintado) art.classList.add("in");
      art.style.setProperty("--c", e.color);
      var estado, accion = "";
      if (resuelta) { estado = "Abierta por ti"; accion = '<a class="btn ghost" href="' + e.pagina + '">Ver de nuevo</a>'; }
      else if (abierta) { estado = "Disponible"; accion = '<a class="btn" href="' + e.pagina + '">Intentar ahora</a>'; }
      else if (new Date(e.abre).getTime() <= ahora) { estado = "Abre en breve"; }
      else { estado = "Abre el " + fechaCentro(e.abre); }
      art.innerHTML =
        '<div class="c-top">' + candadoSVG(resuelta, e.color) + '<span class="c-num">0' + e.n + '</span></div>' +
        '<div class="c-dibujo">' + icono(e.n) + '</div>' +
        '<p class="c-tema">' + e.tema + '</p>' +
        '<h3>' + e.titulo + '</h3>' +
        '<p class="c-estado">' + estado + '</p>' + accion;
      cont.appendChild(art);
    });
    /* aparición escalonada al primer pintado; después, sin animación */
    if (!cont.dataset.pintado) {
      cont.dataset.pintado = "1";
      var cards = cont.querySelectorAll(".cerradura");
      if (!document.documentElement.classList.contains("anim") || !("IntersectionObserver" in window)) cards.forEach(function (c) { c.classList.add("in"); });
      else { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { cards.forEach(function (c) { c.classList.add("in"); }); io.disconnect(); } }); }); io.observe(cont); }
    }

    var slots = document.querySelectorAll("[data-slot]");
    var completos = 0;
    slots.forEach(function (s) {
      var n = s.getAttribute("data-slot");
      if (ll[n]) { s.textContent = ll[n]; s.classList.add("lleno"); completos++; }
      else { s.textContent = "?"; s.classList.remove("lleno"); }
    });
    var resumen = document.getElementById("llavero-resumen");
    if (resumen) resumen.textContent = completos + " de 4 fragmentos";
  }

  function relojes() {
    var cfg = window.OMCT_ETAPAS; if (!cfg) return;
    var ahora = Date.now();
    var ap = partes(new Date(cfg.apertura).getTime() - ahora);
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set("cd-d", dos(ap.d)); set("cd-h", dos(ap.h)); set("cd-m", dos(ap.m)); set("cd-s", dos(ap.s));

    var prox = cfg.etapas.filter(function (e) { return new Date(e.abre).getTime() > ahora; })[0];
    var caja = document.getElementById("proxima");
    if (caja) {
      if (prox) {
        var p = partes(new Date(prox.abre).getTime() - ahora);
        caja.innerHTML = 'Próxima cerradura: <b>' + prox.titulo + '</b> · ' + fechaCentro(prox.abre) +
          ' (centro) · faltan <b>' + p.d + ' d ' + dos(p.h) + ' h ' + dos(p.m) + ' min</b>';
      } else {
        caja.innerHTML = 'Las cuatro cerraduras están abiertas. <a href="../aprende.html#desbloquea">Ver en Aprende</a>';
      }
    }
  }

  window.OMCT_Cerradura = { abrir: abrir, normalizar: normalizar, leerLlavero: leerLlavero };

  document.addEventListener("DOMContentLoaded", function () {
    pintarTablero();
    relojes();
    setInterval(relojes, 1000);
    setInterval(pintarTablero, 60000);
    document.querySelectorAll("form[data-cerradura]").forEach(conectarFormulario);
  });
})();

/* Copiar los fragmentos al portapapeles */
document.addEventListener("DOMContentLoaded", function () {
  var b = document.getElementById("copiar-frag"); if (!b) return;
  var aviso = document.getElementById("copiado");
  b.addEventListener("click", function () {
    var ll = window.OMCT_Cerradura.leerLlavero();
    var n = Object.keys(ll).length;
    var txt = "OMCT · Desbloquea el Observatorio · Mis fragmentos\n" +
      [1, 2, 3, 4].map(function (i) { return "Cerradura 0" + i + ": " + (ll[i] || "pendiente"); }).join("\n") +
      "\nhttps://omct-open.github.io";
    var listo = function () { aviso.textContent = n ? "Copiado. Pégalo en tus notas o mándatelo por mensaje." : "Aún no tienes fragmentos; copiamos la lista vacía para que la completes."; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(listo, function () { aviso.textContent = txt; });
    else aviso.textContent = txt;
  });
});
