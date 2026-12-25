// La consola: todos los mandos hacen algo de verdad.
import { paintJson } from "./json.js";

const $ = (s) => document.querySelector(s);
const { base, ready, waiting, received, sending, failed } = document.body.dataset;
const lang = document.documentElement.lang;
const cards = [...document.querySelectorAll(".crew li")];
const list = $(".rows");
const rows = [...list.querySelectorAll("button")];
const floats = [...document.querySelectorAll(".floats button")];
const rays = [...document.querySelectorAll(".meter path")];
const crew = cards.map((card) => JSON.parse(card.querySelector("pre").textContent));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const view = $(".main");
const image = view.querySelector("img");
const dial = $("#dial");
const lamp = $("#lamp");
const big = $(".big");
let index = 0;
let lastRequest = 0;

/* Sonido: un golpe corto de tecla, solo si se enciende */

let audio;
function click(pitch = 1) {
  if (!$("#sound").checked) return;
  audio ??= new AudioContext();
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(520 * pitch, now);
  tone.frequency.exponentialRampToValueAtTime(130 * pitch, now + 0.07);
  volume.gain.setValueAtTime(0.16, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.11);
}

function setLamp(text, state = "") {
  lamp.textContent = text;
  lamp.className = state;
}

// El haz de luz une el marco con la fila elegida, también si la lista se desplaza
function aim() {
  const top = rows[index].getBoundingClientRect().top - list.getBoundingClientRect().top;
  const beam = $(".beam");
  beam.style.transform = `translateY(${top}px)`;
  beam.classList.toggle("off", top < -4 || top > list.clientHeight - 30);
}

function show(character) {
  const live = $("#live");
  paintJson(live, character);
  live.classList.remove("typing");
  void live.offsetWidth; // reinicia la animación
  live.classList.add("typing");
}

export function choose(next, way = Math.sign(next - index) || 1) {
  index = (next + crew.length) % crew.length;
  const { slug, name } = cards[index].dataset;
  image.src = `${base}img/cut/${slug}.webp`;
  view.classList.toggle("hang", slug === "auto"); // AUTO cuelga del techo
  view.style.setProperty("--way", way);
  big.textContent = name;
  $(".about").textContent = crew[index].description;
  view.classList.remove("go");
  void view.offsetWidth;
  view.classList.add("go");

  dial.value = index;
  dial.setAttribute("aria-valuetext", name);
  dial.parentElement.style.setProperty("--turn", `${-150 + index * 25}deg`);
  rows.forEach((row, i) => row.setAttribute("aria-pressed", i === index));
  floats.forEach((float, i) => {
    float.dataset.i = (index + i + 1) % crew.length;
    float.firstChild.src = `${base}img/stamp/${cards[float.dataset.i].dataset.slug}.webp`;
  });
  list.scrollTo({ top: rows[index].parentElement.offsetTop, behavior: calm.matches ? "auto" : "smooth" });
  aim();
  show(crew[index]);
  setLamp(ready);
  click(0.8 + index * 0.04);
}

async function send() {
  const id = ++lastRequest;
  const started = performance.now();
  setLamp(sending, "busy");
  click(0.5);
  try {
    const response = await fetch(`${base}v1/${lang}/characters.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { results } = await response.json();
    if (id !== lastRequest) return;
    const ms = Math.max(1, Math.round(performance.now() - started));
    show(results[index]);
    rows.forEach((row, i) => {
      row.style.setProperty("--i", i);
      row.classList.toggle("got", Boolean(results[i]));
      row.lastChild.textContent = results[i] ? received : waiting;
    });
    setLamp(`${response.status} · ${ms} ms`, "ok");
    rays.forEach((ray, i) => ray.classList.toggle("lit", i <= ms / 10)); // cada rayo son 10 ms
    click(1.6);
  } catch (error) {
    if (id !== lastRequest) return;
    $("#live").textContent = String(error.message);
    setLamp(failed, "bad");
  }
}

export function startConsole() {
  $("#prev").addEventListener("click", () => choose(index - 1, -1));
  $("#next").addEventListener("click", () => choose(index + 1, 1));
  $("#send").addEventListener("click", send);
  $("#sound").addEventListener("change", () => click());
  $("#random").addEventListener("click", () => choose(index + 1 + Math.floor(Math.random() * (crew.length - 1))));
  dial.addEventListener("input", () => choose(Number(dial.value)));
  for (const button of [...rows, ...floats]) button.addEventListener("click", () => choose(Number(button.dataset.i)));
  list.addEventListener("scroll", aim, { passive: true });
  addEventListener("resize", aim);
  list.addEventListener("keydown", (event) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    choose(index + step, step);
    rows[index].focus({ preventScroll: true });
  });

  let startX = null;
  view.style.touchAction = "pan-y";
  view.addEventListener("pointerdown", (event) => { startX = event.clientX; });
  view.addEventListener("pointerup", (event) => {
    if (startX !== null && Math.abs(event.clientX - startX) > 45) {
      const way = event.clientX < startX ? 1 : -1;
      choose(index + way, way);
    }
    startX = null;
  });

  // Un enlace como #eve también pone a EVE en la pantalla
  const linked = cards.findIndex((card) => `#${card.id}` === location.hash);
  if (linked > 0) choose(linked);
  else paintJson($("#live"), crew[0]);
  aim();
}
