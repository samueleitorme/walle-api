// Genera las tres páginas, el mapa del sitio y la página 404 a partir de los textos y de los JSON de la API.
// Uso: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { texts } from "./texts.mjs";

const SITE = "https://samueleitorme.github.io/walle-api/";
const REPO = "https://github.com/samueleitorme/walle-api";
const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pageUrl = (lang) => (lang === "es" ? SITE : `${SITE}${lang}/`);
const slugOf = (c) => c.poster.split("/").pop().replace(/\.\w+$/, "");
const label = (c) => c.name.toUpperCase();
// Los estilos van dentro de cada página: así la portada se pinta sin esperar otro archivo
const css = read("css/style.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/ ?([{};,]) ?/g, "$1").replace(/: /g, ":").replace(/;}/g, "}");
const place = JSON.parse(read("tools/placement.json")); // dónde cae el robot en cada encuadre

function plate(base, name, extra = "") {
  const set = (kind, ext, widths) => widths.map((w) => `${base}img/world/${name}-${kind}-${w}.${ext} ${w}w`).join(", ");
  const tall = "(max-aspect-ratio: 4/5)";
  return `<picture>
              <source media="${tall}" type="image/avif" srcset="${set("m", "avif", [540, 1080])}" sizes="max(100vw, 56.25svh)">
              <source media="${tall}" srcset="${set("m", "webp", [540, 1080])}" sizes="max(100vw, 56.25svh)">
              <source type="image/avif" srcset="${set("d", "avif", [1200, 2400])}" sizes="max(100vw, 177.8svh)">
              <img src="${base}img/world/${name}-d-1200.webp" srcset="${set("d", "webp", [1200, 2400])}" sizes="max(100vw, 177.8svh)" width="2400" height="1350" alt="" ${extra}>
            </picture>`;
}

function page(lang) {
  const t = texts[lang];
  const base = lang === "es" ? "" : "../";
  const home = pageUrl(lang);
  const characters = JSON.parse(read(`v1/${lang}/characters.json`)).results.map((c) => ({ ...c, description: c.description.trim() }));
  const endpoint = `${SITE}v1/${lang}/characters.json`;
  const eager = 'decoding="async"';

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE}#website`, url: SITE, name: "WALLE·API", inLanguage: ["es", "en", "de"] },
      {
        "@type": "WebAPI", "@id": `${SITE}#api`, name: "WALLE·API", description: t.description, url: home, documentation: `${REPO}#readme`,
        isAccessibleForFree: true, inLanguage: lang,
        potentialAction: { "@type": "ConsumeAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE}v1/{lang}/characters.json`, httpMethod: "GET", contentType: "application/json" } },
      },
      {
        "@type": "ItemList", name: t.crewTitle, numberOfItems: characters.length,
        itemListElement: characters.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${home}#${slugOf(c)}`, name: label(c), image: c.poster })),
      },
    ],
  };

  const languages = Object.entries(texts).map(([code, x]) =>
    `<a href="${base}${code === "es" ? "" : `${code}/`}${code === "es" && !base ? "./" : ""}" hreflang="${code}" lang="${code}" title="${x.name}"${code === lang ? ' aria-current="page"' : ""}><span aria-hidden="true">${code.toUpperCase()}</span><span class="hide">${x.name}</span></a>`).join("");

  const cards = characters.map((c, i) => {
    const slug = slugOf(c);
    return `
          <li id="${slug}" data-slug="${slug}" data-name="${esc(label(c))}">
            <article class="postcard" aria-labelledby="name-${i}">
              <div class="stamp"><img src="${base}img/stamp/${slug}.webp" width="480" height="480" alt="${esc(t.alt(label(c)))}" loading="lazy" decoding="async"></div>
              <div class="letter">
                <p class="unit">${t.unit(c.id)}</p>
                <h3 id="name-${i}">${esc(label(c))}</h3>
                <p class="story">${esc(c.description)}</p>
                <details><summary>${t.json}</summary><pre tabindex="0">${esc(JSON.stringify(c, null, 2))}</pre></details>
                <button type="button" class="btn small" data-copy="${home}#${slug}">${t.copyLink}</button>
              </div>
            </article>
          </li>`;
  }).join("");

  const keys = characters.map((c, i) =>
    `<button type="button" data-i="${i}" aria-pressed="${i === 0}"><img src="${base}img/thumb/${slugOf(c)}.webp" width="160" height="160" alt="" loading="lazy" decoding="async"><span>${esc(label(c))}</span></button>`).join("");

  const at = (kind) => ["left", "top", "width"].map((k) => `--${kind}-${k}:${place[kind][k]}%`).join(";") + `;--${kind}-ratio:${place[kind].ratio}`;
  const robot = `<div class="faro" style="${at("d")};${at("m")}">
              <picture>
                <source media="(max-aspect-ratio: 4/5)" srcset="${base}img/world/faro-m-0.webp" width="${place.m.w}" height="${place.m.h}">
                <img class="on" src="${base}img/world/faro-d-0.webp" width="${place.d.w}" height="${place.d.h}" alt="" ${eager}>
              </picture>
              <i class="glow"></i>
            </div>`;

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t.title)}</title>
  <meta name="description" content="${esc(t.description)}">
  <meta name="theme-color" content="#d98a63">
  <meta name="color-scheme" content="light">
  <link rel="canonical" href="${home}">
