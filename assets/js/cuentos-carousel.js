(function () {
  function initCuentosCarousel() {
    const root = document.getElementById("cuentos-carousel");
    if (!root) return;

    const track = root.querySelector(".carrusel");
    const prev = root.querySelector(".prev-btn");
    const next = root.querySelector(".next-btn");
    if (!track || !prev || !next) return;

    function getStep() {
      const card = track.querySelector(".post-card");
      if (!card) return 300;
      const cardWidth = card.getBoundingClientRect().width;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || "16") || 16;
      return cardWidth + gap;
    }

    prev.addEventListener("click", () => {
      track.scrollBy({ left: -getStep(), behavior: "smooth" });
    });

    next.addEventListener("click", () => {
      track.scrollBy({ left: getStep(), behavior: "smooth" });
    });

    // Teclado opcional (cuando el track está enfocado)
    track.setAttribute("tabindex", "0");
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") prev.click();
      if (e.key === "ArrowRight") next.click();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCuentosCarousel);
  } else {
    initCuentosCarousel();
  }
})();
