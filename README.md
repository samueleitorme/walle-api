# WALLE·API

Una API estática y pública con personajes del universo de WALL·E. No necesita autenticación ni servidor: los archivos JSON y las imágenes se sirven directamente desde GitHub Pages.

Visita la [portada del proyecto](https://samueleitorme.github.io/walle-api/) para explorar el catálogo.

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

## Créditos

Las imágenes se han obtenido de [Wayback API Archive](https://wayback-api.archive.org/). Este es un proyecto de fans no oficial; los personajes y la propiedad intelectual de WALL·E pertenecen a sus respectivos propietarios.
