import { createContext, useContext, useState, useMemo, useEffect } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { utworzMotyw } from "../motyw.js";

// utworzenie wspolnego kontekstu motywu
const KontekstMotywu = createContext(null);

// komponent zarzadzajacy motywem aplikacji
export function DostawcaMotywu({ children }) {

    // przechowywanie aktualnego trybu
    const [tryb, ustawTryb] = useState(() => {

        // pobranie zapisanego motywu
        const zapisanyTryb = localStorage.getItem("motyw");

        // sprawdzenie poprawnosci zapisanego motywu
        if (zapisanyTryb === "light" || zapisanyTryb === "dark") {
            return zapisanyTryb;
        }

        // pobranie preferowanego motywu systemowego
        return window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    });

    // zapisanie motywu po kazdej zmianie
    useEffect(() => {
        localStorage.setItem("motyw", tryb);
    }, [tryb]);

    // przelaczenie aktualnego motywu
    function przelaczMotyw() {
        ustawTryb(poprzedni => poprzedni === "light" ? "dark" : "light");
    }

    // utworzenie motywu tylko po zmianie trybu
    const motyw = useMemo(() => utworzMotyw(tryb), [tryb]);

    return (

        // udostepnienie danych wszystkim komponentom potomnym
        <KontekstMotywu.Provider value={{ tryb, przelaczMotyw }}>

            {/* zastosowanie motywu material ui */}
            <ThemeProvider theme={motyw}>

                {/* ujednolicenie podstawowych stylow */}
                <CssBaseline />

                {/* wyswietlenie komponentow potomnych */}
                {children}

            </ThemeProvider>

        </KontekstMotywu.Provider>
    );
}

// funkcja umozliwiajaca korzystanie z kontekstu
export function useMotyw() {
    return useContext(KontekstMotywu);
}