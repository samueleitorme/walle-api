// La chatarra en órbita: cuatro tipos de satélite repetidos con InstancedMesh.
import * as THREE from "./vendor/three.module.min.js";

function panelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const g = canvas.getContext("2d");
  g.fillStyle = "#c3cbe6";
  g.fillRect(0, 0, 256, 128);
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 4; y++) {
      g.fillStyle = (x * 5 + y * 3) % 7 < 3 ? "#2c4cab" : "#3b62cc";
      g.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
      g.fillStyle = "#ffffff2b";
      g.fillRect(x * 32 + 2, y * 32 + 2, 28, 4);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Cada tipo es una lista de piezas [geometría, material]
function models() {
  const metal = (color, roughness = 0.35, metalness = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const foil = metal("#e59a3c", 0.32, 0.75, { flatShading: true });
  const steel = metal("#c7ccd9");
  const dark = metal("#4d3a4a", 0.6, 0.4);
  const cream = metal("#f0dcc0", 0.5, 0.15, { side: THREE.DoubleSide });
  const rust = metal("#b4512f", 0.75, 0.25);
  const panel = new THREE.MeshStandardMaterial({ map: panelTexture(), roughness: 0.3, metalness: 0.35 });

  const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const rod = (radius, length) => new THREE.CylinderGeometry(radius, radius, length, 8);
  const dish = (radius) => new THREE.SphereGeometry(radius, 28, 10, 0, Math.PI * 2, 0, 0.85).rotateX(Math.PI).translate(0, radius, 0);

  const classic = [
    [box(0.62, 0.8, 0.62), foil],
    [box(0.66, 0.1, 0.66, 0, 0.42), dark],
    [rod(0.035, 3.9).rotateZ(Math.PI / 2), steel],
    [box(1.35, 0.7, 0.04, 1.25), panel],
    [box(1.35, 0.7, 0.04, -1.25), panel],
    [dish(0.42).translate(0, 0.5, 0), cream],
    [rod(0.02, 0.45).translate(0, 0.75, 0), steel],
  ];
  const sputnik = [
    [new THREE.SphereGeometry(0.5, 32, 20), steel],
    [new THREE.TorusGeometry(0.505, 0.035, 8, 40), dark],
    ...[[0.5, 0.35], [0.5, -0.35], [-0.5, 0.35], [-0.5, -0.35]].map(([y, z]) =>
      [rod(0.018, 2.1).translate(0, -1.4, 0).rotateZ(-0.95).rotateX(Math.atan2(z, y)), cream]),
  ];
  const comms = [
    [new THREE.CylinderGeometry(0.42, 0.42, 0.95, 8), foil],
    [new THREE.CylinderGeometry(0.44, 0.44, 0.1, 8).translate(0, -0.4, 0), dark],
    [dish(0.95).translate(0, 0.5, 0), cream],
    [rod(0.025, 0.9).translate(0, 0.95, 0), steel],
    [new THREE.SphereGeometry(0.07, 12, 8).translate(0, 1.4, 0), rust],
    [box(1.7, 0.55, 0.04, 1.32, -0.1), panel],
    [box(1.7, 0.55, 0.04, -1.32, -0.1), panel],
  ];
  const stage = [
    [new THREE.CylinderGeometry(0.4, 0.4, 1.5, 28), cream],
    [new THREE.CylinderGeometry(0.41, 0.41, 0.22, 28).translate(0, 0.35, 0), rust],
    [new THREE.CylinderGeometry(0.41, 0.41, 0.08, 28).translate(0, -0.6, 0), dark],
    [new THREE.CylinderGeometry(0.16, 0.36, 0.45, 24, 1, true).translate(0, -0.97, 0), new THREE.MeshStandardMaterial({ color: "#5d5566", roughness: 0.4, metalness: 0.7, side: THREE.DoubleSide })],
    [new THREE.SphereGeometry(0.4, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(0, 0.75, 0), steel],
  ];
  return [classic, sputnik, comms, classic, stage];
}

export function createSatellites(random, small) {
  const group = new THREE.Group();
  const kinds = models();
  const total = small ? 15 : 30;
  const items = Array.from({ length: total }, (_, i) => {
    let x = -1.05 + ((i * 0.618) % 1) * 2.1;
    let y = -0.95 + random() * 1.9;
    // Hueco para el texto: a la izquierda en escritorio, arriba en móvil
    if (small) y = -0.9 + random() * 0.95;
    else if (x < 0.12) y = (i % 2 ? 1 : -1) * (0.55 + random() * 0.32);
    const depth = random();
    return {
      x, y,
      z: -11 * depth,
      speed: 1.25 - 0.25 * depth,
      size: (0.42 + random() * 0.4) * (small ? 0.8 : 1),
      axis: new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
      angle: random() * 6.28,
      spin: (0.12 + random() * 0.35) * (random() < 0.5 ? -1 : 1),
      drift: random() * 6.28,
    };
  });
  const sets = kinds.map((parts, k) => {
    const members = items.filter((_, i) => i % kinds.length === k);
    const meshes = parts.map(([geometry, material]) => {
      const mesh = new THREE.InstancedMesh(geometry, material, members.length);
      mesh.frustumCulled = false;
      group.add(mesh);
      return mesh;
    });
    return { members, meshes };
  });

  const matrix = new THREE.Matrix4();
  const place = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  return {
    object: group,
    // shift: cuántas medias pantallas ha avanzado el viaje desde la órbita
    animate(time, shift, camera) {
      const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      for (const { members, meshes } of sets) {
        members.forEach((m, i) => {
          const half = slope * (camera.position.z - m.z);
          place.set((m.x + 0.012 * Math.sin(time * 0.3 + m.drift)) * half * camera.aspect,
            (m.y - shift * m.speed + 0.015 * Math.sin(time * 0.4 + m.drift * 2)) * half, m.z);
          turn.setFromAxisAngle(m.axis, m.angle + time * m.spin + shift * 0.5);
          matrix.compose(place, turn, scale.setScalar(m.size));
          for (const mesh of meshes) mesh.setMatrixAt(i, matrix);
        });
        for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
