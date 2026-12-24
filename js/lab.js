// El probador: hace peticiones reales y enseña la respuesta.
import { texts } from "./i18n.js";
import { copyFrom } from "./copy.js";

const $ = (s) => document.querySelector(s);
export const BASE = "https://samueleitorme.github.io/walle-api/";

const snippets = {
  js: (url) => `const response = await fetch(\n  "${url}"\n);\nconst { results } = await response.json();\n\nconsole.log(results[0].name); // "wall·e"`,
  py: (url) => `import requests\n\nresponse = requests.get(\n    "${url}"\n)\nresults = response.json()["results"]\n\nprint(results[0]["name"])  # wall·e`,
  curl: (url) => `curl ${url}`,
};

const select = $("#endpoint");
const status = $("#status");
const output = $("#response");
let code = "js";
let lang = "es";
let last = 0;

const url = () => BASE + select.value;
const drawSnippet = () => { $("#snippet").textContent = snippets[code](url()); };

// Colorea el JSON creando nodos de texto, sin interpretar HTML
function paintJson(json) {
  const parts = JSON.stringify(json, null, 2).split(/("(?:[^"\\]|\\.)*"(?=:)|"(?:[^"\\]|\\.)*"|\b\d+\b)/);
  output.replaceChildren(...parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const span = document.createElement("span");
    span.className = part[0] !== '"' ? "num" : (parts[i + 1]?.startsWith(":") ? "key" : "str");
    span.textContent = part;
    return span;
  }));
  output.scrollTop = 0;
}

async function send() {
  const id = ++last;
  const started = performance.now();
  status.className = "";
  status.textContent = texts[lang].sending;
  try {
    const response = await fetch(select.value, { cache: "no-store" });
    const body = await response.text();
    if (id !== last) return;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const ms = Math.max(1, Math.round(performance.now() - started));
    const kb = (new Blob([body]).size / 1024).toLocaleString(lang, { maximumFractionDigits: 1 });
    paintJson(JSON.parse(body));
    status.textContent = `${response.status} · ${ms} ms · ${kb} kB`;
    status.className = "ok";
  } catch (error) {
    if (id !== last) return;
    output.textContent = String(error.message);
    status.textContent = texts[lang].failed;
    status.className = "bad";
  }
}

export function setLabLanguage(next) {
  lang = next;
  select.value = `v1/${next}/characters.json`;
  drawSnippet();
  send();
}

export function startLab() {
  $("#request").addEventListener("submit", (event) => { event.preventDefault(); send(); });
  select.addEventListener("change", () => { drawSnippet(); send(); });
  $(".tabs").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    code = button.dataset.code;
    for (const b of button.parentElement.children) b.setAttribute("aria-pressed", b === button);
    drawSnippet();
  });
  copyFrom($("#copy-code"), () => $("#snippet").textContent);
  copyFrom($("#copy-url"), url);
}
