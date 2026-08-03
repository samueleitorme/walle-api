const source = "v1/es/characters.json";
const cards = document.getElementById("character-cards");
const count = document.getElementById("unit-count");
const error = document.getElementById("load-error");

function renderCharacters(results) {
  cards.innerHTML = results.map((character) => `
    <article class="character-card">
      <div class="image-wrap"><img src="${character.poster}" alt="${character.name}" loading="lazy"></div>
      <div class="card-content">
        <span class="unit-id">UNIDAD ${String(character.id).padStart(2, "0")}</span>
        <h3>${character.name}</h3>
        <p>${character.description}</p>
      </div>
    </article>`).join("");
  count.textContent = `${results.length} unidades disponibles`;
  cards.setAttribute("aria-busy", "false");
}

async function loadCharacters() {
  try {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.results)) throw new Error("Formato de respuesta no válido");
    renderCharacters(data.results);
  } catch (loadError) {
    console.error("No se pudo cargar el catálogo:", loadError);
    cards.setAttribute("aria-busy", "false");
    count.textContent = "Archivo no disponible";
    error.hidden = false;
  }
}

document.getElementById("copy-endpoint").addEventListener("click", async (event) => {
  const endpoint = new URL(source, window.location.href).href;
  try {
    await navigator.clipboard.writeText(endpoint);
    event.currentTarget.textContent = "Copiado";
  } catch {
    event.currentTarget.textContent = "Copia: " + source;
  }
  window.setTimeout(() => { event.currentTarget.textContent = "Copiar endpoint"; }, 1800);
});

loadCharacters();
