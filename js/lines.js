// La proyección: cada personaje se dibuja con líneas horizontales que engordan donde la imagen tiene luz.
// Las líneas acaban en punta, cada una a su altura, antes de llegar a los textos.
const STEP = 3; // píxeles entre dos puntos de una línea
const calm = matchMedia("(prefers-reduced-motion: reduce)");

export function createLines(canvas, { area, texts, list, marker }) {
  const pen = canvas.getContext("2d");
  const sample = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  let width, height, gap, columns, rows;
  let before = null; // { image, box }: lo que se está yendo
  let now = null;
  let from, to, shown; // grosor de cada punto
  let start = 0;
  let frame = 0;
  const pointer = { x: 0, y: 0, power: 0, goal: 0 };

  function measure() {
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio, 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    gap = width < 700 ? 5 : Math.max(6, Math.min(9, height / 110));
    columns = Math.ceil(width / STEP) + 1;
    rows = Math.ceil(height / gap);
  }

  // Dónde cae el personaje dentro de la pantalla
  function place(hangs) {
    const outer = canvas.getBoundingClientRect();
    const box = area.getBoundingClientRect();
    const size = Math.min(box.height * 1.04, box.width * 1.12);
    return { x: box.left - outer.left + (box.width - size) / 2, y: box.top - outer.top + (hangs ? 0 : box.height - size), size };
  }

  function thickness({ image, box }) {
    const values = new Float32Array(columns * rows).fill(0.42);
    sample.canvas.width = columns;
    sample.canvas.height = rows;
    sample.drawImage(image, box.x / STEP, box.y / gap, box.size / STEP, box.size / gap);
    const { data } = sample.getImageData(0, 0, columns, rows);
    for (let i = 0; i < values.length; i++) {
      const alpha = data[i * 4 + 3] / 255;
      if (alpha < 0.08) continue;
      const light = (0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2]) / 255;
      values[i] = 0.12 + alpha * light ** 0.85 * gap * 0.46;
    }

    const outer = canvas.getBoundingClientRect();
    const fill = (left, top, right, bottom, value) => {
      for (let row = Math.max(0, Math.ceil(top / gap - 0.5)); row < rows && (row + 0.5) * gap < bottom; row++) {
        for (let column = Math.max(0, Math.ceil(left / STEP)); column < columns && column * STEP < right; column++) {
          values[row * columns + column] = typeof value === "number" ? value : value(column * STEP, values[row * columns + column]);
        }
      }
    };
    // La luz sale del personaje elegido en la lista
    const mark = marker()?.getBoundingClientRect();
    if (mark) {
      const end = mark.left - outer.left;
      fill(end - 170, mark.top - outer.top, end, mark.bottom - outer.top, (x, old) => Math.max(old, (1 - (end - x) / 170) * gap * 0.46));
    }
    // En pantallas anchas las líneas acaban antes de la columna de texto; en las estrechas solo ocupan el hueco del personaje
    const spot = area.getBoundingClientRect();
    const column = Math.max(...texts.map((text) => text.getBoundingClientRect().right));
    const beside = column <= spot.left + 1;
    for (let row = 0; row < rows; row++) {
      const y = (row + 0.5) * gap;
      const length = Math.abs(Math.sin(row * 12.9898) * 43758.5453) % 1; // siempre el mismo azar
      const inside = y > spot.top - outer.top && y < spot.bottom - outer.top;
      const end = beside ? column - outer.left + 10 + length * length * 170 : (inside ? 0 : width);
      for (let c = 0; c < columns; c++) values[row * columns + c] *= Math.max(0, Math.min(1, (c * STEP - end) / (beside ? 50 : 1) + (beside ? 0 : 1)));
    }
    // La lista queda limpia
    const l = list.getBoundingClientRect();
    fill(l.left - outer.left, l.top - outer.top, l.right - outer.left, l.bottom - outer.top, 0);
    return values;
  }

  function draw() {
    const progress = calm.matches ? 1 : Math.min(1, (performance.now() - start) / 750);
    pointer.power += (pointer.goal - pointer.power) * 0.16;
    if (Math.abs(pointer.goal - pointer.power) < 0.01) pointer.power = pointer.goal;

    pen.globalCompositeOperation = "source-over";
    pen.clearRect(0, 0, width, height);
    pen.fillStyle = "#9fe4ff";
    pen.beginPath();
    for (let row = 0; row < rows; row++) {
      // El cambio baja línea a línea, como un barrido
      const turn = Math.max(0, Math.min(1, progress * 1.5 - (row / rows) * 0.5));
      const ease = turn * turn * (3 - 2 * turn);
      const y = (row + 0.5) * gap;
      const near = Math.abs(y - pointer.y) < 260 ? pointer.power : 0;
      let open = -1;
      for (let column = 0; column <= columns; column++) {
        const i = row * columns + column;
        const value = column < columns ? (shown[i] = from[i] + (to[i] - from[i]) * ease) : 0;
        if (value > 0.1 && open < 0) open = column;
        if (value > 0.1 || open < 0) continue;
        trace(row, open, column - 1, y, near);
        open = -1;
      }
    }
    pen.fill();

    // El color de la imagen solo tiñe las líneas
    pen.globalCompositeOperation = "source-atop";
    const front = progress * 1.25 * height;
    for (const [item, top, bottom] of [[now, 0, front], [before, front, height]]) {
      if (!item || bottom <= top) continue;
      pen.save();
      pen.beginPath();
      pen.rect(0, top, width, bottom - top);
      pen.clip();
      pen.drawImage(item.bright, item.box.x, item.box.y, item.box.size, item.box.size);
      pen.restore();
    }
    frame = progress < 1 || pointer.power !== pointer.goal ? requestAnimationFrame(draw) : 0;
  }

  // Dibuja un tramo de línea; cerca del cursor las líneas se separan
  function trace(row, first, last, y, near) {
    const at = (column) => {
      if (!near) return y;
      const distance = ((column * STEP - pointer.x) ** 2 + (y - pointer.y) ** 2) / 9000;
      return y + (y - pointer.y) * 0.5 * near * Math.exp(-distance);
    };
    const base = row * columns;
    pen.moveTo(first * STEP, at(first) - shown[base + first]);
    for (let c = first + 1; c <= last; c++) pen.lineTo(c * STEP, at(c) - shown[base + c]);
    for (let c = last; c >= first; c--) pen.lineTo(c * STEP, at(c) + shown[base + c]);
    pen.closePath();
  }

  const wake = () => { frame ||= requestAnimationFrame(draw); };

  // Las fotos son oscuras: se aclaran una sola vez para que las líneas parezcan luz
  function brighten(image) {
    const copy = document.createElement("canvas");
    copy.width = copy.height = 600;
    const c = copy.getContext("2d");
    c.filter = "saturate(1.15) brightness(1.32)";
    c.drawImage(image, 0, 0, 600, 600);
    return copy;
  }

  function project(image, hangs) {
    if (!width) measure();
    before = now;
    now = { image, bright: brighten(image), hangs, box: place(hangs) };
    to = thickness(now);
    from = shown ? shown.slice() : new Float32Array(to.length).fill(0.42);
    shown ??= new Float32Array(to.length);
    start = performance.now();
    wake();
  }

  // Al cambiar el tamaño o la letra se vuelve a medir sin animación
  function refresh() {
    if (!now) return;
    measure();
    now.box = place(now.hangs);
    before = null;
    to = thickness(now);
    from = to;
    shown = to.slice();
    start = -1e6;
    wake();
  }

  if (matchMedia("(hover: hover)").matches && !calm.matches) {
    const stage = canvas.parentElement;
    stage.addEventListener("pointermove", (event) => {
      const box = canvas.getBoundingClientRect();
      Object.assign(pointer, { x: event.clientX - box.left, y: event.clientY - box.top, goal: 1 });
      if (now) wake();
    });
    stage.addEventListener("pointerleave", () => { pointer.goal = 0; if (now) wake(); });
  }
  return { project, refresh };
}
