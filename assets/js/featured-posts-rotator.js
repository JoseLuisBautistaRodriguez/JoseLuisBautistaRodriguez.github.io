// Rotador de Publicaciones en el home.
//
// Cerrado: muestra una tarjeta y cada 5 s se desliza a la siguiente.
// Al pasar el cursor se expande para mostrar la lista completa; al salir se
// contrae de forma suave sobre la tarjeta que se estaba viendo.
//
// Para que el paso hacia Cuentos no sea brusco:
//  - la contracción dura lo mismo que en el CSS (DURACION) y el desplazamiento
//    interno de la lista avanza a la par, con la misma curva;
//  - hay un pequeño margen antes de contraer (SALIDA_MS) y antes de expandir
//    (ENTRADA_MS), así cruzar la sección con el cursor no la abre ni la cierra
//    de golpe.
(function () {
  const ROTATE_MS = 5000;
  const ENTRADA_MS = 150;   // espera antes de expandir
  const SALIDA_MS = 300;    // espera antes de contraer
  const DURACION = 700;     // igual que la transición de max-height en nav-var.css
  const ROTACION_MS = 600;  // deslizamiento entre tarjetas en modo cerrado

  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Curva suave en ambos extremos (equivale a cubic-bezier(.4, 0, .2, 1))
  function suavizar(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function initFeaturedPostsRotator() {
    const section = document.getElementById("featured-posts-rotator");
    if (!section) return;
    const container = section.querySelector(".listfeaturedtag");
    if (!container) return;
    const cards = Array.from(container.querySelectorAll(".card"));

    // En móvil no hay rotador: lista normal (evita comportamiento raro sin hover)
    if (window.matchMedia("(max-width: 768px)").matches) {
      section.classList.remove("is-expanded");
      container.style.maxHeight = "";
      container.style.height = "";
      cards.forEach(c => c.classList.remove("is-active"));
      return;
    }

    if (cards.length <= 1) {
      if (cards[0]) cards[0].classList.add("is-active");
      return;
    }

    let index = 0;
    let timer = null;
    let paused = false;
    let esperaEntrada = null;
    let esperaSalida = null;
    let animacion = null;

    // --- Desplazamiento interno animado (sincronizado con la contracción) ---
    function cancelarScroll() {
      if (animacion) cancelAnimationFrame(animacion);
      animacion = null;
    }

    function desplazarA(destino, duracion) {
      cancelarScroll();
      const inicio = container.scrollTop;
      const distancia = destino - inicio;
      if (!distancia || sinMovimiento.matches || duracion <= 0) {
        container.scrollTop = destino;
        return;
      }
      const t0 = performance.now();
      function paso(ahora) {
        const t = Math.min(1, (ahora - t0) / duracion);
        container.scrollTop = inicio + distancia * suavizar(t);
        animacion = t < 1 ? requestAnimationFrame(paso) : null;
      }
      animacion = requestAnimationFrame(paso);
    }

    // Medidas de las tarjetas en modo cerrado. Se guardan porque durante la
    // contracción la lista aún tiene el ancho del modo expandido y las
    // tarjetas miden distinto; medir ahí provocaba un salto al final.
    let medidas = [];
    function medir() {
      if (section.classList.contains("is-expanded")) return;
      medidas = cards.map(c => ({ alto: c.offsetHeight || 260, arriba: c.offsetTop }));
    }

    // Posición de una tarjeta dentro de la lista en modo cerrado
    function posicionDe(i) {
      return medidas[i] ? medidas[i].arriba : cards[i].offsetTop;
    }

    function setActive(i) {
      cards.forEach((c, idx) => c.classList.toggle("is-active", idx === i));
      // En modo cerrado la ventana mide lo mismo que la tarjeta activa
      if (!section.classList.contains("is-expanded")) {
        const alto = medidas[i] ? medidas[i].alto : 260;
        container.style.maxHeight = `${alto}px`;
      }
    }

    function next() {
      if (paused) return;
      index = (index + 1) % cards.length;
      setActive(index);
      desplazarA(posicionDe(index), ROTACION_MS);
    }

    function start() {
      stop();
      timer = setInterval(next, ROTATE_MS);
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    // Tarjeta que más se ve dentro de la lista (la que el usuario estaba mirando)
    function masVisible() {
      const cont = container.getBoundingClientRect();
      let mejor = index;
      let mejorVisible = -1;
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const visible = Math.min(r.bottom, cont.bottom) - Math.max(r.top, cont.top);
        if (visible > mejorVisible + 1) {
          mejorVisible = visible;
          mejor = i;
        }
      });
      return mejor;
    }

    function expandir() {
      esperaEntrada = null;
      if (section.classList.contains("is-expanded")) return;
      paused = true;
      stop();
      cancelarScroll();
      section.classList.add("is-expanded");
      // Sin max-height en línea: el CSS anima de la altura cerrada a la expandida
      container.style.maxHeight = "";
    }

    function contraer() {
      esperaSalida = null;
      if (!section.classList.contains("is-expanded")) return;

      index = masVisible();

      // 1) Congela la altura actual para que la contracción parta de ahí
      container.style.maxHeight = container.offsetHeight + "px";
      void container.offsetHeight;

      // 2) Sale del modo expandido
      section.classList.remove("is-expanded");

      // 3) En el siguiente cuadro: contrae y lleva la tarjeta arriba a la par
      requestAnimationFrame(() => {
        setActive(index);
        desplazarA(posicionDe(index), DURACION);
        paused = false;
        start();
      });
    }

    // Al terminar la contracción: ajuste fino (el padding también cambió)
    container.addEventListener("transitionend", (e) => {
      if (e.target !== container || e.propertyName !== "max-height") return;
      if (section.classList.contains("is-expanded")) return;
      if (!animacion) container.scrollTop = posicionDe(index);
    });

    container.addEventListener("mouseenter", () => {
      clearTimeout(esperaSalida);
      esperaSalida = null;
      if (!section.classList.contains("is-expanded") && !esperaEntrada) {
        esperaEntrada = setTimeout(expandir, ENTRADA_MS);
      }
    });

    container.addEventListener("mouseleave", () => {
      clearTimeout(esperaEntrada);
      esperaEntrada = null;
      if (section.classList.contains("is-expanded") && !esperaSalida) {
        esperaSalida = setTimeout(contraer, SALIDA_MS);
      }
    });

    // Click: fija la tarjeta activa para cuando salgas del expandido
    cards.forEach((card, i) => {
      card.addEventListener("click", () => {
        index = i;
        setActive(index);
      });
    });

    // Responsive: recalcula la altura cerrada y la posición
    window.addEventListener("resize", () => {
      if (!section.classList.contains("is-expanded")) {
        medir();
        setActive(index);
        container.scrollTop = posicionDe(index);
      }
    });

    // Estado inicial (las imágenes de fondo no cambian el alto de las tarjetas)
    medir();
    setActive(index);
    start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFeaturedPostsRotator);
  } else {
    initFeaturedPostsRotator();
  }
})();
