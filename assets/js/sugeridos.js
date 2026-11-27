// Carrusel de sugeridos al final de cada artículo, cuento y proyecto.
//
// Lee la página de listado del mismo apartado (lo que está publicado ahí) y
// muestra el resto de elementos, sin repetir la página actual:
//   /content/posts/    -> publicaciones.html
//   /content/stories/  -> cuentos.html
//   /content/proyects/ -> portafolio.html (sección Proyectos)
//
// Se inserta antes del footer (#footer-container-02). Si logra mostrar
// sugerencias, oculta las tarjetas de "relacionados" escritas a mano, que
// quedan como respaldo para quien navega sin JavaScript.
// Lo carga footer_02.js, así que funciona en cualquier página interna nueva.
(function () {
  "use strict";

  var SECCIONES = [
    {
      ruta: "/content/posts/",
      listado: "publicaciones.html",
      selector: ".listfeaturedtag .card",
      titulo: "Más artículos",
      tipo: "articulo"
    },
    {
      ruta: "/content/stories/",
      listado: "cuentos.html",
      selector: ".listfeaturedtag .card",
      titulo: "Más cuentos",
      tipo: "cuento"
    },
    {
      ruta: "/content/proyects/",
      listado: "portafolio.html",
      selector: "section.recent-posts .carrusel .post-card",
      titulo: "Más proyectos",
      tipo: "proyecto"
    }
  ];

  // Raíz del sitio a partir de la ubicación de este script (assets/js/)
  var script = document.currentScript;
  var raiz = new URL("../../", script ? script.src : window.location.href);

  function normalizarRuta(ruta) {
    try { ruta = decodeURIComponent(ruta); } catch (e) { /* ruta sin codificar */ }
    return ruta.replace(/\/index\.html$/, "/").toLowerCase();
  }

  function texto(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function imagenDe(card) {
    var img = card.querySelector("img");
    if (img && img.getAttribute("src")) return img.getAttribute("src");
    var miniatura = card.querySelector(".thumbnail");
    var estilo = miniatura ? miniatura.getAttribute("style") || "" : "";
    var m = estilo.match(/url\((['"]?)(.*?)\1\)/);
    return m ? m[2] : "";
  }

  // Convierte cada tarjeta del listado en un objeto con sus datos
  function extraer(doc, seccion, urlListado) {
    var vistos = {};
    return Array.prototype.slice.call(doc.querySelectorAll(seccion.selector))
      .map(function (card) {
        var enlace = card.querySelector(".card-title a") || card.querySelector("a[href]");
        if (!enlace) return null;
        var url = new URL(enlace.getAttribute("href"), urlListado);
        var clave = normalizarRuta(url.pathname);
        if (vistos[clave]) return null;
        vistos[clave] = true;
        var imagen = imagenDe(card);
        return {
          url: url.pathname,
          clave: clave,
          titulo: texto(card.querySelector(".card-title")),
          descripcion: texto(card.querySelector(".card-text")),
          fecha: texto(card.querySelector(".post-date")),
          lectura: texto(card.querySelector(".post-read")),
          imagen: imagen ? new URL(imagen, urlListado).href : ""
        };
      })
      .filter(function (item) { return item && item.titulo; });
  }

  function crear(tag, clase, contenido) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    if (contenido) el.textContent = contenido;
    return el;
  }

  function tarjeta(item) {
    var card = crear("article", "sugerido-card");

    var enlaceImg = crear("a", "sugerido-img");
    enlaceImg.href = item.url;
    enlaceImg.setAttribute("data-ga-select", "sugerido");
    enlaceImg.setAttribute("tabindex", "-1");
    enlaceImg.setAttribute("aria-hidden", "true");
    if (item.imagen) {
      var img = crear("img");
      img.src = item.imagen;
      img.alt = "";
      img.loading = "lazy";
      enlaceImg.appendChild(img);
    }
    card.appendChild(enlaceImg);

    var cuerpo = crear("div", "sugerido-cuerpo");
    var titulo = crear("h3", "sugerido-titulo");
    var enlace = crear("a", "", item.titulo);
    enlace.href = item.url;
    enlace.setAttribute("data-ga-select", "sugerido");
    titulo.appendChild(enlace);
    cuerpo.appendChild(titulo);

    if (item.descripcion) cuerpo.appendChild(crear("p", "sugerido-texto", item.descripcion));

    var meta = [item.fecha, item.lectura].filter(Boolean).join(" · ");
    if (meta) cuerpo.appendChild(crear("p", "sugerido-meta", meta));

    card.appendChild(cuerpo);
    return card;
  }

  function botones(pista, prev, next) {
    function actualizar() {
      // Margen de 8px: el "snap" puede dejar la pista unos píxeles desplazada
      var max = pista.scrollWidth - pista.clientWidth;
      var desborda = max > 8;
      prev.hidden = !desborda;
      next.hidden = !desborda;
      prev.disabled = pista.scrollLeft <= 8;
      next.disabled = pista.scrollLeft >= max - 8;
    }
    function mover(direccion) {
      pista.scrollBy({ left: direccion * pista.clientWidth * 0.9, behavior: "smooth" });
    }
    prev.addEventListener("click", function () { mover(-1); });
    next.addEventListener("click", function () { mover(1); });
    pista.addEventListener("scroll", actualizar, { passive: true });
    window.addEventListener("resize", actualizar);
    actualizar();
  }

  function render(seccion, items, urlListado) {
    var footer = document.getElementById("footer-container-02");
    if (!footer || !items.length) return;

    var bloque = crear("section", "sugeridos sugeridos--" + seccion.tipo);
    bloque.setAttribute("aria-label", seccion.titulo);

    var cabecera = crear("div", "section-title");
    var h2 = crear("h2");
    var span = crear("span");
    var enlaceListado = crear("a", "", seccion.titulo);
    enlaceListado.href = urlListado.pathname;
    span.appendChild(enlaceListado);
    h2.appendChild(span);
    cabecera.appendChild(h2);
    bloque.appendChild(cabecera);

    var marco = crear("div", "sugeridos-marco");
    var prev = crear("button", "sugeridos-btn sugeridos-prev", "‹");
    var next = crear("button", "sugeridos-btn sugeridos-next", "›");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Anteriores");
    next.setAttribute("aria-label", "Siguientes");

    var pista = crear("div", "sugeridos-pista");
    pista.setAttribute("tabindex", "0");
    items.forEach(function (item) { pista.appendChild(tarjeta(item)); });

    marco.appendChild(prev);
    marco.appendChild(pista);
    marco.appendChild(next);
    bloque.appendChild(marco);

    var contenedor = footer.parentNode;
    contenedor.insertBefore(bloque, footer);

    // Oculta los relacionados escritos a mano (respaldo sin JavaScript)
    Array.prototype.forEach.call(contenedor.querySelectorAll(".listrelated"), function (fila) {
      if (!bloque.contains(fila)) fila.hidden = true;
    });

    botones(pista, prev, next);
  }

  function cargarEstilos() {
    var href = new URL("assets/css/sugeridos.css", raiz).href;
    if (document.querySelector('link[href="' + href + '"]')) return;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }

  function iniciar() {
    var actual = normalizarRuta(window.location.pathname);
    var seccion = SECCIONES.filter(function (s) { return actual.indexOf(s.ruta) !== -1; })[0];
    if (!seccion || !document.getElementById("footer-container-02")) return;

    cargarEstilos();
    var urlListado = new URL(seccion.listado, raiz);

    fetch(urlListado.href)
      .then(function (r) {
        if (!r.ok) throw new Error("No se pudo cargar " + seccion.listado + ": " + r.status);
        return r.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var items = extraer(doc, seccion, urlListado).filter(function (item) {
          return item.clave !== actual;
        });
        render(seccion, items, urlListado);
      })
      .catch(function (error) {
        // Si falla, se quedan los relacionados escritos a mano
        console.error(error);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
