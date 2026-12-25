// La escena 3D del viaje: los satélites y la estación Alba.
// Los modelos se hicieron en Blender y llegan con las texturas ya calculadas (ver tools/art).
import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BackSide, BufferAttribute, BufferGeometry, Color, DirectionalLight, Group, InstancedMesh,
  MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PMREMGenerator, PerspectiveCamera, Quaternion, Scene, SphereGeometry,
  Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer, Float32BufferAttribute,
} from "./vendor/three.min.js";

const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const ease = (x) => x * x * (3 - 2 * x);
const CAMERA_Z = 16;

// Formato propio (lo crea tools/art/meshes.py): una cabecera JSON y las columnas de cada malla
async function loadMeshes(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  let bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const plain = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    bytes = new Uint8Array(await new Response(plain).arrayBuffer());
  }
  let at = 4 + new DataView(bytes.buffer).getUint32(0, true);
  const meshes = JSON.parse(new TextDecoder().decode(bytes.subarray(4, at)));

  // Cada valor llega como la diferencia con el anterior, con sus bytes en franjas separadas
  const column = (target, offset, stride, count) => {
    const size = target.BYTES_PER_ELEMENT;
    let value = 0;
    for (let i = 0; i < count; i++) {
      let step = 0;
      for (let b = 0; b < size; b++) step |= bytes[at + b * count + i] << (8 * b);
      value += step;
      target[offset + i * stride] = value; // el tipo del array recorta el sobrante
    }
    at += size * count;
  };

  const result = {};
  for (const { name, vertices, indices, min, scale } of meshes) {
    const position = new Uint16Array(vertices * 4);
    const normal = new Int8Array(vertices * 4);
    const uv = new Uint16Array(vertices * 2);
    const index = new Uint32Array(indices);
    for (let c = 0; c < 3; c++) column(position, c, 4, vertices);
    for (let c = 0; c < 3; c++) column(normal, c, 4, vertices);
    for (let c = 0; c < 2; c++) column(uv, c, 2, vertices);
    column(index, 0, 1, indices);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 4, true));
    geometry.setAttribute("normal", new BufferAttribute(normal, 4, true));
    geometry.setAttribute("uv", new BufferAttribute(uv, 2, true));
    geometry.setIndex(new BufferAttribute(index, 1));
    // Las posiciones van de 0 a 1: esta matriz las devuelve a su tamaño
    result[name] = { geometry, restore: new Matrix4().makeScale(scale, scale, scale).setPosition(...min) };
  }
  return result;
}

async function loadMaterial(base, name, emissive) {
  const loader = new TextureLoader();
  const [map, orm, glow] = await Promise.all(["color", "orm", "glow"].map((part) => loader.loadAsync(`${base}models/${name}-${part}.webp`)));
  for (const texture of [map, orm, glow]) { texture.flipY = false; texture.anisotropy = 8; }
  map.colorSpace = glow.colorSpace = SRGBColorSpace;
  return new MeshStandardMaterial({
    map, roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: 1, metalness: 1, aoMapIntensity: 1.1,
    emissiveMap: glow, emissive: "#ffffff", emissiveIntensity: emissive,
  });
}

