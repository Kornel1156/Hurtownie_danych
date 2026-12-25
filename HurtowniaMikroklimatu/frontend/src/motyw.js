import { createTheme } from "@mui/material/styles";

// tworzenie motywu aplikacji
export function utworzMotyw(tryb = "light") {

    // sprawdzenie aktywnego trybu kolorystycznego
    const ciemny = tryb === "dark";

    return createTheme({

        // konfiguracja kolorystyki
        palette: {

            mode: tryb,

            primary: {
                main: ciemny ? "#81BC91" : "#555875"
            },

            secondary: {
                main: ciemny ? "#A5A9C6" : "#183E34"
            },

            // kolory tla aplikacji i komponentow
            background: {
                default: ciemny ? "#191C2B" : "#F5F6F8",
                paper: ciemny ? "#222636" : "#FFFFFF"
            },

            // kolory tekstu
            text: {
                primary: ciemny ? "#F1F2F6" : "#191C2B",
                secondary: ciemny ? "#A5A9B8" : "#6B7280"
            },

            // kolor obramowan
            divider: ciemny ? "#363B4D" : "#DDE0E5",

            // kolorystyka menu bocznego
            panelBoczny: {
                tlo: ciemny ? "#183E34" : "#191C2B",
                tekst: "#E5E7EB",
                ikony: "#D1D5DB",
                aktywny: "#FFFFFF18",
                najechanie: "#FFFFFF0D",
                akcent: "#81BC91",
                separator: "#FFFFFF14"
            }
        },

        // konfiguracja typografii
        typography: {

            fontFamily: '"Plus Jakarta Sans", Arial, sans-serif',

            fontSize: 13,

            h4: {
                fontWeight: 700
            },

            h5: {
                fontWeight: 600
            },

            h6: {
                fontWeight: 600
            },

            body1: {
                fontWeight: 400
            },

            body2: {
                fontWeight: 400
            },

            button: {
                fontWeight: 600,
                textTransform: "none"
            }
        },

        // niewielkie zaokraglenia komponentow
        shape: {
            borderRadius: 4
        },

        // globalna konfiguracja komponentow material ui
        components: {

            MuiButton: {
                defaultProps: {
                    disableElevation: true
                },
                styleOverrides: {
                    root: {
                        textTransform: "none",
                        fontWeight: 600
                    }
                }
            },

            MuiPaper: {
                defaultProps: {
                    elevation: 0
                },
                styleOverrides: {
                    root: {
                        backgroundImage: "none"
                    }
                }
            },

            MuiCard: {
                defaultProps: {
                    variant: "outlined"
                }
            },

            MuiTextField: {
                defaultProps: {
                    size: "small",
                    variant: "outlined"
                }
            },

            MuiSelect: {
                defaultProps: {
                    size: "small"
                }
            },

            MuiTable: {
                defaultProps: {
                    size: "small"
                }
            },

            MuiTableCell: {
                styleOverrides: {

                    root: {
                        padding: "12px 16px"
                    },

                    head: {
                        fontWeight: 600,
                        backgroundColor: ciemny
                            ? "#2D3142"
                            : "#F5F6F8"
                    }
                }
            },

            MuiAppBar: {
                defaultProps: {
                    elevation: 0
                }
            }
        }
    });
}

// domyslny motyw aplikacji
export default utworzMotyw("light");