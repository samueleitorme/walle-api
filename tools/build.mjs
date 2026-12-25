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
// Los estilos van dentro de cada página: así la página se pinta sin esperar otro archivo
const css = read("css/style.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/ ?([{};,]) ?/g, "$1").replace(/: /g, ":").replace(/;}/g, "}");

function page(lang) {
  const t = texts[lang];
  const base = lang === "es" ? "" : "../";
  const home = pageUrl(lang);
  const characters = JSON.parse(read(`v1/${lang}/characters.json`)).results.map((c) => ({ ...c, description: c.description.trim() }));
  const path = `v1/${lang}/characters.json`;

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

  const picture = (c, extra) => `<img src="${base}img/cut/${slugOf(c)}.webp" width="600" height="600" alt="${esc(t.alt(label(c)))}"${extra}>`;
  const cards = characters.map((c) => `
        <li id="${slugOf(c)}">
          ${picture(c, ' loading="lazy" decoding="async"')}
          <h3><a href="#${slugOf(c)}">${esc(label(c))}</a></h3>
          <p>${esc(c.description)}</p>
        </li>`).join("");
  const picks = characters.map((c, i) => `<li><button type="button" aria-pressed="${!i}"><b>${esc(label(c))}</b></button></li>`).join("");
  const toggles = (name, values, chosen) => values.map(([value, text]) => `<button type="button" data-${name}="${value}" aria-pressed="${value === chosen}">${text}</button>`).join("");

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t.title)}</title>
  <meta name="description" content="${esc(t.description)}">
  <meta name="theme-color" content="#060a18">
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
  <link rel="preload" href="${base}fonts/saira.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${base}img/cut/${slugOf(characters[0])}.webp" as="image" fetchpriority="high">
  <style>${css.replaceAll("../fonts/", `${base}fonts/`)}</style>
  <script type="module" src="${base}js/main.js"></script>
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
</head>
<body data-base="${base}" data-copied="${t.copied}" data-copy-failed="${t.copyFailed}" data-sending="${t.sending}" data-failed="${t.failed}">
  <a class="skip" href="#personajes">${t.skip}</a>

  <header>
    <a class="logo" href="${base || "./"}">WALLE·API</a>
    <nav aria-label="${t.menu}">
      <a href="#api">${t.navApi}</a>
      <a href="#personajes">${t.navCrew}</a>
      <a href="#manual">${t.navManual}</a>
      <a href="${REPO}">GitHub</a>
    </nav>
    <nav class="lang" aria-label="${t.langLabel}">${languages}</nav>
  </header>

  <main>
    <section class="stage" aria-labelledby="title">
      <canvas aria-hidden="true"></canvas>
      <div class="brief">
        <h1 id="title">${t.h1}</h1>
        <p class="intro">${t.intro}</p>
      </div>
      <div class="figure">${picture(characters[0], ' fetchpriority="high"')}</div>
      <div class="caption" aria-live="polite">
        <p id="who">${esc(label(characters[0]))}</p>
        <p id="what">${esc(characters[0].description)}</p>
      </div>
      <ul class="picks" aria-label="${t.pick}">${picks}</ul>
    </section>

    <section class="lab" id="api" aria-labelledby="api-title">
      <h2 class="hide" id="api-title">${t.navApi}</h2>
      <div class="request">
        <div class="path" role="group" aria-label="${t.dataLang}"><span>GET /v1/</span>${toggles("lang", Object.keys(texts).map((l) => [l, l]), lang)}<span>/characters.json</span></div>
        <p id="status" role="status"></p>
        <button type="button" id="send">${t.send}</button>
      </div>
      <div class="panes">
        <div>
          <div class="bar"><h3>${t.codeTitle}</h3><div class="tabs" role="group" aria-label="${t.codeLabel}">${toggles("code", [["js", "JavaScript"], ["py", "Python"], ["curl", "curl"]], "js")}</div><button type="button" id="copy-code">${t.copyCode}</button></div>
          <pre id="snippet" tabindex="0">const response = await fetch(
  "${SITE}${path}"
);
const { results } = await response.json();

console.log(results[0].name); // "wall·e"</pre>
        </div>
        <div>
          <div class="bar"><h3>${t.resTitle}</h3><button type="button" id="copy-url">${t.copyUrl}</button></div>
          <pre id="response" tabindex="0" aria-label="${t.resTitle}">${esc(JSON.stringify(JSON.parse(read(path)), null, 2))}</pre>
        </div>
      </div>
    </section>

    <section class="crew" id="personajes" aria-labelledby="crew-title">
      <h2 id="crew-title">${t.crewTitle}</h2>
      <ul>${cards}
      </ul>
    </section>

    <section class="manual" id="manual" aria-labelledby="manual-title">
      <h2 id="manual-title">${t.faqTitle}</h2>
      <dl>${t.faq.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join("")}</dl>
    </section>
  </main>

  <footer>
    <p>${t.fan}</p>
    <p>${t.images} <a href="https://wayback-api.archive.org/">Wayback API Archive</a></p>
    <p><a href="${REPO}">${t.source}</a></p>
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
    <h1>Aquí no hay nada</h1>
    <p>La página no existe. This page doesn't exist. Diese Seite gibt es nicht.</p>
    <p><a href="/walle-api/">Español</a><a href="/walle-api/en/" lang="en">English</a><a href="/walle-api/de/" lang="de">Deutsch</a></p>
  </main>
</body>
</html>
`);
console.log("Páginas generadas:", Object.keys(texts).join(", "));
