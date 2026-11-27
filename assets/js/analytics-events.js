// Eventos de Google Analytics 4 para etiquetas, relacionados y botones de compartir.
// Usa delegación de clics, así funciona también con HTML cargado por fetch (share.html).
// window.jlbPagina lo define _includes/analytics.html.
(function () {
  function enviar(nombre, parametros) {
    if (typeof window.gtag === "function") {
      window.gtag("event", nombre, parametros);
    }
  }

  function redSocial(href) {
    if (href.indexOf("linkedin.com") !== -1) return "linkedin";
    if (href.indexOf("x.com") !== -1 || href.indexOf("twitter.com") !== -1) return "x";
    if (href.indexOf("facebook.com") !== -1) return "facebook";
    if (href.indexOf("threads.net") !== -1) return "threads";
    return "otro";
  }

  document.addEventListener("click", function (evento) {
    var enlace = evento.target.closest ? evento.target.closest("a") : null;
    if (!enlace) return;

    var pagina = window.jlbPagina || {};

    // Clic en una etiqueta
    if (enlace.dataset.gaTag) {
      enviar("select_content", {
        content_type: "etiqueta",
        content_id: enlace.dataset.gaTag
      });
      return;
    }

    // Clic en una tarjeta (relacionados o página de etiqueta)
    if (enlace.dataset.gaSelect) {
      enviar("select_content", {
        content_type: enlace.dataset.gaSelect,
        content_id: enlace.getAttribute("href")
      });
      return;
    }

    // Clic en un botón de compartir
    if (enlace.closest(".share")) {
      enviar("share", {
        method: redSocial(enlace.href),
        content_type: pagina.seccion || "general",
        item_id: window.location.pathname
      });
    }
  });
})();
