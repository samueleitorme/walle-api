// Textos de la web. El español también está escrito en index.html.
export const texts = {
  es: {
    title: "WALLE·API: personajes de WALL·E en JSON",
    skip: "Saltar a los personajes", langLabel: "Idioma",
    navCrew: "Personajes", navCard: "Ficha", navApi: "Probar la API",
    s0Title: "De la Tierra a la Axiom",
    s0Text: "Trece personajes de WALL·E en una API gratuita y en tres idiomas. Haz scroll para despegar.",
    s0Cta: "Ver personajes",
    s1Title: "Un fetch y estás en órbita", s1Text: "Sin clave, sin registro y sin servidor.",
    s2Title: "EVE ya viene de camino",
    s3Title: "Bienvenido a la Axiom", s3Text: "A bordo te espera toda la tripulación.", s3Turn: "Arrastra la nave para girarla.", s3Cta: "Subir a bordo",
    routeLabel: "Etapas del viaje", stops: ["Tierra", "Órbita", "Espacio", "Axiom"],
    crewTitle: "Trece unidades a bordo. Elige una.",
    pick: "Elegir personaje", prev: "Personaje anterior", next: "Personaje siguiente",
    cardTitle: "Cada unidad tiene su tarjeta de embarque", cardJson: "Lo que devuelve la API",
    unit: (n, total) => `Unidad ${n} de ${total}`,
    copyLink: "Copiar enlace a esta ficha", copyCode: "Copiar código", copyUrl: "Copiar endpoint",
    copied: "Copiado", copyFailed: "No se pudo copiar",
    apiTitle: "Prueba la API aquí mismo",
    apiText: "Las tres rutas devuelven el mismo formato: solo cambia el idioma de la descripción. Puedes pasar de una a otra sin tocar tu código.",
    send: "Enviar petición", codeTitle: "Tu código", codeLabel: "Lenguaje", resTitle: "Respuesta",
    sending: "Enviando…", failed: "La petición ha fallado",
    legacy: "La ruta /characters.json es la original, en inglés, y se mantiene para no romper los proyectos que ya la usan.",
    loadError: "No se ha podido cargar el catálogo. Comprueba la conexión y recarga la página.",
    fan: "Proyecto de fans no oficial. WALL·E y sus personajes pertenecen a sus respectivos propietarios.",
    images: "Imágenes de los personajes:", film: "Ver la película en Disney+",
  },
  en: {
    title: "WALLE·API: WALL·E characters as JSON",
    skip: "Skip to the characters", langLabel: "Language",
    navCrew: "Characters", navCard: "Card", navApi: "Try the API",
    s0Title: "From Earth to the Axiom",
    s0Text: "Thirteen WALL·E characters in a free API, in three languages. Scroll to lift off.",
    s0Cta: "See the characters",
    s1Title: "One fetch and you're in orbit", s1Text: "No key, no sign-up, no server.",
    s2Title: "EVE is on her way",
    s3Title: "Welcome to the Axiom", s3Text: "The whole crew is waiting on board.", s3Turn: "Drag the ship to turn it.", s3Cta: "Come aboard",
    routeLabel: "Stages of the trip", stops: ["Earth", "Orbit", "Space", "Axiom"],
    crewTitle: "Thirteen units on board. Pick one.",
    pick: "Pick a character", prev: "Previous character", next: "Next character",
    cardTitle: "Every unit has its boarding pass", cardJson: "What the API returns",
    unit: (n, total) => `Unit ${n} of ${total}`,
    copyLink: "Copy link to this card", copyCode: "Copy code", copyUrl: "Copy endpoint",
    copied: "Copied", copyFailed: "Couldn't copy",
    apiTitle: "Try the API right here",
    apiText: "All three routes return the same format: only the language of the description changes. Switch between them without touching your code.",
    send: "Send request", codeTitle: "Your code", codeLabel: "Language", resTitle: "Response",
    sending: "Sending…", failed: "The request failed",
    legacy: "The /characters.json route is the original one, in English. It stays so that projects already using it keep working.",
    loadError: "The catalogue couldn't be loaded. Check your connection and reload the page.",
    fan: "Unofficial fan project. WALL·E and its characters belong to their respective owners.",
    images: "Character images:", film: "Watch the film on Disney+",
  },
  de: {
    title: "WALLE·API: WALL·E-Figuren als JSON",
    skip: "Zu den Figuren springen", langLabel: "Sprache",
    navCrew: "Figuren", navCard: "Karte", navApi: "API testen",
    s0Title: "Von der Erde zur Axiom",
    s0Text: "Dreizehn WALL·E-Figuren in einer kostenlosen API, in drei Sprachen. Scrolle, um abzuheben.",
    s0Cta: "Figuren ansehen",
    s1Title: "Ein fetch und du bist im Orbit", s1Text: "Ohne Schlüssel, ohne Anmeldung, ohne Server.",
    s2Title: "EVE ist schon unterwegs",
    s3Title: "Willkommen auf der Axiom", s3Text: "An Bord wartet die ganze Crew.", s3Turn: "Zieh am Schiff, um es zu drehen.", s3Cta: "An Bord gehen",
    routeLabel: "Etappen der Reise", stops: ["Erde", "Orbit", "Weltraum", "Axiom"],
    crewTitle: "Dreizehn Einheiten an Bord. Wähle eine.",
    pick: "Figur wählen", prev: "Vorherige Figur", next: "Nächste Figur",
    cardTitle: "Jede Einheit hat ihre Bordkarte", cardJson: "Das liefert die API",
    unit: (n, total) => `Einheit ${n} von ${total}`,
    copyLink: "Link zu dieser Karte kopieren", copyCode: "Code kopieren", copyUrl: "Endpoint kopieren",
    copied: "Kopiert", copyFailed: "Kopieren fehlgeschlagen",
    apiTitle: "Teste die API gleich hier",
    apiText: "Alle drei Routen liefern dasselbe Format: Nur die Sprache der Beschreibung ändert sich. Du kannst wechseln, ohne deinen Code anzupassen.",
    send: "Anfrage senden", codeTitle: "Dein Code", codeLabel: "Programmiersprache", resTitle: "Antwort",
    sending: "Wird gesendet…", failed: "Die Anfrage ist fehlgeschlagen",
    legacy: "Die Route /characters.json ist die ursprüngliche, auf Englisch. Sie bleibt bestehen, damit bestehende Projekte weiter funktionieren.",
    loadError: "Der Katalog konnte nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.",
    fan: "Inoffizielles Fanprojekt. WALL·E und seine Figuren gehören ihren jeweiligen Eigentümern.",
    images: "Bilder der Figuren:", film: "Den Film auf Disney+ ansehen",
  },
};

export const languages = Object.keys(texts);

const KEY = "walle-api-lang";

export function initialLanguage() {
  try {
    const saved = localStorage.getItem(KEY);
    if (languages.includes(saved)) return saved;
  } catch { /* almacenamiento bloqueado: se usa el idioma del navegador */ }
  const browser = navigator.languages.map((l) => l.slice(0, 2)).find((l) => languages.includes(l));
  return browser ?? "en";
}

export function saveLanguage(lang) {
  try { localStorage.setItem(KEY, lang); } catch { /* sin almacenamiento no se recuerda */ }
}

export function translatePage(lang) {
  const t = texts[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t[el.dataset.i18n];
  for (const el of document.querySelectorAll("[data-i18n-label]")) el.setAttribute("aria-label", t[el.dataset.i18nLabel]);
}
