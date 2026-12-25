// Hace las imágenes para compartir (img/og-*.jpg) y el icono de iOS a partir de la pantalla.
// Uso, con la web servida en local y Playwright instalado: node tools/og.mjs http://localhost:8000/walle-api/
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = (name) => fileURLToPath(new URL(`../img/${name}`, import.meta.url));
const url = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const lang of ["es", "en", "de"]) {
  await page.goto(url + (lang === "es" ? "" : `${lang}/`));
  await page.addStyleTag({ content: ".top nav, .brief p { display: none !important } .bridge { min-height: 0; height: 566px } .deck { padding-block: 8px } .dial { width: 96px; height: 96px } .fire button { height: 60px }" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: out(`og-${lang}.jpg`), type: "jpeg", quality: 84 });
}
await page.setViewportSize({ width: 180, height: 180 });
await page.goto(`${url}img/favicon.svg`);
await page.evaluate(() => { document.documentElement.setAttribute("width", 180); document.documentElement.setAttribute("height", 180); document.querySelector("rect").setAttribute("rx", 0); });
await page.screenshot({ path: out("icon-180.png") });
await browser.close();
