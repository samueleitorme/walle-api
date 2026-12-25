import { startTrip } from "./trip.js";
import { startLab } from "./lab.js";
import { copyFrom } from "./copy.js";

const $ = (s) => document.querySelector(s);
const cards = [...document.querySelectorAll(".rail li")];
const keys = [...document.querySelectorAll(".keys button")];
const room = $(".room");
const { base } = document.body.dataset;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let index = 0;

/* La sala: el personaje elegido se asoma a la ventana */

function choose(next) {
  index = (next + cards.length) % cards.length;
  const { slug, name } = cards[index].dataset;
  const image = $(".porthole img");
  image.src = `${base}img/cut/${slug}.webp`;
  $(".porthole").classList.toggle("hang", slug === "auto"); // AUTO cuelga del techo
  $(".big-name").textContent = name;
  $(".about").textContent = cards[index].querySelector(".story").textContent;
  keys.forEach((key, i) => key.setAttribute("aria-pressed", i === index));

  room.classList.remove("go");
  void room.offsetWidth; // reinicia la animación
  room.classList.add("go");
  const box = $(".keys");
  const key = keys[index];
  box.scrollTo({ left: key.offsetLeft - box.offsetLeft - (box.clientWidth - key.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
}

$("#prev").addEventListener("click", () => choose(index - 1));
$("#next").addEventListener("click", () => choose(index + 1));
keys.forEach((key, i) => key.addEventListener("click", () => choose(i)));
$(".keys").addEventListener("keydown", (event) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  choose(index + step);
  keys[index].focus({ preventScroll: true });
});

let startX = null;
const view = $(".room-view");
view.style.touchAction = "pan-y";
view.addEventListener("pointerdown", (event) => { startX = event.clientX; });
view.addEventListener("pointerup", (event) => {
  if (startX !== null && Math.abs(event.clientX - startX) > 45) choose(index + (event.clientX < startX ? 1 : -1));
  startX = null;
});

/* Las postales */

const rail = $(".rail");
const slide = (step) => rail.scrollBy({ left: step * (cards[1].offsetLeft - cards[0].offsetLeft), behavior: calm.matches ? "auto" : "smooth" });
$("#prev-card").addEventListener("click", () => slide(-1));
$("#next-card").addEventListener("click", () => slide(1));
for (const button of document.querySelectorAll("[data-copy]")) copyFrom(button, () => button.dataset.copy);

/* La cabecera: transparente en el viaje, oscura en la sala y clara desde las postales */

const header = $(".top");
const mailbox = $(".mail");
const paintHeader = () => {
  const passed = (el) => el.getBoundingClientRect().top < 78;
  const mail = passed(mailbox);
  header.classList.toggle("solid", mail);
  header.classList.toggle("night-bar", !mail && passed(room));
};
addEventListener("scroll", paintHeader, { passive: true });
paintHeader();

startTrip();
startLab();
