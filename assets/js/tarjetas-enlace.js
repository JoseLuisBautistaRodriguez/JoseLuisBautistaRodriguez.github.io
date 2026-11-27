// Tarjeta completa como enlace (home y portafolio).
//
// Al hacer clic en cualquier parte de una tarjeta se abre el elemento al que
// apunta su título. Los enlaces y botones de dentro (imagen, título, etiquetas)
// conservan su propio comportamiento. Ctrl/Cmd + clic o clic central abren en
// otra pestaña, como un enlace normal. No navega si el usuario estaba
// arrastrando la lista (Publicaciones se desplaza arrastrando) o seleccionando
// texto.
(function () {
  "use strict";

  var SELECTOR_TARJETA = ".listfeaturedtag .card, .listrelated .card, .post-card";
  var UMBRAL_ARRASTRE = 6; // px
  var inicio = null;

  function enlaceDe(tarjeta) {
    return tarjeta.querySelector(".card-title a[href]") || tarjeta.querySelector("a[href]");
  }

  function esInteractivo(el, tarjeta) {
    var interactivo = el.closest("a, button, input, select, textarea, label");
    return interactivo && tarjeta.contains(interactivo);
  }

  function arrastro(e) {
    if (!inicio) return false;
    return Math.abs(e.clientX - inicio.x) > UMBRAL_ARRASTRE ||
           Math.abs(e.clientY - inicio.y) > UMBRAL_ARRASTRE;
  }

  function hayTextoSeleccionado() {
    var seleccion = window.getSelection && window.getSelection();
    return seleccion && !seleccion.isCollapsed && seleccion.toString().trim() !== "";
  }

  function abrir(e, tarjeta) {
    if (esInteractivo(e.target, tarjeta) || arrastro(e) || hayTextoSeleccionado()) return;
    var enlace = enlaceDe(tarjeta);
    if (!enlace) return;
    var nuevaPestana = e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey;
    if (nuevaPestana) {
      window.open(enlace.href, "_blank", "noopener");
    } else {
      // Pasa por el enlace real: así la analítica registra el clic
      enlace.click();
    }
  }

  function marcar() {
    Array.prototype.forEach.call(document.querySelectorAll(SELECTOR_TARJETA), function (tarjeta) {
      if (enlaceDe(tarjeta)) tarjeta.classList.add("tarjeta-enlace");
    });
  }

  document.addEventListener("pointerdown", function (e) {
    inicio = { x: e.clientX, y: e.clientY };
  }, true);

  document.addEventListener("click", function (e) {
    var tarjeta = e.target.closest(SELECTOR_TARJETA);
    if (tarjeta && tarjeta.classList.contains("tarjeta-enlace")) abrir(e, tarjeta);
  });

  // Clic central (rueda): abre en otra pestaña
  document.addEventListener("auxclick", function (e) {
    if (e.button !== 1) return;
    var tarjeta = e.target.closest(SELECTOR_TARJETA);
    if (tarjeta && tarjeta.classList.contains("tarjeta-enlace")) abrir(e, tarjeta);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", marcar);
  } else {
    marcar();
  }
})();
