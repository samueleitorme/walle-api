// Colorea los ejemplos de código. Cada lenguaje tiene sus reglas, y la primera que encaja gana.
const common = {
  str: /"[^"]*"/,
  num: /\b\d+\b/,
  fn: /\b\w+(?=\()/,
};

const rules = {
  js: { com: /\/\/.*/, ...common, kw: /\b(?:const|await)\b/ },
  py: { com: /#.*/, ...common, kw: /\bimport\b/ },
  curl: { fn: /^curl/, str: /https?:\S+/ },
};

export function paintCode(box, text, language) {
  const names = Object.keys(rules[language]);
  const pattern = new RegExp(names.map((name) => `(?<${name}>${rules[language][name].source})`).join("|"), "g");
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    const span = document.createElement("span");
    span.className = names.find((name) => match.groups[name] !== undefined);
    span.textContent = match[0];
    parts.push(text.slice(end, match.index), span);
    end = match.index + match[0].length;
  }
  box.replaceChildren(...parts, text.slice(end));
}
