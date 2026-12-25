import { startConsole } from "./console.js";
import { startLab } from "./lab.js";
import { copyFrom } from "./copy.js";

startConsole();
startLab();
for (const button of document.querySelectorAll("[data-copy]")) copyFrom(button, () => button.dataset.copy);
