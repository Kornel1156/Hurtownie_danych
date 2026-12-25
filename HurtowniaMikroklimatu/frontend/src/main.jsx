import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// import czcionki i jej grubosci
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";

// import dostawcy motywu
import { DostawcaMotywu } from "./contexts/KontekstMotywu.jsx";

// import glownego komponentu aplikacji
import App from "./App.jsx";

// uruchomienie aplikacji react
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <DostawcaMotywu>
            <App />
        </DostawcaMotywu>
    </StrictMode>
);