${Object.keys(texts).map((code) => `  <link rel="alternate" hreflang="${code}" href="${pageUrl(code)}">`).join("\n")}
  <link rel="alternate" hreflang="x-default" href="${pageUrl("en")}">
  <link rel="icon" href="${base}img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${base}img/icon-180.png">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="WALLE·API">
  <meta property="og:locale" content="${{ es: "es_ES", en: "en_US", de: "de_DE" }[lang]}">
  <meta property="og:url" content="${home}">
  <meta property="og:title" content="${esc(t.title)}">
  <meta property="og:description" content="${esc(t.description)}">
  <meta property="og:image" content="${SITE}img/og-${lang}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(t.s0[0])}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="${base}fonts/caprasimo.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${base}fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
  <style>${css.replaceAll("../fonts/", `${base}fonts/`)}</style>
  <script type="module" src="${base}js/main.js"></script>
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
</head>
<body data-base="${base}" data-copied="${t.copied}" data-copy-failed="${t.copyFailed}" data-sending="${t.sending}" data-failed="${t.failed}">
  <a class="skip" href="#personajes">${t.skip}</a>

  <header class="top">
    <a class="logo" href="#inicio">WALLE·API</a>
    <nav aria-label="${t.menu}">
      <a href="#personajes">${t.navCrew}</a>
      <a href="#postales">${t.navCards}</a>
      <a href="#api">${t.navApi}</a>
      <a href="${REPO}">GitHub</a>
    </nav>
    <nav class="lang" aria-label="${t.langLabel}">${languages}</nav>
  </header>

  <main>
    <section class="trip" id="inicio" aria-label="${esc(t.s0[0])}">
      <div class="stage">
        <div class="layer sky"></div>
        <canvas class="layer stars" aria-hidden="true"></canvas>
        <div class="layer planet"><img src="${base}img/world/planet.webp" width="2400" height="1000" alt="" loading="lazy" decoding="async"></div>
        <div class="layer clouds back"><img src="${base}img/world/clouds.webp" width="1800" height="820" alt="" loading="lazy" decoding="async"></div>
        <div class="layer ground far"><div class="frame">${plate(base, "far", eager)}</div></div>
        <div class="layer ground mid"><div class="frame">${plate(base, "mid", eager)}<i class="beacon"></i></div></div>
        <div class="layer ground near"><div class="frame">${plate(base, "near", eager)}
            ${robot}
        </div></div>
        <div class="layer clouds front"><img src="${base}img/world/puff.webp" width="1100" height="620" alt="" loading="lazy" decoding="async"><img src="${base}img/world/puff.webp" width="1100" height="620" alt="" loading="lazy" decoding="async"></div>
        <div class="motes" aria-hidden="true">${"<i></i>".repeat(14)}</div>
        <img class="plane" src="${base}img/world/plane.webp" width="450" height="350" alt="" decoding="async">

        <div class="say first">
          <h1>${t.s0[0]}</h1>
          <p>${t.s0[1]}</p>
          <p class="row"><a class="btn" href="#personajes">${t.seeCrew}</a><a class="btn ghost" href="#api">${t.tryApi}</a></p>
        </div>
        <div class="say">
          <h2>${t.s1[0]}</h2>
          <div class="note">
          <p>${t.s1[1]}</p>
          <pre><code>const r = await fetch(
  "${endpoint}"
);
const { results } = await r.json();</code></pre>
          </div>
        </div>
        <div class="say">
          <h2>${t.s2[0]}</h2>
          <p>${t.s2[1]}</p>
          <ul class="routes">${["es", "en", "de"].map((l) => `<li><code>/v1/<b>${l}</b>/characters.json</code></li>`).join("")}</ul>
        </div>
        <div class="say">
          <h2>${t.s3[0]}</h2>
          <p>${t.s3[1]} <span class="turn">${t.turn}</span></p>
          <p class="row"><a class="btn" href="#personajes">${t.enter}</a></p>
        </div>
        <div class="stops" role="group" aria-label="${t.stopsLabel}">${t.stops.map((s) => `<button type="button"><span>${s}</span></button>`).join("")}</div>
      </div>
    </section>

    <section class="room" id="personajes" aria-labelledby="crew-title">
      <div class="room-head">
        <h2 id="crew-title">${t.crewTitle}</h2>
        <p>${t.crewText}</p>
      </div>
      <div class="room-view">
        <div class="room-frame">
          <picture>
            <source type="image/avif" srcset="${base}img/world/room-1200.avif 1200w, ${base}img/world/room-2040.avif 2040w" sizes="max(100vw, 1280px)">
            <img src="${base}img/world/room-1200.webp" srcset="${base}img/world/room-1200.webp 1200w, ${base}img/world/room-2040.webp 2040w" sizes="max(100vw, 1280px)" width="2040" height="1148" alt="" loading="lazy" decoding="async">
          </picture>
          <div class="porthole"><img src="${base}img/cut/${slugOf(characters[0])}.webp" width="600" height="600" alt="" loading="lazy" decoding="async"></div>
        </div>
        <p class="big-name" aria-hidden="true">${esc(label(characters[0]))}</p>
      </div>
      <div class="wrap desk">
        <div class="desk-top">
          <button type="button" class="round" id="prev" aria-label="${t.prev}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button>
          <p class="about" aria-live="polite">${esc(characters[0].description)}</p>
          <button type="button" class="round" id="next" aria-label="${t.next}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button>
        </div>
        <div class="keys" role="group" aria-label="${t.pick}">${keys}</div>
      </div>
    </section>

    <section class="mail" id="postales" aria-labelledby="mail-title">
      <div class="wrap head">
        <div><h2 id="mail-title">${t.cardsTitle}</h2><p>${t.cardsText}</p></div>
        <div class="row"><button type="button" class="round" id="prev-card" aria-label="${t.prevCard}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button><button type="button" class="round" id="next-card" aria-label="${t.nextCard}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button></div>
      </div>
      <div class="rail" tabindex="0" role="region" aria-label="${t.rail}"><ul>${cards}
        </ul></div>
    </section>

    <section class="lab" id="api" aria-labelledby="api-title">
      <div class="wrap">
        <div class="head"><div><h2 id="api-title">${t.apiTitle}</h2><p>${t.apiText}</p></div></div>
        <form class="request" id="request">
          <label for="endpoint">GET<span class="hide"> ${t.route}</span></label>
          <select id="endpoint">
            ${["v1/es/characters.json", "v1/en/characters.json", "v1/de/characters.json", "characters.json"].map((r) => `<option value="${r}"${r === `v1/${lang}/characters.json` ? " selected" : ""}>/${r}</option>`).join("")}
          </select>
          <button class="btn hot">${t.send}</button>
        </form>
        <div class="panes">
          <div class="pane">
            <div class="pane-top">
              <h3>${t.codeTitle}</h3>
              <div class="tabs" role="group" aria-label="${t.codeLabel}"><button type="button" data-code="js" aria-pressed="true">JavaScript</button><button type="button" data-code="py" aria-pressed="false">Python</button><button type="button" data-code="curl" aria-pressed="false">curl</button></div>
            </div>
            <pre id="snippet" tabindex="0">const response = await fetch(
  "${endpoint}"
);
const { results } = await response.json();

