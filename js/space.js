// La escena 3D del viaje: satélites en órbita y la nave al final.
// Si el navegador no puede con WebGL, se quedan los dibujos SVG de index.html.
import * as THREE from "./vendor/three.module.min.js";
import { createShip } from "./ship.js";
import { createSatellites } from "./satellites.js";

const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const ease = (x) => x * x * (3 - 2 * x);
const CAMERA_Z = 16;
const POSE = Math.PI + 0.62; // proa hacia la izquierda y hacia quien mira

// Un cielo sencillo para los reflejos del metal: luz cálida abajo, fría arriba
function reflections(renderer) {
  const scene = new THREE.Scene();
  const ball = new THREE.SphereGeometry(10, 32, 16);
  const colors = [];
  const color = new THREE.Color();
  for (let i = 0; i < ball.attributes.position.count; i++) {
    const h = ball.attributes.position.getY(i) / 10;
    color.set("#4a3f78").lerp(new THREE.Color(h > 0 ? "#cfe0ff" : "#c8713d"), Math.abs(h) ** 0.8);
    colors.push(color.r, color.g, color.b);
  }
  ball.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(scene, 0.03).texture;
  generator.dispose();
  return texture;
}

export function startSpace({ trip, stage, before, progress, calm }) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  const canvas = renderer.domElement;
  canvas.className = "space";
  canvas.setAttribute("aria-hidden", "true");
  stage.insertBefore(canvas, before);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.z = CAMERA_Z;
  scene.environment = reflections(renderer);
  scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight("#fff3df", 2.6);
  sun.position.set(-6, 8, 9);
  const back = new THREE.DirectionalLight("#9a7bff", 1.6);
  back.position.set(7, 2, -8);
  scene.add(sun, back);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  let seed = 23;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ship = createShip();
  const holder = new THREE.Group(); // el soporte inclina la nave; dentro gira sobre sí misma
  holder.add(ship.object);
  scene.add(holder);

  let satellites;
  let small;
  let ratio = Math.min(devicePixelRatio, 2);
  let dirty = true;
  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (small !== w < 760) {
      small = w < 760;
      if (satellites) scene.remove(satellites.object);
      seed = 23;
      satellites = createSatellites(random, small);
      scene.add(satellites.object);
    }
    dirty = true;
  }

  // Arrastrar gira la nave
  let docked = false;
  let yaw = 0;
  let speed = 0;
  let grabbed = null;
  stage.addEventListener("pointerdown", (event) => {
    if (!docked || event.target.closest("a, button, .say")) return;
    grabbed = event.clientX;
    speed = 0;
  });
  addEventListener("pointermove", (event) => {
    if (grabbed === null) return;
    speed = (event.clientX - grabbed) * 0.008;
    yaw += speed;
    grabbed = event.clientX;
    dirty = true;
  });
  for (const type of ["pointerup", "pointercancel"]) addEventListener(type, () => { grabbed = null; });

  function draw(time) {
    const p = progress();
    const shift = (p - 0.34) * 7.6;
    satellites.object.visible = p > 0.03 && p < 0.72;
    if (satellites.object.visible) satellites.animate(time, shift, camera);

    const arrive = ease(clamp((p - 0.66) / 0.28));
    docked = arrive > 0.9;
    stage.classList.toggle("can-turn", docked);
    holder.visible = p > 0.66;
    if (holder.visible) {
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAMERA_Z;
      const halfW = halfH * camera.aspect;
      const size = small ? halfW / 6.3 : Math.min(halfW / 10.2, halfH / 4.6);
      const far = 1 - arrive;
      holder.scale.setScalar(size);
      holder.position.set((small ? 0 : halfW * 0.41) + far * halfW * 1.5,
        (small ? -halfH * 0.2 : 0) + far * halfH * 0.9 + Math.sin(time * 0.7) * 0.07, -far * 16);
      holder.rotation.set(0.3 + Math.sin(time * 0.5) * 0.015, 0, Math.sin(time * 0.6) * 0.02);
      ship.object.rotation.y = POSE + far * 1.5 + yaw + Math.sin(time * 0.25) * 0.08;
      ship.animate(time, 0.55 + far * 0.7);
    }
    renderer.render(scene, camera);
  }

  let onScreen = true;
  let running = false;
  let lastP = -1;
  let last = 0;
  let slow = 0;
  let clock = 0;
  function frame(now) {
    if (!onScreen) { running = false; return; }
    requestAnimationFrame(frame);
    const step = Math.min(now - last, 100);
    last = now;
    const p = progress();
    if (p <= 0.03 && lastP <= 0.03 && !dirty) return; // en la Tierra no hay nada que dibujar
    if (calm.matches && p === lastP && !dirty) return;
    if (!calm.matches) clock += step / 1000;
    if (grabbed === null && Math.abs(speed) > 0.0005) { yaw += speed; speed *= 0.94; }
    lastP = p;
    dirty = false;
    draw(clock);
    // Si el equipo va justo, baja la resolución antes que la fluidez
    slow = step > 30 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 30 && ratio > 1) { ratio = Math.max(1, ratio * 0.7); slow = 0; resize(); }
  }
  const run = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

  resize();
  renderer.compile(scene, camera);
  draw(0);
  trip.classList.add("has-3d");
  addEventListener("resize", resize);
  canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); trip.classList.remove("has-3d"); });
  canvas.addEventListener("webglcontextrestored", () => { trip.classList.add("has-3d"); dirty = true; });
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) run(); }).observe(stage);
  run();
}
