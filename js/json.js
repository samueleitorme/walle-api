// Colorea un JSON creando nodos de texto, sin interpretar HTML.
export function paintJson(box, json) {
  const parts = JSON.stringify(json, null, 2).split(/("(?:[^"\\]|\\.)*"(?=:)|"(?:[^"\\]|\\.)*"|\b\d+\b)/);
  box.replaceChildren(...parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const span = document.createElement("span");
    span.className = part[0] !== '"' ? "num" : (parts[i + 1]?.startsWith(":") ? "key" : "str");
    span.textContent = part;
    return span;
  }));
  box.scrollTop = 0;
}
