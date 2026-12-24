# WALLE·API

Una API estática y pública con personajes del universo de WALL·E. No necesita autenticación ni servidor: los archivos JSON y las imágenes se sirven directamente desde GitHub Pages.

[![Portada de WALLE·API: WALL·E entre torres de chatarra](img/og.jpg)](https://samueleitorme.github.io/walle-api/)

Visita la [web del proyecto](https://samueleitorme.github.io/walle-api/) para viajar de la Tierra a la Axiom, explorar los personajes y probar la API desde el navegador.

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

Está hecha con HTML, CSS y JavaScript, sin frameworks ni compilación. El espacio de la portada es una escena 3D; si el navegador no tiene WebGL, se ven dibujos en su lugar. Está en español, inglés y alemán, y cada personaje tiene su propio enlace, por ejemplo [`#eve`](https://samueleitorme.github.io/walle-api/#eve).

| Archivo | Qué hace |
| --- | --- |
| `js/main.js` | Arranque, consola de personajes, fichas y cambio de idioma |
| `js/trip.js` | El viaje de la portada, dibujado por capas según el scroll |
| `js/space.js` | La escena 3D: luces, cámara y movimiento |
| `js/ship.js`, `js/satellites.js` | La nave y los satélites, modelados por código |
| `js/lab.js` | El probador de la API |
| `js/copy.js` | Los botones de copiar |
| `js/i18n.js` | Los textos en los tres idiomas |
| `img/cut/`, `img/thumb/` | Personajes recortados sin fondo, en grande y en miniatura |

Para verla en local hace falta un servidor, porque los datos se cargan con `fetch`:

```sh
python3 -m http.server 8000
```

## Créditos

Las imágenes se han obtenido de [Wayback API Archive](https://wayback-api.archive.org/). Este es un proyecto de fans no oficial; los personajes y la propiedad intelectual de WALL·E pertenecen a sus respectivos propietarios.

La nave y los satélites en 3D son diseños propios. El 3D usa [three.js](https://threejs.org/) 0.170.0, con licencia MIT, incluida en `js/vendor/`.

Tipografías: [Unbounded](https://fonts.google.com/specimen/Unbounded) y [Figtree](https://fonts.google.com/specimen/Figtree), con licencia SIL Open Font License 1.1.
