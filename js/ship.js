// La nave del viaje, un diseño propio modelado por código. La proa mira a +X, arriba es +Y.
import * as THREE from "./vendor/three.module.min.js";

const LENGTH = 12;
const RING = 2.75; // radio del anillo
const RING_X = -3.1;
const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const signedPow = (x, n) => Math.sign(x) * Math.abs(x) ** n;

// Azar con semilla: las mismas ventanas encendidas en cada visita
let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Forma del casco: t va de popa (0) a proa (1)
const halfWidth = (t) => 1.5 * (0.74 + 0.26 * smooth(t / 0.3)) * Math.max(0, 1 - Math.max(0, (t - 0.42) / 0.58) ** 2.3) ** 0.62;
const topOf = (t) => 0.5 + 0.38 * t ** 3;
const depthOf = (t) => (0.72 + 0.28 * smooth(t / 0.25)) * (1 - 0.72 * t ** 4);

function hullGeometry() {
  const along = 90;
  const around = 64;
  const position = [];
  const uv = [];
  const index = [];
  for (let i = 0; i <= along; i++) {
    const t = i / along;
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * Math.PI * 2;
      const s = Math.sin(a);
      position.push((t - 0.5) * LENGTH + Math.max(0, s) * 0.35 * t ** 6,
        s > 0 ? topOf(t) * s ** 0.42 : -depthOf(t) * Math.abs(s) ** 0.85,
        halfWidth(t) * signedPow(Math.cos(a), 0.62));
      uv.push(t, j / around);
      if (i < along && j < around) {
        const k = i * (around + 1) + j;
        index.push(k, k + around + 1, k + 1, k + 1, k + around + 1, k + around + 2);
      }
    }
  }
  // Tapa de popa
  const center = position.length / 3;
  position.push(-LENGTH / 2, -0.1, 0);
  uv.push(0, 0.75);
  for (let j = 0; j < around; j++) index.push(center, j, j + 1);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// Pintura del casco: blanco, vientre azul, línea roja, ventanas y el nombre
function hullTextures() {
  const W = 2048;
  const H = 1024;
  const make = (background) => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext("2d");
    g.fillStyle = background;
    g.fillRect(0, 0, W, H);
    return [canvas, g];
  };
  const [paint, p] = make("#f1ede6");
  const [glow, e] = make("#000");
  const y = (v) => (1 - v) * H;
  const band = (from, to, color) => { p.fillStyle = color; p.fillRect(0, y(to), W, (to - from) * H); };
  band(0.655, 0.845, "#d9622b");
  band(0.64, 0.655, "#1f8f8a");
  band(0.845, 0.86, "#1f8f8a");

  p.strokeStyle = "#10233c1f"; // juntas entre planchas
  p.lineWidth = 2;
  for (let x = 0; x < W; x += 64) { p.beginPath(); p.moveTo(x, 0); p.lineTo(x, H); p.stroke(); }

  for (const v of [0.012, 0.03, 0.05, 0.488, 0.47, 0.45]) {
    for (let x = 90; x < W * 0.93; x += 15) {
      const lit = random() < 0.72;
      p.fillStyle = lit ? "#ffd58a" : "#4a5878";
      p.fillRect(x, y(v) - 4, 8, 8);
      if (lit) { e.fillStyle = "#ffb851"; e.fillRect(x, y(v) - 4, 8, 8); }
    }
  }

  p.fillStyle = "#3a1d3f";
  p.font = "900 84px Unbounded, 'Arial Black', sans-serif";
  p.textAlign = "center";
  p.textBaseline = "middle";
  const name = (v, turn) => { p.save(); p.translate(W * 0.68, y(v)); p.rotate(turn); p.scale(1.15, 1); p.fillText("WALLE·API", 0, 0); p.restore(); };
  name(0.915, 0);
  name(0.585, Math.PI);

  return [paint, glow].map((canvas) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  });
}

// Planta de una cubierta: popa redondeada y proa afilada
function deckShape(length, width) {
  const shape = new THREE.Shape();
  const l = length / 2;
  shape.moveTo(-l, -width * 0.6);
  shape.quadraticCurveTo(-l, -width, -l + width * 0.6, -width);
  shape.lineTo(l * 0.25, -width);
  shape.bezierCurveTo(l * 0.7, -width, l, -width * 0.5, l, 0);
  shape.bezierCurveTo(l, width * 0.5, l * 0.7, width, l * 0.25, width);
  shape.lineTo(-l + width * 0.6, width);
  shape.quadraticCurveTo(-l, width, -l, width * 0.6);
  shape.closePath();
  return shape;
}

function flameTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const g = canvas.getContext("2d");
  const fade = g.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, "#000");
  fade.addColorStop(0.55, "#12406e");
  fade.addColorStop(1, "#a8e6ff");
  g.fillStyle = fade;
  g.fillRect(0, 0, 4, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createShip() {
  const ship = new THREE.Group();
  const [map, emissiveMap] = hullTextures();
  const white = new THREE.MeshStandardMaterial({ color: "#f1ede6", roughness: 0.42, metalness: 0.08 });
  const navy = new THREE.MeshStandardMaterial({ color: "#33254f", roughness: 0.5, metalness: 0.25 });
  const steel = new THREE.MeshStandardMaterial({ color: "#8d95ab", roughness: 0.35, metalness: 0.75 });
  const orange = new THREE.MeshStandardMaterial({ color: "#e8702f", roughness: 0.45 });
  const glass = new THREE.MeshStandardMaterial({ color: "#5cc4ff", emissive: "#1c7fd0", emissiveIntensity: 0.7, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.82 });
  const add = (geometry, material, x = 0, y = 0, z = 0, parent = ship) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  add(hullGeometry(), new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: "#fff", emissiveIntensity: 1.5, roughness: 0.42, metalness: 0.08 }));

  // Cubiertas escalonadas, con una fila de ventanas en cada una
  const windows = [];
  const spot = new THREE.Object3D();
  let height = 0.44;
  for (let k = 0; k < 4; k++) {
    const length = 6.6 - k * 1.25;
    const width = 1.2 - k * 0.19;
    const x = -0.6 + k * 0.2;
    const shape = deckShape(length, width);
    const inner = new THREE.ExtrudeGeometry(deckShape(length - 0.14, width - 0.07), { depth: 0.2, bevelEnabled: false, curveSegments: 20 });
    const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 20 });
    for (const [geometry, material, y] of [[inner, navy, height], [slab, white, height + 0.2]]) {
      add(geometry.rotateX(-Math.PI / 2), material, x, y);
    }
    const count = Math.round(length * 15);
    const points = deckShape(length - 0.12, width - 0.06).getSpacedPoints(count);
    for (let i = 0; i < count; i++) {
      const a = points[i];
      const b = points[(i + 1) % count];
      spot.position.set(x + a.x, height + 0.1, -a.y);
      spot.rotation.y = Math.atan2(b.y - a.y, b.x - a.x);
      spot.updateMatrix();
      windows.push(spot.matrix.clone());
    }
    height += 0.27;
  }
  const lights = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.095, 0.02), new THREE.MeshBasicMaterial(), windows.length);
  const tint = new THREE.Color();
  windows.forEach((matrix, i) => {
    lights.setMatrixAt(i, matrix);
    lights.setColorAt(i, tint.set(random() < 0.78 ? (random() < 0.8 ? "#ffcf7d" : "#bfe9ff") : "#39466f"));
  });
  ship.add(lights);

  // Cúpula del lido, delante de las cubiertas
  const lido = add(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), glass, 3.55, 0.62, 0);
  lido.scale.set(0.95, 0.42, 0.6);
  const rim = add(new THREE.TorusGeometry(1, 0.05, 10, 48).rotateX(Math.PI / 2), white, 3.55, 0.64, 0);
  rim.scale.set(0.97, 1, 0.62);

  // Puente de mando
  add(new THREE.CylinderGeometry(0.5, 0.36, 0.2, 40), white, -0.1, height + 0.08);
  add(new THREE.CylinderGeometry(0.47, 0.5, 0.13, 40), glass, -0.1, height + 0.24);
  add(new THREE.CylinderGeometry(0.4, 0.5, 0.08, 40), white, -0.1, height + 0.34);
  add(new THREE.SphereGeometry(0.24, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), white, -0.1, height + 0.37);
  add(new THREE.CylinderGeometry(0.012, 0.03, 0.95, 8), steel, -0.1, height + 1);
  add(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: "#ff5147" }), -0.1, height + 1.48);
  const radar = new THREE.Group();
  radar.position.set(0.95, height + 0.02, 0);
  ship.add(radar);
  add(new THREE.CylinderGeometry(0.03, 0.05, 0.4, 10), steel, 0, 0, 0, radar);
  add(new THREE.SphereGeometry(0.3, 24, 10, 0, Math.PI * 2, 0, 0.95).rotateX(Math.PI).rotateZ(-0.9), white, 0.05, 0.42, 0, radar);

  // Anillo habitable: gira alrededor del casco
  const ring = new THREE.Group();
  ring.position.set(RING_X, 0.35, 0);
  ship.add(ring);
  const teal = new THREE.MeshStandardMaterial({ color: "#1f8f8a", roughness: 0.4, metalness: 0.25 });
  const tube = (from, to, radius, width, material) => {
    const profile = [[radius - 0.16, -width], [radius + 0.1, -width], [radius + 0.18, -width * 0.6], [radius + 0.18, width * 0.6], [radius + 0.1, width], [radius - 0.16, width], [radius - 0.16, -width]];
    const geometry = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 28, from, to - from);
    geometry.rotateZ(Math.PI / 2);
    add(geometry, material, 0, 0, 0, ring);
  };
  const SEGMENTS = 6;
  for (let i = 0; i < SEGMENTS; i++) {
    const a = (i / SEGMENTS) * Math.PI * 2;
    const part = (Math.PI * 2) / SEGMENTS;
    tube(a, a + part * 0.8, RING, 0.42, white);
    tube(a + part * 0.8, a + part, RING + 0.03, 0.47, i % 2 ? teal : orange);
  }
  const ringWindows = 150;
  const ringLights = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.03, 0.06), new THREE.MeshBasicMaterial(), ringWindows * 2);
  for (let i = 0; i < ringWindows * 2; i++) {
    const a = (Math.floor(i / 2) / ringWindows) * Math.PI * 2;
    spot.position.set(i % 2 ? 0.13 : -0.13, Math.cos(a) * (RING + 0.18), Math.sin(a) * (RING + 0.18));
    spot.rotation.set(a, 0, 0);
    spot.updateMatrix();
    ringLights.setMatrixAt(i, spot.matrix);
    ringLights.setColorAt(i, tint.set(random() < 0.75 ? "#ffcf7d" : "#39466f"));
  }
  ring.add(ringLights);
  const spokes = 3;
  for (let i = 0; i < spokes; i++) {
    const spoke = add(new THREE.CylinderGeometry(0.07, 0.07, RING * 2 - 0.2, 12), steel, 0, 0, 0, ring);
    spoke.rotation.x = (i / spokes) * Math.PI;
  }

  // Cápsulas de salvamento a los dos lados
  const pods = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.07, 0.17, 6, 12).rotateZ(Math.PI / 2), orange, 22);
  for (let i = 0; i < 22; i++) {
    const t = 0.34 + Math.floor(i / 2) * 0.036;
    pods.setMatrixAt(i, new THREE.Matrix4().makeTranslation((t - 0.5) * LENGTH, 0.56, (i % 2 ? 1 : -1) * (halfWidth(t) - 0.12)));
  }
  ship.add(pods);

  // Motores: tres en popa y uno en cada costado
  const bell = new THREE.LatheGeometry([[0.2, 0.9], [0.4, 0.72], [0.44, 0.2], [0.36, 0], [0.47, -0.42], [0.43, -0.42], [0.3, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 36).rotateZ(-Math.PI / 2);
  const glowDisc = new THREE.CircleGeometry(0.33, 28).rotateY(-Math.PI / 2);
  const hot = new THREE.MeshBasicMaterial({ color: "#c9f1ff" });
  const flameShape = new THREE.ConeGeometry(0.36, 3.4, 28, 1, true).rotateZ(Math.PI / 2).translate(-1.7, 0, 0);
  const flameMaterial = new THREE.MeshBasicMaterial({
    map: flameTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide,
    // Suma luz sin tocar la transparencia del lienzo, que está encima del cielo
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  const flames = [];
  const engine = (x, y, z, scale) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.scale.setScalar(scale);
    ship.add(group);
    add(bell, steel, 0, 0, 0, group).material.side = THREE.DoubleSide;
    add(glowDisc, hot, -0.2, 0, 0, group);
    flames.push(add(flameShape, flameMaterial, -0.25, 0, 0, group));
  };
  engine(-6.25, -0.12, 0, 1.15);
  engine(-6.1, -0.12, -0.86, 0.85);
  engine(-6.1, -0.12, 0.86, 0.85);
  engine(-6, 0.62, 0, 0.6);

  // Aletas de popa
  const fin = new THREE.Shape([[0, 0], [1.7, 0], [0.35, 1.25], [-0.35, 1.25]].map(([x, y]) => new THREE.Vector2(x, y)));
  const finShape = new THREE.ExtrudeGeometry(fin, { depth: 0.07, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  for (const side of [-1, 1]) {
    const mesh = add(finShape, orange, -5.9, 0.38, side * 0.92);
    mesh.rotation.x = side * 0.42;
  }

  return {
    object: ship,
    animate(time, power) {
      radar.rotation.y = time * 0.9;
      ring.rotation.x = time * 0.18;
      flames.forEach((flame, i) => { flame.scale.x = power * (0.86 + 0.14 * Math.sin(time * 23 + i * 2.1) * Math.sin(time * 9 + i)); });
    },
  };
}
