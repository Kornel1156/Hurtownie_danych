import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    IconButton,
    Tooltip
} from "@mui/material";

import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import SensorsIcon from "@mui/icons-material/Sensors";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import GrassIcon from "@mui/icons-material/Grass";
import AnalyticsOutlinedIcon from "@mui/icons-material/AnalyticsOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import BarChartIcon from "@mui/icons-material/BarChart";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";

import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useMotyw } from "../contexts/KontekstMotywu.jsx";

// tytuly stron wyswietlane na gornym pasku
const TYTULY_STRON = {
    "/": "Pulpit analityczny",
    "/pomiary": "Pomiary środowiskowe",
    "/czujniki": "Zarządzanie czujnikami",
    "/obiekty": "Obiekty pomiarowe",
    "/strefy": "Strefy uprawy",
    "/rosliny": "Katalog roślin",
    "/analizy": "Analizy OLAP",
    "/raporty": "Raporty",
    "/metabase": "Metabase"
};


// szerokosc panelu bocznego
const SZEROKOSC_MENU = 250;


// konfiguracja grup i elementow nawigacji
const grupyMenu = [
    {
        nazwa: "Przegląd",
        elementy: [
            {
                nazwa: "Pulpit",
                sciezka: "/",
                ikona: DashboardOutlinedIcon
            },
            {
                nazwa: "Pomiary",
                sciezka: "/pomiary",
                ikona: ShowChartIcon
            },
            {
                nazwa: "Czujniki",
                sciezka: "/czujniki",
                ikona: SensorsIcon
            },
            {
                nazwa: "Obiekty",
                sciezka: "/obiekty",
                ikona: BusinessOutlinedIcon
            },
            {
                nazwa: "Strefy uprawy",
                sciezka: "/strefy",
                ikona: LocationOnOutlinedIcon
            },
            {
                nazwa: "Rośliny",
                sciezka: "/rosliny",
                ikona: GrassIcon
            }
        ]
    },
    {
        nazwa: "Analityka",
        elementy: [
            {
                nazwa: "Analizy OLAP",
                sciezka: "/analizy",
                ikona: AnalyticsOutlinedIcon
            },
            {
                nazwa: "Raporty",
                sciezka: "/raporty",
                ikona: AssessmentOutlinedIcon
            },
            {
                nazwa: "Metabase",
                sciezka: "/metabase",
                ikona: BarChartIcon
            }
        ]
    }
];


