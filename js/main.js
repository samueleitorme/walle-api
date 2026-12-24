import { texts, initialLanguage, saveLanguage, translatePage } from "./i18n.js";
import { startTrip, labelStops } from "./trip.js";
import { BASE, startLab, setLabLanguage } from "./lab.js";
import { copyFrom } from "./copy.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const catalogs = {};
let lang = initialLanguage();
let index = 0;

const slugOf = (character) => character.poster.split("/").pop().replace(/\.\w+$/, "");

async function catalog(code) {
  if (!catalogs[code]) {
    const response = await fetch(`v1/${code}/characters.json`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    catalogs[code] = (await response.json()).results;
  }
  return catalogs[code];
}

/* Personajes */

function drawKeys() {
  $(".keys").replaceChildren(...catalogs[lang].map((character) => {
    const button = document.createElement("button");
    const image = new Image(160, 160);
    button.type = "button";
    button.setAttribute("aria-label", character.name);
    image.src = `img/thumb/${slugOf(character)}.webp`;
    image.alt = "";
    button.append(image);
    return button;
  }));
}

function drawCharacter(animate) {
  const all = catalogs[lang];
  const character = all[index];
  const slug = slugOf(character);

  $(".name span").textContent = character.name;
  $(".name").style.setProperty("--n", Math.max(character.name.length, 3.4));
  $(".bot img").src = `img/cut/${slug}.webp`;
  $(".bot").classList.toggle("top", slug === "auto"); // AUTO cuelga del techo
  $(".about").textContent = character.description;
  $(".read").textContent = `GET /v1/${lang}/characters.json\nresults[${index}].name → "${character.name}"`;

  $(".photo img").src = `img/${slug}.jpeg`;
  $(".photo img").alt = character.name;
  $(".unit").textContent = texts[lang].unit(character.id, all.length);
  $(".info h3").textContent = character.name;
  $(".info p").textContent = character.description;
  $(".stub pre").textContent = JSON.stringify(character, null, 2);

  $$(".keys button").forEach((b, i) => b.setAttribute("aria-pressed", i === index));
  if (!animate) return;
  const screen = $(".screen");
  screen.classList.remove("go");
  void screen.offsetWidth; // reinicia la animación
  screen.classList.add("go");
  const keys = $(".keys");
  const key = keys.children[index];
  keys.scrollTo({ left: key.offsetLeft - keys.offsetLeft - (keys.clientWidth - key.offsetWidth) / 2, behavior: "smooth" });
}

function choose(next) {
  if (!catalogs[lang]) return;
  const total = catalogs[lang].length;
  index = (next + total) % total;
  drawCharacter(true);
  history.replaceState(null, "", `#${slugOf(catalogs[lang][index])}`);
}

// Un enlace como #eve abre la ficha de ese personaje
function openFromHash(behavior) {
  const found = catalogs[lang].findIndex((c) => slugOf(c) === location.hash.slice(1));
  if (found < 0) return;
  index = found;
  drawCharacter(false);
  $("#ficha").scrollIntoView({ behavior });
}

function listenToConsole() {
  $("#prev").addEventListener("click", () => choose(index - 1));
  $("#next").addEventListener("click", () => choose(index + 1));
  $(".keys").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) choose([...button.parentElement.children].indexOf(button));
  });

  addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("select, pre")) return;
    const box = $(".console").getBoundingClientRect();
    if (box.top > innerHeight * 0.6 || box.bottom < innerHeight * 0.3) return;
    if (event.key === "ArrowRight") choose(index + 1);
    if (event.key === "ArrowLeft") choose(index - 1);
  });

  const screen = $(".screen");
  let startX = null;
  screen.addEventListener("pointerdown", (event) => { startX = event.pointerType === "touch" ? event.clientX : null; });
  screen.addEventListener("pointerup", (event) => {
    if (startX !== null && Math.abs(event.clientX - startX) > 45) choose(index + (event.clientX < startX ? 1 : -1));
    startX = null;
  });
  if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
    screen.addEventListener("pointermove", (event) => {
      const x = event.clientX / innerWidth - 0.5;
      $(".bot").style.transform = `translateX(${x * 26}px)`;
      $(".name").style.transform = `translateX(${x * -34}px)`;
    });
  }
  copyFrom($("#copy-link"), () => `${BASE}#${slugOf(catalogs[lang][index])}`);
}

/* Idioma */

async function setLanguage(next) {
  try {
    await catalog(next);
  } catch (error) {
    console.error("No se pudo cargar el catálogo:", error);
    $("#load-error").hidden = false;
    return false;
  }
  $("#load-error").hidden = true;
  lang = next;
  translatePage(lang);
  labelStops(texts[lang].stops);
  $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  $("#trip-code").textContent = `const r = await fetch(\n  "${BASE}v1/${lang}/characters.json"\n);\nconst { results } = await r.json();`;
  $("#trip-eve").textContent = catalogs[lang].find((c) => slugOf(c) === "eve").description;
  drawCharacter(false);
  setLabLanguage(lang);
  return true;
}

/* Arranque */

startTrip();
translatePage(lang);
labelStops(texts[lang].stops);
startLab();
listenToConsole();

$(".lang").addEventListener("click", async (event) => {
  const next = event.target.closest("button")?.dataset.lang;
  if (next && await setLanguage(next)) saveLanguage(next);
});

// La cabecera es transparente sobre el viaje y blanca a partir de la consola
new IntersectionObserver(([entry]) => {
  $(".top").classList.toggle("solid", !entry.isIntersecting);
}, { rootMargin: "-70px 0px 0px" }).observe($(".trip"));

try {
  await catalog(lang);
  drawKeys();
  await setLanguage(lang);
  openFromHash("instant");
  addEventListener("hashchange", () => openFromHash("auto"));
} catch (error) {
  console.error("No se pudo cargar el catálogo:", error);
  $("#load-error").hidden = false;
}
