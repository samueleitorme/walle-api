# WALLE·API

Una API estática y pública con personajes del universo de WALL·E. No necesita autenticación ni servidor: los archivos JSON y las imágenes se sirven directamente desde GitHub Pages.

[![Portada de WALLE·API: el robot Faro en un desierto de antenas](img/og-es.jpg)](https://samueleitorme.github.io/walle-api/)

Visita la [web del proyecto](https://samueleitorme.github.io/walle-api/) para seguir a Faro hasta la estación Alba, conocer a los personajes y probar la API desde el navegador.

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
| `js/main.js` | La sala de correo, las postales y la cabecera |
| `js/trip.js` | El viaje de la portada, por capas según el scroll |
| `js/space.js` | La escena 3D: satélites y estación |
| `js/lab.js`, `js/copy.js` | El probador de la API y los botones de copiar |
| `img/world/`, `models/` | Las escenas renderizadas y los modelos 3D |
| `img/cut/`, `img/thumb/`, `img/stamp/` | Los retratos de los personajes, recortados y en pequeño |
| `tools/art/` | Los modelos y escenas, escritos en Python para Blender |
| `tools/og.mjs` | Las imágenes para compartir en redes |

Para verla en local hace falta un servidor:

```sh
python3 -m http.server 8000
```

## El arte

Faro, el desierto de antenas, los satélites y la estación Alba son diseños propios. Están modelados por código en `tools/art/` y se renderizaron con Blender 5 (Cycles). Para rehacerlos: `pip install bpy numpy pillow`, ejecuta la escena que quieras, por ejemplo `python tools/art/world.py near d 1 renders/near_d.png`, y convierte los renders con `images.py` y los modelos con `meshes.py`.

## Créditos

Los retratos de los personajes se han obtenido de [Wayback API Archive](https://wayback-api.archive.org/). Este es un proyecto de fans no oficial, sin relación con Disney ni con Pixar; los personajes y la propiedad intelectual de WALL·E pertenecen a sus respectivos propietarios.

El 3D usa [three.js](https://threejs.org/) 0.170.0, con licencia MIT, incluida en `js/vendor/`.

Tipografías: [Caprasimo](https://fonts.google.com/specimen/Caprasimo), [Figtree](https://fonts.google.com/specimen/Figtree) y [DM Mono](https://fonts.google.com/specimen/DM+Mono), con licencia SIL Open Font License 1.1.
