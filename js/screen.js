// La pantalla: elegir un personaje en la lista cambia la proyección, el texto y la parte marcada del JSON.
import { createLines } from "./lines.js";
import { mark } from "./lab.js";

const $ = (s) => document.querySelector(s);
const { base } = document.body.dataset;
const crew = [...document.querySelectorAll(".crew li")];
const picks = [...document.querySelectorAll(".picks button")];
const stage = $(".stage");
const photo = $(".figure img");
let index = 0;
let last = 0;
let lines;

async function project() {
  const id = ++last;
  const image = new Image();
  image.src = `${base}img/cut/${crew[index].id}.webp`;
  try {
    await image.decode();
    if (id === last) lines.project(image, crew[index].id === "auto"); // AUTO cuelga del techo
    stage.classList.add("lit");
  } catch {
    photo.src = image.src; // sin la proyección, queda la foto
  }
}

function choose(next) {
  index = (next + crew.length) % crew.length;
  const card = crew[index];
  picks.forEach((pick, i) => pick.setAttribute("aria-pressed", i === index));
  picks[index].scrollIntoView({ block: "nearest", inline: "center" });
  $("#who").textContent = card.querySelector("h3").textContent;
  $("#what").textContent = card.querySelector("p").textContent;
  photo.alt = card.querySelector("img").alt;
  mark(index);
  project();
}

export function startScreen() {
  lines = createLines($("canvas"), {
    area: $(".figure"),
    texts: [...document.querySelectorAll(".brief, .caption")],
    list: $(".picks"),
    marker: () => (matchMedia("(min-width: 1001px)").matches ? picks[index] : null),
  });
  picks.forEach((pick, i) => pick.addEventListener("click", () => choose(i)));
  $(".picks").addEventListener("keydown", (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    choose(index + step);
    picks[index].focus({ preventScroll: true });
  });

  let startX = null;
  const figure = $(".figure");
  figure.addEventListener("pointerdown", (event) => { startX = event.clientX; });
  figure.addEventListener("pointerup", (event) => {
    const moved = startX === null ? 0 : event.clientX - startX;
    if (Math.abs(moved) > 45) choose(index - Math.sign(moved));
    startX = null;
  });

  // Un enlace como #eve también proyecta a EVE
  const linked = crew.findIndex((card) => `#${card.id}` === location.hash);
  if (linked > 0) choose(linked);
  else project();
  document.fonts.ready.then(() => lines.refresh());
  new ResizeObserver(() => lines.refresh()).observe(stage);
}
