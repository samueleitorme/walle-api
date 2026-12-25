// El panel: hace peticiones reales y enseña la respuesta.
import { paintCode } from "./code.js";
import { copyFrom } from "./copy.js";
import { paintJson } from "./json.js";

const $ = (s) => document.querySelector(s);
const SITE = "https://samueleitorme.github.io/walle-api/";
const { base, sending, failed } = document.body.dataset;

const snippets = {
  js: (url) => `const response = await fetch(\n  "${url}"\n);\nconst { results } = await response.json();\n\nconsole.log(results[0].name); // "wall·e"`,
  py: (url) => `import requests\n\nresponse = requests.get(\n    "${url}"\n)\nresults = response.json()["results"]\n\nprint(results[0]["name"])  # wall·e`,
  curl: (url) => `curl ${url}`,
};

const status = $("#status");
const output = $("#response");
let lang = document.documentElement.lang;
let code = "js";
let last = 0;
let marked = 0;

const path = () => `v1/${lang}/characters.json`;
const drawSnippet = () => { paintCode($("#snippet"), snippets[code](SITE + path()), code); };

// Marca un personaje en la respuesta y la desplaza hasta él
export function mark(index) {
  marked = index;
  const items = output.querySelectorAll(".item");
  items.forEach((item, i) => item.classList.toggle("on", i === index));
  if (items[index]) output.scrollTop = index ? items[index].offsetTop - 60 : 0;
}

async function send() {
  const id = ++last;
  const started = performance.now();
  status.className = "";
  status.textContent = sending;
  try {
    const response = await fetch(base + path(), { cache: "no-store" });
    const body = await response.text();
    if (id !== last) return;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const ms = Math.max(1, Math.round(performance.now() - started));
    const kb = (new Blob([body]).size / 1024).toLocaleString(document.documentElement.lang, { maximumFractionDigits: 1 });
    paintJson(output, JSON.parse(body));
    mark(marked);
    status.textContent = `${response.status} · ${ms} ms · ${kb} kB`;
  } catch (error) {
    if (id !== last) return;
    output.textContent = String(error.message);
    status.textContent = failed;
    status.className = "bad";
  }
}

// Grupo de botones en el que solo uno queda pulsado
function group(selector, change) {
  $(selector).addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    for (const b of button.parentElement.querySelectorAll("button")) b.setAttribute("aria-pressed", b === button);
    change(button.dataset);
    drawSnippet();
  });
}

export function startLab() {
  drawSnippet();
  paintJson(output, JSON.parse(output.textContent));
  mark(0);
  group(".path", (data) => { lang = data.lang; send(); });
  group(".tabs", (data) => { code = data.code; });
  $("#send").addEventListener("click", send);
  copyFrom($("#copy-code"), () => $("#snippet").textContent);
  copyFrom($("#copy-url"), () => SITE + path());
}
