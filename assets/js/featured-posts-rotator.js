(function () {
  const ROTATE_MS = 5000;

  function initFeaturedPostsRotator() {
    const section = document.getElementById("featured-posts-rotator");

    // Si es móvil, no usamos rotator (evita comportamiento raro sin hover)
    if (window.matchMedia("(max-width: 768px)").matches) {
        // Asegura estado limpio
        section.classList.remove("is-expanded");
        const container = section.querySelector(".listfeaturedtag");
        if (container) {
            container.style.maxHeight = "";
            container.style.height = "";
        }
        // Quita clases is-active por si quedaron
        const cards = Array.from(section.querySelectorAll(".listfeaturedtag .card"));
        cards.forEach(c => c.classList.remove("is-active"));
        return;
    }


    if (!section) return;

    const container = section.querySelector(".listfeaturedtag");
    if (!container) return;

    const cards = Array.from(container.querySelectorAll(".card"));
    if (cards.length <= 1) {
      if (cards[0]) cards[0].classList.add("is-active");
      return;
    }

    let index = 0;
    let timer = null;
    let paused = false;

    function setActive(i) {
      cards.forEach((c, idx) => c.classList.toggle("is-active", idx === i));

      // En modo rotación ajustamos el viewport al alto de la card activa
      if (!section.classList.contains("is-expanded")) {
        const active = cards[i];
        container.style.maxHeight = active && active.offsetHeight ? `${active.offsetHeight}px` : "260px";
      }
    }

    function next() {
      if (paused) return;
      index = (index + 1) % cards.length;
      setActive(index);
    }

    function start() {
      stop();
      timer = setInterval(next, ROTATE_MS);
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    // === Traqueo (elige la card más centrada en el viewport del contenedor) ===
    function getAnchoredIndex() {
      const contRect = container.getBoundingClientRect();
      const contCenter = contRect.top + contRect.height / 2;

      let bestIdx = index;
      let bestDist = Infinity;

      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const cardCenter = r.top + r.height / 2;
        const dist = Math.abs(cardCenter - contCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });

      return bestIdx;
    }

    function snapScrollToCard(i) {
      const card = cards[i];
      if (!card) return;
      container.scrollTop = card.offsetTop; // alinea a inicio de card
    }

    // Estado inicial
    setActive(index);
    start();

    // Hover: pausa + expande
    container.addEventListener("mouseenter", () => {
      paused = true;
      section.classList.add("is-expanded");
      stop();

      // importante: NO tocar height/maxHeight aquí; CSS controla expandido
      container.style.maxHeight = ""; // deja que el modo expandido use el CSS
    });

    // Salida: traquea + cierre inverso animado
    container.addEventListener("mouseleave", () => {
        // 1) Congela el alto actual (expandido) para que pueda animar hacia abajo
        const currentHeight = container.scrollHeight;
        container.style.maxHeight = currentHeight + "px";

        // fuerza reflow (obliga al browser a “tomar” ese valor)
        void container.offsetHeight;

        // 2) Quita el modo expandido (quita padding/overflow-y etc.)
        section.classList.remove("is-expanded");

        // 3) En el siguiente frame, colapsa a la altura cerrada
        requestAnimationFrame(() => {
            paused = false;

            // Alto cerrado: el de la card activa (más preciso en responsive)
            const active = cards[index];
            const closedHeight = active && active.offsetHeight ? active.offsetHeight : 260;

            container.style.maxHeight = closedHeight + "px";
            start(); // retoma rotación
        });

        // 4) Limpia estilos inline cuando termine la transición
        const onEnd = (e) => {
            if (e.propertyName !== "max-height") return;
            container.style.maxHeight = ""; // vuelve a CSS
            container.removeEventListener("transitionend", onEnd);
        };
        container.addEventListener("transitionend", onEnd, { once: false });
    });


    // Click: fija la card activa para cuando salgas del expandido
    cards.forEach((card, i) => {
      card.addEventListener("click", () => {
        index = i;
        setActive(index);
      });
    });

    // Responsive recalcula cerrado
    window.addEventListener("resize", () => {
      if (!section.classList.contains("is-expanded")) {
        setActive(index);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFeaturedPostsRotator);
  } else {
    initFeaturedPostsRotator();
  }
})();