// Cielo para los reflejos: sol cálido a un lado, violeta al otro y el planeta debajo
function reflections(renderer) {
  const scene = new Scene();
  const ball = new SphereGeometry(10, 48, 24);
  const colors = [];
  const color = new Color();
  const sun = new Vector3(-0.62, 0.52, 0.58).normalize();
  const point = new Vector3();
  for (let i = 0; i < ball.attributes.position.count; i++) {
    point.fromBufferAttribute(ball.attributes.position, i).normalize();
    color.set("#3b3470").lerp(new Color(point.y > 0 ? "#6d68b8" : "#c46f48"), Math.abs(point.y) ** 0.7);
    color.lerp(new Color("#fff0d2"), Math.max(0, point.dot(sun)) ** 5).multiplyScalar(1 + 5 * Math.max(0, point.dot(sun)) ** 40);
    colors.push(color.r, color.g, color.b);
  }
  ball.setAttribute("color", new Float32BufferAttribute(colors, 3));
  scene.add(new Mesh(ball, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(scene, 0.02);
  generator.dispose();
  return texture;
}

function halo(color, size) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d");
  const light = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  light.addColorStop(0, "#ffffff");
  light.addColorStop(0.18, "#ffffff99");
  light.addColorStop(0.5, "#ffffff24");
  light.addColorStop(1, "#ffffff00");
  g.fillStyle = light;
  g.fillRect(0, 0, 128, 128);
  const sprite = new Sprite(new SpriteMaterial({ map: new CanvasTexture(canvas), color, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  sprite.scale.setScalar(size);
  return sprite;
}

function createSatellites(meshes, material, small) {
  let seed = 41;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const group = new Group();
  const names = ["buzon", "farolillo", "tonel"];
  const total = small ? 8 : 15;
  const items = Array.from({ length: total }, (_, i) => {
    let x = -1.08 + ((i * 0.618) % 1) * 2.16;
    let y = -0.9 + random() * 1.8;
    // Hueco para el texto: a la izquierda en escritorio, arriba en móvil
    if (small) y = -0.95 + random() * 0.95;
    else if (x < 0.2) y = (i % 2 ? 1 : -1) * (0.66 + random() * 0.28);
    const depth = random() ** 0.8;
    return {
      x, y, z: 1.5 - 13 * depth, speed: 1.35 - 0.4 * depth, size: (0.62 + random() * 0.3) * (small ? 0.72 : 1),
      axis: new Vector3(random() - 0.5, random() - 0.2, random() - 0.5).normalize(), angle: random() * 6.28, spin: (0.08 + random() * 0.2) * (i % 2 ? 1 : -1), drift: random() * 6.28,
    };
  });
  const sets = names.map((name, k) => {
    const members = items.filter((_, i) => i % names.length === k);
    const { geometry, restore } = meshes[name];
    const mesh = new InstancedMesh(geometry, material, members.length);
    mesh.frustumCulled = false;
    group.add(mesh);
    return { members, mesh, restore };
  });
  const matrix = new Matrix4();
  const place = new Vector3();
  const turn = new Quaternion();
  const scale = new Vector3();
  return {
    object: group,
    animate(time, shift, camera) {
      const slope = Math.tan(MathUtils.degToRad(camera.fov / 2));
      for (const { members, mesh, restore } of sets) {
        members.forEach((m, i) => {
          const half = slope * (camera.position.z - m.z);
          place.set((m.x + 0.012 * Math.sin(time * 0.3 + m.drift)) * half * camera.aspect, (m.y - shift * m.speed + 0.015 * Math.sin(time * 0.4 + m.drift * 2)) * half, m.z);
          turn.setFromAxisAngle(m.axis, m.angle + time * m.spin + shift * 0.45);
          mesh.setMatrixAt(i, matrix.compose(place, turn, scale.setScalar(m.size)).multiply(restore));
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

export async function startSpace({ trip, stage, before, progress, calm, base }) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  const canvas = renderer.domElement;
  canvas.className = "space";
  canvas.setAttribute("aria-hidden", "true");

  const [satMeshes, stationMeshes, satMaterial, stationMaterial] = await Promise.all([
    loadMeshes(`${base}models/satellites.bin`), loadMeshes(`${base}models/station.bin`),
    loadMaterial(base, "satellites", 1.6), loadMaterial(base, "station", 1.9),
  ]);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.z = CAMERA_Z;
  scene.environment = reflections(renderer);
  scene.environmentIntensity = 0.7;
  const sun = new DirectionalLight("#ffe2bb", 3.1);
  sun.position.set(-7, 6, 7);
  const rim = new DirectionalLight("#9b84ff", 2.4);
  rim.position.set(8, 1, -7);
  scene.add(sun, rim, new AmbientLight("#6a4f8f", 0.35));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  // La estación: la torre va quieta y el anillo gira
  const holder = new Group();
  const station = new Group();
  const parts = {};
  for (const name of ["alba", "anillo"]) {
    const { geometry, restore } = stationMeshes[name];
    const mesh = new Mesh(geometry, stationMaterial);
    mesh.applyMatrix4(restore);
    mesh.frustumCulled = false;
    parts[name] = new Group();
    parts[name].add(mesh);
    station.add(parts[name]);
  }
  const lamp = halo("#ffc676", 4.2);
  lamp.position.y = 3;
  const tip = halo("#ff6a4a", 0.7);
  tip.position.y = 5.72;
  station.add(lamp, tip);
  holder.add(station);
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
    const nowSmall = w / h <= 0.8;
    if (small !== nowSmall) {
      small = nowSmall;
      if (satellites) scene.remove(satellites.object);
      satellites = createSatellites(satMeshes, satMaterial, small);
      scene.add(satellites.object);
    }
    dirty = true;
  }

  // Arrastrar gira la estación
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

  const START = 0.36;
  function draw(time) {
    const p = progress();
    satellites.object.visible = p > START && p < 0.92;
    if (satellites.object.visible) satellites.animate(time, (p - 0.64) * 9, camera);

    const arrive = ease(clamp((p - 0.74) / 0.22));
    docked = arrive > 0.9;
    stage.classList.toggle("can-turn", docked);
    holder.visible = p > 0.74;
    if (holder.visible) {
      const halfH = Math.tan(MathUtils.degToRad(camera.fov / 2)) * CAMERA_Z;
      const halfW = halfH * camera.aspect;
      const far = 1 - arrive;
      holder.scale.setScalar(small ? Math.min(halfW / 4.1, halfH / 8.6) : Math.min(halfW / 7.4, halfH / 6.1));
      holder.position.set((small ? 0 : halfW * 0.4) + far * halfW * 0.5, (small ? -halfH * 0.32 : -halfH * 0.07) + far * halfH * 0.5 + Math.sin(time * 0.6) * 0.06, -far * 46);
      holder.rotation.set(0.27 + Math.sin(time * 0.4) * 0.012, 0, -0.2 + Math.sin(time * 0.5) * 0.015);
      station.rotation.y = 0.5 + far * 2.2 + yaw + time * 0.05;
      parts.anillo.rotation.y = time * 0.12;
      lamp.material.opacity = 0.55 + 0.2 * Math.sin(time * 1.3);
      tip.material.opacity = Math.sin(time * 2.4) > 0.3 ? 0.9 : 0.1;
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
    if (p <= START && lastP <= START && !dirty) return; // en el desierto y las nubes no hay nada que dibujar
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
  await renderer.compileAsync(scene, camera);
  stage.insertBefore(canvas, before);
  draw(0);
  trip.classList.add("has-3d");
  addEventListener("resize", resize);
  canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); trip.classList.remove("has-3d"); });
  canvas.addEventListener("webglcontextrestored", () => { trip.classList.add("has-3d"); dirty = true; });
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) run(); }).observe(stage);
  run();
}
