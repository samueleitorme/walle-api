// El viaje de la portada: capas que se desplazan según el scroll.
const $ = (s) => document.querySelector(s);
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const ease = (x) => x * x * (3 - 2 * x);

const trip = $(".trip");
const stage = $(".stage");
const route = $(".route");
const says = [...document.querySelectorAll(".say")];
const stops = [0, 0.34, 0.64, 1]; // punto del scroll en que se lee cada etapa
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const isSmall = () => innerWidth < 760;

const el = {
  sky: $(".sky"), stars: $(".stars"), planet: $("#planet"), junk: $("#junk"), ship: $("#ship"),
  clouds: $("#clouds"), eve: $("#eve"), walle: $("#walle"),
  far: $("#towers-far"), mid: $("#towers-mid"), near: $("#towers-near"),
};
// Cuanto más cerca está la capa, más rápido se queda atrás
const ground = [[el.far, 0.9], [el.mid, 1.35], [el.walle, 1.7], [el.near, 2.1]];

// Azar con semilla: el paisaje es siempre el mismo
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function drawTowers(layer, size, colors, light, shade, heightAt) {
  const svg = layer.firstElementChild;
  const W = innerWidth;
  const H = svg.clientHeight;
  let out = "";
  for (let x = -size; x < W + size;) {
    const wide = 1 + Math.floor(random() * 3);
    const rows = Math.max(0, Math.round(heightAt((x + size * wide / 2) / W) * H / size + random() * 2.4 - 1.2));
    for (let r = 0; r < rows; r++) {
      const start = r > rows - 3 ? Math.floor(random() * wide) : 0;
      for (let c = start; c < wide; c++) {
        const X = x + c * size + (random() - 0.5) * size * 0.12;
        const Y = H - (r + 1) * size;
        const color = colors[Math.floor(random() * colors.length)];
        out += `<path fill="${color}" d="M${X} ${Y}h${size + 1}v${size + 1}h${-size - 1}z"/>`
          + `<path fill="${shade}" d="M${X + size * 0.68} ${Y}h${size * 0.32 + 1}v${size + 1}h${-size * 0.32 - 1}z"/>`
          + `<path fill="${light}" d="M${X} ${Y}h${size * 0.92}v${size * 0.09}h${-size * 0.92}z"/>`;
        if (size > 30) {
          out += `<path stroke="${shade}" stroke-width="2" fill="none" d="M${X + size * 0.1} ${Y + size * (0.3 + random() * 0.2)}l${size * 0.3} ${size * 0.1} ${size * 0.26} ${-size * 0.14}M${X + size * 0.12} ${Y + size * 0.72}l${size * 0.42} ${size * (random() * 0.16 - 0.08)}"/>`;
        }
      }
    }
    x += wide * size + (random() < 0.4 ? size * random() * 2 : 0);
  }
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = out;
}

function drawStars() {
  const ratio = Math.min(devicePixelRatio, 2);
  const w = el.stars.width = innerWidth * ratio;
  const h = el.stars.height = innerHeight * ratio;
  const g = el.stars.getContext("2d");
  for (let i = 0; i < 260; i++) {
    g.fillStyle = random() < 0.15 ? "#ffcf96" : "#fff";
    g.globalAlpha = 0.3 + random() * 0.7;
    g.beginPath();
    g.arc(random() * w, random() * h, (0.4 + random() * random() * 1.8) * ratio, 0, 7);
    g.fill();
  }
}

function drawJunk() {
  const satellite = '<path fill="#d98a5b" d="M-9-14H9v28H-9z"/><path fill="#7d3a4a" d="M2-14h7v28H2z"/><path fill="#6f7fc0" d="M-52-9h38V9h-38zM14-9h38V9H14z"/><path stroke="#2b1a40" stroke-width="2" d="M-39-9V9M-26-9V9M27-9V9M40-9V9"/>';
  const sputnik = '<circle r="15" fill="#e7b487"/><path fill="#8b4552" d="M0-15a15 15 0 0 1 0 30 22 22 0 0 0 0-30z"/><path stroke="#e7b487" stroke-width="2" d="M-10-10-40-26M-10 10l-30 16M-14 0h-34"/>';
  el.junk.firstElementChild.innerHTML = Array.from({ length: 26 }, (_, i) => {
    const x = i * 50 + random() * 40 - 30;
    const q = random();
    // A la izquierda va el texto: ahí la chatarra pasa por encima o por debajo
    const y = x < 640 ? (i % 2 ? 105 + q * 55 : 700 + q * 90) : 250 + Math.sin(i / 4) * 110 + q * 260;
    return `<g class="${x < 640 && y < 200 ? "over-text" : ""}" transform="translate(${x} ${y}) rotate(${random() * 360}) scale(${0.45 + random() * 1.15})">${i % 3 ? satellite : sputnik}</g>`;
  }).join("");
}

