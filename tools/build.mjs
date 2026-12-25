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
// Los estilos van dentro de cada página: así la consola se pinta sin esperar otro archivo
const css = read("css/style.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/ ?([{};,]) ?/g, "$1").replace(/: /g, ":").replace(/;}/g, "}");

function page(lang) {
  const t = texts[lang];
  const base = lang === "es" ? "" : "../";
  const home = pageUrl(lang);
  const characters = JSON.parse(read(`v1/${lang}/characters.json`)).results.map((c) => ({ ...c, description: c.description.trim() }));
  const endpoint = `${SITE}v1/${lang}/characters.json`;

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
            <article aria-labelledby="name-${i}">
              <img src="${base}img/${i ? `stamp/${slug}.webp` : c.poster.split("/").pop()}" width="480" height="480" alt="${esc(t.alt(label(c)))}" loading="lazy" decoding="async">
              <div class="file">
                <p class="unit">${t.unit(c.id)}</p>
                <h3 id="name-${i}">${esc(label(c))}</h3>
                <p class="story">${esc(c.description)}</p>
                <details><summary>${t.json}</summary><pre tabindex="0">${esc(JSON.stringify(c, null, 2))}</pre></details>
                <button type="button" class="btn" data-copy="${home}#${slug}">${t.copyLink}</button>
              </div>
            </article>
          </li>`;
  }).join("");

  const rows = characters.map((c, i) =>
    `<li><button type="button" data-i="${i}" aria-pressed="${i === 0}"><i>${String(c.id).padStart(2, "0")}</i><b>${esc(label(c))}</b><span>results[${i}]</span><em>${t.waiting}</em></button></li>`).join("");
  const floats = [1, 2, 3, 4].map((i) => `<button type="button" tabindex="-1" data-i="${i}"><img src="${base}img/stamp/${slugOf(characters[i])}.webp" width="480" height="480" alt="" decoding="async"></button>`).join("");

  // Tablero: marcas del dial (una por personaje) y rayos del medidor (uno cada 10 ms)
  const ticks = characters.map((_, i) => `<path d="M50 2v9" transform="rotate(${-150 + i * 25} 50 50)"/>`).join("");
  const rays = Array.from({ length: 30 }, (_, i) => `<path d="M100 14v${i % 5 ? 20 : 30}" transform="rotate(${-58 + i * 4} 100 118)"/>`).join("");

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t.title)}</title>
  <meta name="description" content="${esc(t.description)}">
  <meta name="theme-color" content="#05080f">
  <meta name="color-scheme" content="dark">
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
  <meta property="og:image:alt" content="${esc(t.h1)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="${base}fonts/michroma.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${base}fonts/saira.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${base}img/cut/${slugOf(characters[0])}.webp" as="image" fetchpriority="high">
  <style>${css.replaceAll("../fonts/", `${base}fonts/`)}</style>
  <script type="module" src="${base}js/main.js"></script>
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
</head>
<body data-base="${base}" data-copied="${t.copied}" data-copy-failed="${t.copyFailed}" data-ready="${t.ready}" data-waiting="${t.waiting}" data-received="${t.received}" data-sending="${t.sending}" data-failed="${t.failed}">
  <a class="skip" href="#personajes">${t.skip}</a>

  <header class="top">
    <a class="logo" href="#puente">WALLE<i></i>API</a>
    <nav aria-label="${t.menu}">
      <a href="#personajes">${t.navCrew}</a>
      <a href="#api">${t.navApi}</a>
      <a href="#manual">${t.navManual}</a>
      <a href="${REPO}">GitHub</a>
    </nav>
    <nav class="lang" aria-label="${t.langLabel}">${languages}</nav>
  </header>

  <main>
    <section class="bridge" id="puente" aria-label="${t.bridge}">
      <div class="lamps" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="wall">
        <div class="shots">
          <div class="floats" aria-hidden="true">${floats}</div>
          <div class="main">
            <img src="${base}img/cut/${slugOf(characters[0])}.webp" width="600" height="600" alt="" fetchpriority="high">
            <pre id="live" tabindex="0" aria-label="${t.screen}">${esc(JSON.stringify(characters[0], null, 2))}</pre>
            <div class="caption">
              <p class="big" aria-hidden="true">${esc(label(characters[0]))}</p>
              <p class="about" aria-live="polite">${esc(characters[0].description)}</p>
            </div>
          </div>
        </div>
        <div class="side">
          <div class="brief">
            <h1>${t.h1}</h1>
            <p>${t.intro}</p>
          </div>
          <div class="list" role="group" aria-label="${t.pick}">
            <div class="beam" aria-hidden="true"></div>
            <ul class="rows">${rows}</ul>
          </div>
        </div>
      </div>

      <div class="deck">
        <label class="sound"><input type="checkbox" id="sound" role="switch"><i></i>${t.sound}</label>
        <button type="button" class="step" id="prev" aria-label="${t.prev}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button>
        <div class="dial">
          <svg viewBox="0 0 100 100" aria-hidden="true">${ticks}<circle cx="50" cy="50" r="31"/><path class="hand" d="M50 38V17"/><circle class="eye" cx="50" cy="50" r="11"/></svg>
          <input type="range" id="dial" min="0" max="${characters.length - 1}" value="0" aria-label="${t.selector}" aria-valuetext="${esc(label(characters[0]))}">
        </div>
        <button type="button" class="step" id="next" aria-label="${t.next}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button>
        <div class="meter"><svg viewBox="0 0 200 74" aria-hidden="true">${rays}</svg><p>${t.time}</p></div>
        <button type="button" class="step wide" id="random">${t.random}</button>
        <div class="fire">
          <button type="button" id="send">${t.send}</button>
          <p id="lamp" role="status">${t.ready}</p>
        </div>
      </div>
    </section>

    <section class="crew" id="personajes" aria-labelledby="crew-title">
      <div class="wrap">
        <div class="head"><h2 id="crew-title">${t.crewTitle}</h2><p>${t.crewText}</p></div>
        <ul>${cards}
        </ul>
      </div>
    </section>

    <section class="lab" id="api" aria-labelledby="api-title">
      <div class="wrap">
        <div class="head"><h2 id="api-title">${t.apiTitle}</h2><p>${t.apiText}</p></div>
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
            <button type="button" class="btn" id="copy-code">${t.copyCode}</button>
          </div>
          <div class="pane">
            <div class="pane-top"><h3>${t.resTitle}</h3><p id="status" role="status"></p></div>
            <pre id="response" tabindex="0">${esc(JSON.stringify({ status: 200, message: "ok", results: [characters[0]] }, null, 2))}</pre>
            <button type="button" class="btn" id="copy-url">${t.copyUrl}</button>
          </div>
        </div>
      </div>
    </section>

    <section class="manual" id="manual" aria-labelledby="manual-title">
      <div class="wrap">
        <h2 id="manual-title">${t.faqTitle}</h2>
        <div>${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
      </div>
    </section>
  </main>

  <footer>
    <div class="lamps" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="wrap end">
      <h2>${t.endTitle}</h2>
      <p>${t.endText}</p>
      <p class="row"><a class="btn" href="${REPO}">${t.source}</a><a class="btn ghost" href="#puente">${t.top}</a></p>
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
    <h1>Señal perdida</h1>
    <p>La página no existe. This page doesn't exist. Diese Seite gibt es nicht.</p>
    <p class="row"><a class="btn" href="/walle-api/">Español</a><a class="btn" href="/walle-api/en/" lang="en">English</a><a class="btn" href="/walle-api/de/" lang="de">Deutsch</a></p>
  </main>
</body>
</html>
`);
console.log("Páginas generadas:", Object.keys(texts).join(", "));
