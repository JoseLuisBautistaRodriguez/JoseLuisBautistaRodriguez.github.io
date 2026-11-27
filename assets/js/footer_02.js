// Carrusel de sugeridos (artículos, cuentos y proyectos): se carga aquí porque
// todas las páginas internas usan este footer. Ver assets/js/sugeridos.js
(function () {
    const actual = document.currentScript;
    if (!actual) return;
    const sugeridos = document.createElement('script');
    sugeridos.src = new URL('sugeridos.js', actual.src).href;
    sugeridos.defer = true;
    document.head.appendChild(sugeridos);
})();

document.addEventListener("DOMContentLoaded", function() {
    const footerContainer = document.getElementById('footer-container-02');
    if (!footerContainer) return;   // páginas sin footer interno (p. ej. content/tags)

    // Fetch para cargar el archivo footer.html
    fetch('../../assets/page/footer.html')
      .then(response => {
        if (!response.ok) {
          throw new Error('Error al cargar el footer: ' + response.statusText);
        }
        return response.text();
      })
      .then(data => {
        footerContainer.innerHTML = data;
      })
      .catch(error => {
        console.error(error);
        footerContainer.innerHTML = "<p>Error al cargar el footer.</p>";
      }); 
  });
  