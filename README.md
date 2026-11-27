# joseluisbautistarodriguez.github.io 
[joseluisbaur.com](https://joseluisbaur.com/)

## Contenido
En la página se muestra el portafolio de trabajo de José Luis Bautista Rodríguez, a modo de glosario, por áreas de interes del autor.
### Secciones  

### Articulos

### Tags
El etiquetado de contenido parte de una serie de vinculos relacionados a partir de un indice referenciado con los tópicos desarrollados por parte del autor. 

#### Etiquetas con Jekyll (en migración)
GitHub Pages compila el sitio con Jekyll. Las páginas que empiezan con un bloque
front matter (`---`) generan solas su SEO, Open Graph, JSON-LD, Google Analytics,
etiquetas y relacionados. Las demás páginas se publican tal cual.

Para migrar una página, agrega al inicio del archivo:

```yaml
---
section: articulo        # articulo | cuento | proyecto | formacion
title: "Título de la publicación"
description: "Resumen de 1 o 2 líneas para Google y redes sociales."
image: https://url-absoluta-de-la-imagen.jpg
date: 2025-07-11
reading_time: 9
tags: [emociones, tecnologia]
---
```

y reemplaza en el `<head>` el bloque de Google Analytics y los metadatos por
`{% include analytics.html %}` y `{% include seo.html %}`. Usa
[content/posts/gestion_emocional_tecnologia.html](content/posts/gestion_emocional_tecnologia.html) como ejemplo.

- Catálogo de etiquetas: [_data/etiquetas.yml](_data/etiquetas.yml)
- Secciones: [_data/secciones.yml](_data/secciones.yml)
- Página de cada etiqueta: `etiquetas/<slug>.html` (se publica en `/etiquetas/<slug>/`)
- `sitemap.xml` se genera solo; `robots.txt` apunta a él.

### Soporte
Las páginas con front matter **solo se ven bien compiladas con Jekyll**. Para probar
el sitio igual que en GitHub Pages, con Docker:

```bash
docker run --rm -p 4000:4000 -v "$PWD:/srv/jekyll" -w /srv/jekyll ruby:3.3 \
  sh -c "apt-get update -qq && apt-get install -y -qq libssl-dev >/dev/null && bundle install && bundle exec jekyll serve --host 0.0.0.0"
```

o con Ruby instalado: `bundle install` y `bundle exec jekyll serve`. Después abre localhost:4000.

Para páginas sin front matter también funciona un servidor estático, a partir del comando en python de:

```python
python3 -m http.server
```

También se puede realizar las pruebas de forma local con Node, estando en el entorno de trabajo e instalando y después ejecutando: 
Tener precaución con npm
```bach
npm install -g http-server  
http-server -p 5500
```

Y navegar a localhost:5500 y ya estaría ejecutandose la página.
