// El viaje: capas pintadas que se mueven con el scroll, y el avión de papel que las cruza.
const $ = (s) => document.querySelector(s);
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const ease = (x) => x * x * (3 - 2 * x);
const span = (p, from, to) => ease(clamp((p - from) / (to - from)));

const trip = $(".trip");
const stage = $(".stage");
const plane = $(".plane");
const says = [...document.querySelectorAll(".say")];
const buttons = [...document.querySelectorAll(".stops button")];
const stops = [0, 0.3, 0.64, 1]; // punto del scroll en que se lee cada etapa
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const tall = matchMedia("(max-aspect-ratio: 4/5)");

const layer = {
  sky: $(".sky"), stars: $(".stars"), planet: $(".planet"), back: $(".back"), front: $(".front"),
  far: $(".far"), mid: $(".mid"), near: $(".near"), motes: $(".motes"),
};

// Ruta del avión: [avance, x, y, tamaño, giro]. x e y son fracciones de la pantalla.
const routes = {
  wide: [[0, 0, 0, 1, 0], [0.09, 0.8, 0.3, 1.05, -8], [0.2, 0.62, 0.46, 1.5, 6], [0.3, 0.72, 0.5, 1.75, -4], [0.44, 0.5, 0.3, 1.15, -14], [0.64, 0.66, 0.36, 1.1, 4], [0.8, 0.56, 0.6, 0.8, -6], [0.93, 0.68, 0.5, 0.22, -10], [1, 0.7, 0.48, 0, -10]],
  tall: [[0, 0, 0, 1, 0], [0.09, 0.72, 0.42, 1.2, -8], [0.2, 0.42, 0.66, 1.7, 6], [0.3, 0.6, 0.72, 1.9, -4], [0.44, 0.4, 0.5, 1.3, -14], [0.64, 0.7, 0.62, 1.2, 4], [0.8, 0.36, 0.72, 0.9, -6], [0.93, 0.5, 0.66, 0.25, -10], [1, 0.5, 0.64, 0, -10]],
};
const hold = { d: [0.7713, 0.4804], m: [0.6723, 0.5552] }; // la mano de Faro, en fracciones de la lámina

let shown = 0;
let still;
const length = () => trip.offsetHeight - stage.clientHeight;
const nearest = (p) => stops.reduce((best, s, i) => (Math.abs(p - s) < Math.abs(p - stops[best]) ? i : best), 0);

function placePlane(p, W, H) {
  const path = tall.matches ? routes.tall : routes.wide;
  const [fx, fy] = tall.matches ? hold.m : hold.d;
  const frameW = Math.max(W, H * (tall.matches ? 9 / 16 : 16 / 9));
  const frameH = frameW * (tall.matches ? 16 / 9 : 9 / 16);
  path[0][1] = (W / 2 + (fx - 0.5) * frameW) / W;
  path[0][2] = (H - (1 - fy) * frameH) / H;
  let i = 0;
  while (i < path.length - 2 && p > path[i + 1][0]) i++;
  const at = (k) => path[clamp(k, 0, path.length - 1)];
  const t = clamp((p - at(i)[0]) / (at(i + 1)[0] - at(i)[0]));
  // Curva suave que pasa por todos los puntos
  const curve = (c) => {
    const [a, b, d, e] = [at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c]];
    return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3);
  };
  // En la mano tiene el tamaño que le toca en la lámina
  const inHand = (frameW * (tall.matches ? 0.19 : 0.1)) / plane.offsetWidth;
  const scale = Math.max(0, curve(3)) * (inHand + (1 - inHand) * span(p, 0, 0.12));
  plane.style.transform = `translate3d(${curve(1) * W}px, ${curve(2) * H}px, 0) translate(-50%, -50%) rotate(${curve(4)}deg) scale(${scale})`;
}

function render() {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  let p = clamp((scrollY - trip.offsetTop) / length());
  const current = nearest(p);
  if (calm.matches) p = stops[current]; // sin movimiento: se pasa de una escena a la siguiente
  shown = p;
  const move = (el, y) => { el.style.transform = `translate3d(0,${y * H}px,0)`; };

  move(layer.sky, 3 * clamp(p / 0.7));
  move(layer.far, p * 3.6);
  move(layer.mid, p * 4.2);
  move(layer.near, p * 5);
  layer.motes.style.opacity = 1 - clamp(p / 0.08);
  layer.stars.style.opacity = clamp((p - 0.34) / 0.2);
  move(layer.back, (p - 0.25) * 4.6);
  move(layer.front, (p - 0.28) * 6.4);
  move(layer.planet, 1.05 - span(p, 0.44, 0.63) * 1.05 + span(p, 0.74, 0.96) * 0.62);
  placePlane(p, W, H);
  if (still) still.style.opacity = span(p, 0.8, 0.96);

  says.forEach((say, i) => {
    const opacity = clamp(((i ? 0.12 : 0.1) - Math.abs(p - stops[i])) / 0.05);
    say.style.opacity = opacity;
    say.classList.toggle("off", !opacity);
  });
  buttons.forEach((b, i) => b.setAttribute("aria-current", i === current));
  $(".top").classList.toggle("light", p > 0.1);
}