console.log(results[0].name); // "wall·e"</pre>
            <button type="button" class="btn small" id="copy-code">${t.copyCode}</button>
          </div>
          <div class="pane">
            <div class="pane-top"><h3>${t.resTitle}</h3><p id="status" role="status"></p></div>
            <pre id="response" tabindex="0">${esc(JSON.stringify({ status: 200, message: "ok", results: [characters[0]] }, null, 2))}</pre>
            <button type="button" class="btn small" id="copy-url">${t.copyUrl}</button>
          </div>
        </div>
        <div class="faq">
          <h2>${t.faqTitle}</h2>
          <div>${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="night" aria-hidden="true"><img class="ground" src="${base}img/world/night-1200.webp" srcset="${base}img/world/night-1200.webp 1200w, ${base}img/world/night-2400.webp 2400w" sizes="max(100vw, 900px)" width="2400" height="1050" alt="" loading="lazy" decoding="async"></div>
    <div class="wrap end">
      <h2>${t.endTitle}</h2>
      <p>${t.endText}</p>
      <p class="row"><a class="btn" href="${REPO}">${t.source}</a><a class="btn ghost" href="#inicio">${t.top}</a></p>
    </div>
    <div class="wrap legal"><p>${t.fan}</p><p>${t.images} <a href="https://wayback-api.archive.org/">Wayback API Archive</a></p></div>
  </footer>
</body>
</html>
`;
}

for (const lang of Object.keys(texts)) {
  const dir = lang === "es" ? "" : `${lang}/`;
  if (dir) mkdirSync(new URL(dir, root), { recursive: true });
  writeFileSync(new URL(`${dir}index.html`, root), page(lang));
}

writeFileSync(new URL("sitemap.xml", root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(texts).map((lang) => `  <url>
    <loc>${pageUrl(lang)}</loc>
${Object.keys(texts).map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${pageUrl(l)}"/>`).join("\n")}
  </url>`).join("\n")}
</urlset>
`);

writeFileSync(new URL("404.html", root), `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Página no encontrada · WALLE·API</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="/walle-api/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/walle-api/css/style.css">
</head>
<body class="lost">
  <main>
    <img src="/walle-api/img/world/plane.webp" width="450" height="350" alt="">
    <h1>Este mensaje se perdió por el camino</h1>
    <p>La página no existe. This page doesn't exist. Diese Seite gibt es nicht.</p>
    <p class="row"><a class="btn" href="/walle-api/">Español</a><a class="btn" href="/walle-api/en/" lang="en">English</a><a class="btn" href="/walle-api/de/" lang="de">Deutsch</a></p>
  </main>
</body>
</html>
`);
console.log("Páginas generadas:", Object.keys(texts).join(", "));
