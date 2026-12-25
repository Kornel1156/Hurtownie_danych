import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import App from "./App.jsx";
import motyw from "./motyw.js";

// uruchomienie aplikacji react
createRoot(document.getElementById("root")).render(
    <StrictMode>

        {/* zastosowanie globalnego motywu */}
        <ThemeProvider theme={motyw}>

            {/* ujednolicenie domyslnych stylow przegladarki */}
            <CssBaseline />

            {/* wyswietlenie glownego komponentu aplikacji */}
            <App />

        </ThemeProvider>
    </StrictMode>
);