// Azar con semilla: las estrellas no cambian de sitio al girar la pantalla
function drawStars() {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ratio = Math.min(devicePixelRatio, 2);
  const w = layer.stars.width = innerWidth * ratio;
  const h = layer.stars.height = innerHeight * ratio;
  const g = layer.stars.getContext("2d");
  for (let i = 0; i < 300; i++) {
    const r = (0.35 + random() ** 6 * 1.7) * ratio;
    const x = random() * w;
    const y = random() * h;
    g.globalAlpha = 0.35 + random() * 0.65;
    g.fillStyle = random() < 0.2 ? "#ffd3a1" : random() < 0.2 ? "#bcd0ff" : "#fff";
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    if (r > 1.5 * ratio) {
      const halo = g.createRadialGradient(x, y, 0, x, y, r * 5);
      halo.addColorStop(0, "#ffffff40");
      halo.addColorStop(1, "#ffffff00");
      g.globalAlpha = 1;
      g.fillStyle = halo;
      g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    }
  }
}

// Faro sigue el puntero con la cabeza y parpadea de vez en cuando
function wakeFaro() {
  const faro = $(".faro");
  const first = faro.querySelector("img");
  const poses = [first, ...[1, 2, 3, 4].map((n) => {
    const image = new Image();
    image.alt = "";
    image.src = first.currentSrc.replace("-0.webp", `-${n}.webp`);
    faro.firstElementChild.after(image);
    return image;
  })];
  const CLOSED = 4;
  let pose = 0;
  const show = (n) => { if (poses[n].complete && poses[n].naturalWidth) poses.forEach((image, i) => image.classList.toggle("on", i === n)); };
  addEventListener("pointermove", (event) => {
    if (shown > 0.12) return;
    const box = faro.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width * 0.4) / innerWidth;
    pose = x < -0.34 ? 1 : x < -0.02 ? 0 : x < 0.12 ? 2 : 3;
    show(pose);
  }, { passive: true });
  setInterval(() => {
    if (shown > 0.12 || document.hidden || pose !== 0) return;
    show(CLOSED);
    setTimeout(() => show(pose), 140);
  }, 4300);
}

async function loadSpace() {
  try {
    if (navigator.connection?.saveData) throw new Error("ahorro de datos activado");
    const { startSpace } = await import("./space.js");
    await startSpace({ trip, stage, before: plane, progress: () => shown, calm, base: document.body.dataset.base });
  } catch (error) {
    console.warn("Sin escena 3D:", error);
    $(".space")?.remove();
    still = new Image(); // sin 3D, la estación es una imagen
    still.className = "still";
    still.alt = "";
    still.src = `${document.body.dataset.base}img/world/station.webp`;
    plane.before(still);
    render();
  }
}

export function startTrip() {
  let queued = 0;
  const update = () => { queued ||= requestAnimationFrame(() => { queued = 0; render(); }); };
  let width = innerWidth;
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", () => {
    if (innerWidth !== width) { width = innerWidth; drawStars(); }
    update();
  });
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    scrollTo({ top: trip.offsetTop + stops[i] * length(), behavior: calm.matches ? "auto" : "smooth" });
  }));
  render();
  if (!plane.complete) plane.addEventListener("load", render, { once: true });

  const later = () => {
    stage.classList.add("ready");
    drawStars();
    if (!calm.matches) wakeFaro();
    // La escena 3D pesa: se pide cuando alguien empieza el viaje, varias pantallas antes de verla
    const setOff = () => {
      if (scrollY === 0 || scrollY > trip.offsetHeight) return;
      removeEventListener("scroll", setOff);
      loadSpace();
    };
    addEventListener("scroll", setOff, { passive: true });
    setOff();
  };
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 200));
  if (document.readyState === "complete") idle(later);
  else addEventListener("load", () => idle(later), { once: true });
}