// glowny uklad aplikacji
export default function UkladGlowny() {

    // pobranie aktywnego motywu i funkcji jego przelaczania
    const { tryb, przelaczMotyw } = useMotyw();

    // pobranie aktualnej sciezki adresu
    const lokalizacja = useLocation();

    // wyszukanie aktualnie otwartej strony
    const aktywnaStrona = grupyMenu
        .flatMap(grupa => grupa.elementy)
        .find(element => element.sciezka === lokalizacja.pathname);

    return (

        // glowny kontener aplikacji
        <Box
            sx={{
                display: "flex",
                minHeight: "100vh",
                bgcolor: "background.default"
            }}
        >

            {/* panel boczny */}
            <Drawer
                variant="permanent"
                sx={{
                    width: SZEROKOSC_MENU,
                    flexShrink: 0,

                    "& .MuiDrawer-paper": {
                        width: SZEROKOSC_MENU,
                        boxSizing: "border-box",
                        bgcolor: "panelBoczny.tlo",
                        color: "panelBoczny.tekst",
                        borderRight: "none",
                        backgroundImage: "none",
                        display: "flex",
                        flexDirection: "column"
                    }
                }}
            >

                {/* logo aplikacji */}
                <Box
                    sx={{
                        height: 64,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        px: 2,
                        flexShrink: 0
                    }}
                >

                    <Typography
                        sx={{
                            fontSize: 17,
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            letterSpacing: "-0.6px",
                            color: "#FFFFFF"
                        }}
                    >
                        Hurtownia
                        <Box
                            component="span"
                            sx={{
                                color: "panelBoczny.akcent"
                            }}
                        >
                            Mikroklimatu
                        </Box>
                    </Typography>

                </Box>

                {/* separator pod logo */}
                <Divider
                    sx={{
                        borderColor: "panelBoczny.separator"
                    }}
                />

                {/* obszar nawigacji */}
                <Box
                    component="nav"
                    sx={{
                        flexGrow: 1,
                        overflowY: "auto",
                        py: 2
                    }}
                >

                    {/* generowanie grup menu */}
                    {grupyMenu.map(grupa => (

                        <Box
                            key={grupa.nazwa}
                            sx={{ mb: 3 }}
                        >

                            {/* nazwa grupy menu */}
                            <Typography
                                sx={{
                                    px: 2.5,
                                    mb: 1,
                                    fontSize: 10,
                                    fontWeight: 600,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.8px",
                                    color: "panelBoczny.tekst",
                                    opacity: 0.55
                                }}
                            >
                                {grupa.nazwa}
                            </Typography>

                            <List disablePadding>

                                {/* generowanie elementow menu */}
                                {grupa.elementy.map(element => {

                                    // pobranie komponentu ikony
                                    const Ikona = element.ikona;

                                    return (

                                        <ListItemButton
                                            key={element.sciezka}
                                            component={NavLink}
                                            to={element.sciezka}
                                            end={element.sciezka === "/"}
                                            sx={{
                                                mx: 1.5,
                                                mb: 0.5,
                                                px: 1.5,
                                                minHeight: 44,
                                                borderRadius: 1,
                                                color: "panelBoczny.tekst",
                                                borderLeft: "3px solid transparent",

                                                // wyglad po najechaniu kursorem
                                                "&:hover": {
                                                    bgcolor: "panelBoczny.najechanie"
                                                },

                                                // wyglad aktywnej pozycji
                                                "&.active": {
                                                    bgcolor: "panelBoczny.aktywny",
                                                    borderLeftColor: "panelBoczny.akcent",
                                                    color: "#FFFFFF"
                                                },

                                                // kolor ikony aktywnej pozycji
                                                "&.active .MuiListItemIcon-root": {
                                                    color: "panelBoczny.akcent"
                                                }
                                            }}
                                        >

                                            {/* ikona elementu menu */}
                                            <ListItemIcon
                                                sx={{
                                                    minWidth: 34,
                                                    color: "panelBoczny.ikony"
                                                }}
                                            >
                                                <Ikona sx={{ fontSize: 20 }} />
                                            </ListItemIcon>

                                            {/* nazwa elementu menu */}
                                            <ListItemText
                                                primary={element.nazwa}
                                                slotProps={{
                                                    primary: {
                                                        fontSize: 13,
                                                        fontWeight: 500
                                                    }
                                                }}
                                            />

                                        </ListItemButton>

                                    );
                                })}

                            </List>

                        </Box>

                    ))}

                </Box>

                {/* separator nad stopka */}
                <Divider
                    sx={{
                        borderColor: "panelBoczny.separator"
                    }}
                />

                {/* stopka panelu bocznego */}
                <Box
                    sx={{
                        px: 2.5,
                        py: 2
                    }}
                >

                    <Typography
                        sx={{
                            fontSize: 12,
                            fontWeight: 600
                        }}
                    >
                        Hurtownia danych
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 11,
                            mt: 0.5,
                            opacity: 0.55
                        }}
                    >
                        PostgreSQL
                    </Typography>

                </Box>

            </Drawer>

            {/* prawa czesc aplikacji */}
            <Box
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    bgcolor: "background.default"
                }}
            >

                {/* gorny pasek aplikacji */}
                <AppBar
                    position="sticky"
                    color="inherit"
                    sx={{
                        bgcolor: "background.paper",
                        borderBottom: "1px solid",
                        borderColor: "divider",
                        backgroundImage: "none"
                    }}
                >

                    <Toolbar
                        sx={{
                            minHeight: "64px !important",
                            display: "flex",
                            justifyContent: "space-between"
                        }}
                    >

                        {/* nazwa aktualnie otwartej strony */}
                        <Typography
                            variant="h6"
                            sx={{
                                fontSize: 17,
                                fontWeight: 600,
                                color: "text.primary"
                            }}
                        >
                            {aktywnaStrona?.nazwa || "Hurtownia Mikroklimatu"}
                        </Typography>

                        {/* przycisk zmiany motywu */}
                        <Tooltip
                            title={
                                tryb === "dark"
                                    ? "Włącz jasny motyw"
                                    : "Włącz ciemny motyw"
                            }
                        >

                            <IconButton
                                onClick={przelaczMotyw}
                                aria-label="Zmień motyw"
                                sx={{
                                    color: "text.secondary",
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 1
                                }}
                            >

                                {tryb === "dark"
                                    ? <LightModeOutlinedIcon fontSize="small" />
                                    : <DarkModeOutlinedIcon fontSize="small" />
                                }

                            </IconButton>

                        </Tooltip>

                    </Toolbar>

                </AppBar>

                {/* glowna zawartosc aktualnej strony */}
                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        minWidth: 0,
                        p: 3
                    }}
                >

                    <Outlet />

                </Box>

            </Box>

        </Box>

    );
}