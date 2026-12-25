// La consola: todos los mandos hacen algo de verdad.
import { paintJson } from "./json.js";

const $ = (s) => document.querySelector(s);
const { base, ready, sending, failed } = document.body.dataset;
const lang = document.documentElement.lang;
const cards = [...document.querySelectorAll(".crew li")];
const keys = [...document.querySelectorAll(".keys [data-i]")];
const crew = cards.map((card) => JSON.parse(card.querySelector("pre").textContent));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const view = $(".view");
const image = view.querySelector("img");
const dial = $("#dial");
const data = $(".data");
const lamp = $("#lamp");
const big = $(".big span");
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

// El nombre ocupa siempre el ancho de la pantalla
function fitName() {
  big.style.setProperty("--fit", 10);
  const width = big.offsetWidth;
  if (width) big.style.setProperty("--fit", Math.min((10 * big.parentElement.clientWidth * 0.92) / width, 36));
}

function show(character) {
  paintJson($("#live"), character);
  data.classList.remove("typing");
  void data.offsetWidth; // reinicia la animación
  data.classList.add("typing");
}

export function choose(next, way = Math.sign(next - index) || 1) {
  index = (next + crew.length) % crew.length;
  const { slug, name } = cards[index].dataset;
  image.src = `${base}img/cut/${slug}.webp`;
  view.classList.toggle("hang", slug === "auto"); // AUTO cuelga del techo
  view.style.setProperty("--way", way);
  big.textContent = name;
  fitName();
  $(".about").textContent = crew[index].description;
  view.classList.remove("go");
  void view.offsetWidth;
  view.classList.add("go");

  dial.value = index;
  dial.setAttribute("aria-valuetext", name);
  dial.parentElement.style.setProperty("--turn", `${-150 + index * 25}deg`);
  keys.forEach((key, i) => key.setAttribute("aria-pressed", i === index));
  const box = $(".keys");
  const key = keys[index];
  box.scrollTo({ left: key.offsetLeft - box.offsetLeft - (box.clientWidth - key.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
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
    setLamp(`${response.status} · ${ms} ms`, "ok");
    $(".gauge").style.setProperty("--ms", `${-75 + Math.min(ms / 2, 150)}deg`); // de 0 a 300 ms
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
  keys.forEach((key, i) => key.addEventListener("click", () => choose(i)));
  $(".keys").addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step || event.target.id === "random") return;
    event.preventDefault();
    choose(index + step, step);
    keys[index].focus({ preventScroll: true });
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
  fitName();
  document.fonts.ready.then(fitName);
}
