import { createTheme } from "@mui/material/styles";

// utworzenie globalnego motywu aplikacji
const motyw = createTheme({

    // konfiguracja kolorystyki
    palette: {

        // ustawienie jasnego motywu
        mode: "light",

        // glowny kolor aplikacji
        primary: {
            main: "#183E34"
        },

        // dodatkowy kolor aplikacji
        secondary: {
            main: "#4CAF50"
        },

        // kolory tla
        background: {
            default: "#F4F6F5",
            paper: "#FFFFFF"
        },

        // kolory tekstu
        text: {
            primary: "#1F2937",
            secondary: "#6B7280"
        }
    },

    // konfiguracja czcionki
    typography: {
        fontFamily: "plus_jakarta_sans"
    },

    // konfiguracja zaokraglenia elementow
    shape: {
        borderRadius: 8
    },

    // konfiguracja komponentow material ui
    components: {

        // domyslny wyglad przyciskow
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: "none",
                    fontWeight: 600
                }
            }
        }
    }
});

export default motyw;