// Carga los fragmentos de content/tags/*.html dentro de cada contenedor de tema.
// Vista antigua de etiquetas (content/tags/index.html?tema=...).
// La vista nueva e indexable está en /etiquetas/ (generada por Jekyll).
document.addEventListener("DOMContentLoaded", function () {
  // id del contenedor -> archivo del fragmento
  const fragmentos = {
    "django-container": "django.html",
    "php-container": "php.html",
    "WordPress-container": "wordpress.html",
    "LLm-container": "llm.html",
    "Marketing-container": "marketing.html",
    "SEO-container": "seo.html",
    "GitHub-container": "github.html",
    "MySQL-container": "mysql.html",
    "Twilio-container": "twilio.html",
    "css-container": "css.html",
    "ftp-container": "ftp.html",
    "JavaScript-container": "javascript.html"
  };

  Object.keys(fragmentos).forEach(function (id) {
    const contenedor = document.getElementById(id);
    if (!contenedor) return;

    fetch("../../content/tags/" + fragmentos[id])
      .then(function (respuesta) {
        if (!respuesta.ok) {
          throw new Error("Error al cargar " + fragmentos[id] + ": " + respuesta.statusText);
        }
        return respuesta.text();
      })
      .then(function (html) {
        contenedor.innerHTML = html;
        document.dispatchEvent(new CustomEvent("fragmento-tags-cargado", { detail: { id: id } }));
      })
      .catch(function (error) {
        console.error(error);
        contenedor.innerHTML = "<p>Error al cargar las publicaciones de esta etiqueta.</p>";
      });
  });
});
