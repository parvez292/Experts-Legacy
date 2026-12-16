import { createRoot } from "react-dom/client";
import App from "./App"; import "./styles/global.css";
import { applyTheme, getTheme } from "./theme/theme";
import { initLang } from "./i18n/translate";
import { registerSW } from "./pwa";
applyTheme(getTheme()); initLang(); registerSW();
createRoot(document.getElementById("root")).render(<App />);
