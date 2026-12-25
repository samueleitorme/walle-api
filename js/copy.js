// El botón confirma la copia y después recupera su texto.
export function copyFrom(button, getText) {
  const original = button.textContent;
  let timer;
  button.addEventListener("click", async () => {
    let message = document.body.dataset.copied;
    try {
      await navigator.clipboard.writeText(getText());
    } catch {
      message = document.body.dataset.copyFailed;
    }
    button.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = original; }, 1800);
  });
}
