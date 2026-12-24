import { texts } from "./i18n.js";

// El botón confirma la copia y después recupera su texto
export function copyFrom(button, getText) {
  let timer;
  button.addEventListener("click", async () => {
    const t = () => texts[document.documentElement.lang];
    let result = "copied";
    try {
      await navigator.clipboard.writeText(getText());
    } catch {
      result = "copyFailed";
    }
    button.textContent = t()[result];
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = t()[button.dataset.i18n]; }, 1800);
  });
}
