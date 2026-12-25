// El probador: hace peticiones reales y enseña la respuesta.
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

const select = $("#endpoint");
const status = $("#status");
const output = $("#response");
let code = "js";
let last = 0;

const url = () => SITE + select.value;
const drawSnippet = () => { $("#snippet").textContent = snippets[code](url()); };

async function send() {
  const id = ++last;
  const started = performance.now();
  status.className = "";
  status.textContent = sending;
  try {
    const response = await fetch(base + select.value, { cache: "no-store" });
    const body = await response.text();
    if (id !== last) return;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const ms = Math.max(1, Math.round(performance.now() - started));
    const kb = (new Blob([body]).size / 1024).toLocaleString(document.documentElement.lang, { maximumFractionDigits: 1 });
    paintJson(output, JSON.parse(body));
    status.textContent = `${response.status} · ${ms} ms · ${kb} kB`;
    status.className = "ok";
  } catch (error) {
    if (id !== last) return;
    output.textContent = String(error.message);
    status.textContent = failed;
    status.className = "bad";
  }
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