function drawScene() {
  seed = 7;
  const small = isSmall();
  drawTowers(el.far, small ? 13 : 20, ["#e29a55", "#dc9350", "#e7a25d"], "#f7c27c", "#cf8344",
    (x) => 0.2 + 0.3 * Math.abs(Math.sin(x * 7 + 1)));
  drawTowers(el.mid, small ? 22 : 36, ["#b8623a", "#ad5935", "#c06b3f"], "#e39455", "#954a2f",
    (x) => (x < 0.5 ? (small ? 0.14 : 0.13 + 0.05 * Math.sin(x * 14)) : 0.2 + 0.36 * Math.max(0, Math.sin((x - 0.42) * 6.5))));
  drawTowers(el.near, small ? 30 : 50, ["#5b2620", "#66302a", "#4f201d"], "#a65635", "#3a130f", () => 0.055);
  drawStars();
  drawJunk();
  const ship = el.ship.firstElementChild;
  ship.setAttribute("viewBox", small ? "470 60 680 420" : "0 0 1200 800");
  ship.setAttribute("preserveAspectRatio", small ? "xMidYMid meet" : "xMidYMid slice");
}

let shown = 0; // avance del viaje, de 0 a 1; lo lee también la escena 3D
const length = () => trip.offsetHeight - stage.clientHeight;
const nearest = (p) => stops.reduce((best, s, i) => (Math.abs(p - s) < Math.abs(p - stops[best]) ? i : best), 0);

function render() {
  const H = stage.clientHeight;
  const small = isSmall();
  let p = clamp((scrollY - trip.offsetTop) / length());
  const current = nearest(p);
  if (calm.matches) p = stops[current]; // sin movimiento: se pasa de una escena a la siguiente
  shown = p;
  const move = (layer, y) => { layer.style.transform = `translate3d(0,${y * H}px,0)`; };

  move(el.sky, 3 * clamp(p / 0.72));
  for (const [layer, speed] of ground) move(layer, p * 3.2 * speed);
  el.stars.style.opacity = clamp((p - 0.25) / 0.25);
  move(el.clouds, (p - 0.17) * 6.6);
  move(el.junk, (p - 0.34) * 3.8);
  move(el.planet, 1 - (small ? 1 : 0.72) * ease(clamp((p - 0.36) / 0.22)) + clamp((p - 0.72) / 0.28) * 0.6);

  const enter = clamp((p - 0.46) / 0.16);
  const leave = clamp((p - 0.72) / 0.16);
  el.eve.style.transform = `translate3d(${(1 - ease(enter)) * 60}%,${((1 - ease(enter)) * 0.5 - ease(leave) * 1.1) * H}px,0) rotate(${(1 - enter) * 14 - leave * 10}deg)`;
  const dock = ease(clamp((p - 0.76) / 0.22));
  el.ship.style.transform = `translate3d(${(1 - dock) * 110}%,${(1 - dock) * H * -0.2}px,0)`;

  says.forEach((say, i) => {
    const opacity = clamp((0.15 - Math.abs(p - stops[i])) / 0.06);
    say.style.opacity = opacity;
    say.classList.toggle("off", !opacity);
  });
  [...route.children].forEach((b, i) => b.setAttribute("aria-current", i === current));
}

export function labelStops(names) {
  route.innerHTML = names.map((name) => `<button type="button"><span>${name}</span></button>`).join("");
  render();
}

export function startTrip() {
  document.querySelector("#windows").innerHTML = Array.from({ length: 44 }, (_, i) =>
    `<path d="M${120 + i * 12} ${146 + Math.abs(i - 20) * 0.16}h6v4h-6z"/>${i < 24 ? `<path d="M${228 + i * 12} 82h6v4h-6z"/>` : ""}`).join("");

  let queued = 0;
  const update = () => { queued ||= requestAnimationFrame(() => { queued = 0; render(); }); };
  let width = innerWidth;
  let height = innerHeight;
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", () => {
    // En el móvil la barra del navegador cambia un poco el alto: no hace falta redibujar
    if (innerWidth !== width || Math.abs(innerHeight - height) > 140) {
      width = innerWidth;
      height = innerHeight;
      drawScene();
    }
    update();
  });
  route.addEventListener("click", (event) => {
    const i = [...route.children].indexOf(event.target.closest("button"));
    if (i >= 0) scrollTo({ top: trip.offsetTop + stops[i] * length(), behavior: calm.matches ? "auto" : "smooth" });
  });
  drawScene();
  render();
  loadSpace();
}

// El 3D pesa, así que llega cuando la portada ya se ve. Mientras tanto están los dibujos SVG
function loadSpace() {
  if (navigator.connection?.saveData) return;
  const load = async () => {
    try {
      await document.fonts.load("900 62px Unbounded"); // el nombre de la nave se pinta con esta letra
      const { startSpace } = await import("./space.js");
      startSpace({ trip, stage, before: el.clouds, progress: () => shown, calm });
    } catch (error) {
      console.warn("Sin escena 3D, se usan los dibujos:", error);
      document.querySelector(".space")?.remove();
    }
  };
  if (document.readyState === "complete") load();
  else addEventListener("load", load, { once: true });
}
