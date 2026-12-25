// Colorea un JSON creando nodos de texto, sin interpretar HTML. Cada personaje queda en su propio bloque.
function paint(text) {
  const parts = text.split(/("(?:[^"\\]|\\.)*"(?=:)|"(?:[^"\\]|\\.)*"|\b\d+\b)/);
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const span = document.createElement("span");
    span.className = part[0] !== '"' ? "num" : (parts[i + 1]?.startsWith(":") ? "key" : "str");
    span.textContent = part;
    return span;
  });
}

export function paintJson(box, { results, ...rest }) {
  const head = JSON.stringify(rest, null, 2).replace(/\n}$/, ',\n  "results": [\n');
  const items = results.map((result, i) => {
    const item = document.createElement("span");
    item.className = "item";
    const text = JSON.stringify(result, null, 2).replace(/^/gm, "    ");
    item.append(...paint(text + (i < results.length - 1 ? "," : "")));
    return item;
  });
  box.replaceChildren(...paint(head), ...items, "  ]\n}");
}
