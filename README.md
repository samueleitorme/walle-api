# WALLE·API

Una API estática y pública con personajes del universo de WALL·E. No necesita autenticación ni servidor: los archivos JSON y las imágenes se sirven directamente desde GitHub Pages.

[![Portada de WALLE·API: WALL·E dibujado con líneas de luz sobre una pantalla azul, junto a la lista de personajes](img/og-es.jpg)](https://samueleitorme.github.io/walle-api/)

Visita la [web del proyecto](https://samueleitorme.github.io/walle-api/) para ponerte delante de la pantalla, conocer a los personajes y probar la API desde el navegador.

## Endpoints

La primera versión localizada está disponible en tres idiomas:

| Idioma | Endpoint |
| --- | --- |
| Español | `https://samueleitorme.github.io/walle-api/v1/es/characters.json` |
| Inglés | `https://samueleitorme.github.io/walle-api/v1/en/characters.json` |
| Alemán | `https://samueleitorme.github.io/walle-api/v1/de/characters.json` |

El endpoint histórico `https://samueleitorme.github.io/walle-api/characters.json` se mantiene sin cambios para conservar la compatibilidad.

## Uso

```js
const response = await fetch(
  "https://samueleitorme.github.io/walle-api/v1/es/characters.json"
);

const { results } = await response.json();
console.log(results);
```

Para cambiar de idioma, sustituye `es` por `en` o `de` en la URL.

## Formato de respuesta

```json
{
  "status": 200,
  "message": "ok",
  "results": [
    {
      "id": 1,
      "name": "wall·e",
      "description": "…",
      "poster": "https://…/img/wall-e.jpeg"
    }
  ]
}
```

`id`, `name` y `poster` se mantienen estables entre idiomas; solo cambia el texto localizado de `description`.

## La web

Está hecha con HTML, CSS y JavaScript, sin frameworks. Hay una página por idioma: `/`, `/en/` y `/de/`. Cada personaje tiene su propio enlace, por ejemplo [`#eve`](https://samueleitorme.github.io/walle-api/#eve).

Los HTML, `404.html` y `sitemap.xml` se generan a partir de los JSON de la API y de `tools/texts.mjs`. No los edites a mano. Después de cambiar un texto o un personaje, ejecuta (no hay que instalar nada, solo tener Node):

```sh
node tools/build.mjs
```

| Archivo | Qué hace |
| --- | --- |
| `tools/texts.mjs` | Los textos en los tres idiomas |
| `tools/build.mjs` | La plantilla de la página |
| `js/screen.js` | La pantalla: la lista de personajes y el texto de cada uno |
| `js/lines.js` | Dibuja a cada personaje con líneas de luz en un `canvas` |
| `js/json.js`, `js/code.js` | Colorean las respuestas JSON y los ejemplos de código |
| `js/lab.js`, `js/copy.js` | El panel de peticiones y los botones de copiar |
| `img/cut/` | Los retratos de los personajes, recortados |
| `tools/og.mjs` | Las imágenes para compartir en redes |

Para verla en local hace falta un servidor:

```sh
python3 -m http.server 8000
```

## Créditos

Los retratos de los personajes se han obtenido de [Wayback API Archive](https://wayback-api.archive.org/). Este es un proyecto de fans no oficial, sin relación con Disney ni con Pixar; los personajes y la propiedad intelectual de WALL·E pertenecen a sus respectivos propietarios.

El diseño es propio, inspirado en las pantallas de la Axiom. Las líneas de luz se calculan en el navegador a partir de cada imagen.

Tipografías: [Saira](https://fonts.google.com/specimen/Saira) y [DM Mono](https://fonts.google.com/specimen/DM+Mono), con licencia SIL Open Font License 1.1.
