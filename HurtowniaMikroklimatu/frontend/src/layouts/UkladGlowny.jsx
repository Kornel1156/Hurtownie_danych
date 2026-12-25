import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
    AppBar, Box, Drawer, IconButton, List, ListItemButton,
    ListItemIcon, ListItemText, Toolbar, Tooltip, Typography, useTheme
} from "@mui/material";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import ShowChart from "@mui/icons-material/ShowChart";
import SensorsOutlined from "@mui/icons-material/SensorsOutlined";
import BusinessOutlined from "@mui/icons-material/BusinessOutlined";
import LocationOnOutlined from "@mui/icons-material/LocationOnOutlined";
import GrassOutlined from "@mui/icons-material/GrassOutlined";
import AssessmentOutlined from "@mui/icons-material/AssessmentOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import BarChart from "@mui/icons-material/BarChart";
import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import Menu from "@mui/icons-material/Menu";
import { useMotyw } from "../contexts/KontekstMotywu";

const szerokoscMenu = 250;

// nazwa trafia do menu a tytul na gorny pasek
const strony = [
    { sciezka: "/", nazwa: "Pulpit", tytul: "Pulpit analityczny", ikona: DashboardOutlined },
    { sciezka: "/pomiary", nazwa: "Pomiary", tytul: "Pomiary środowiskowe", ikona: ShowChart },
    { sciezka: "/czujniki", nazwa: "Czujniki", ikona: SensorsOutlined },
    { sciezka: "/obiekty", nazwa: "Obiekty", tytul: "Obiekty pomiarowe", ikona: BusinessOutlined },
    { sciezka: "/strefy", nazwa: "Strefy uprawy", ikona: LocationOnOutlined },
    { sciezka: "/rosliny", nazwa: "Rośliny", ikona: GrassOutlined }
];

const analityka = [
    { sciezka: "/analizy", nazwa: "Analizy OLAP", ikona: AssessmentOutlined },
    { sciezka: "/raporty", nazwa: "Raporty", ikona: DescriptionOutlined },
    { sciezka: "/metabase", nazwa: "Metabase", ikona: BarChart }
];

export default function UkladGlowny() {
    const { przelaczMotyw } = useMotyw();
    const ciemny = useTheme().palette.mode === "dark";
    const [otwarte, ustawOtwarte] = useState(false);

    // wybor naglowka na podstawie adresu strony
    const { pathname } = useLocation();
    const adres = pathname.replace(/\/+$/, "") || "/";
    const strona = [...strony, ...analityka].find(element => element.sciezka === adres);
    const tytul = strona?.tytul ?? strona?.nazwa ?? "Hurtownia Mikroklimatu";

    // wspolny wyglad odnosnikow w obu grupach
    function pozycja({ sciezka, nazwa, ikona: Ikona }) {
        return (
            <ListItemButton
                key={sciezka}
                component={NavLink}
                to={sciezka}
                end
                onClick={() => ustawOtwarte(false)}
                sx={{
                    mb: 0.5, py: 1, borderRadius: "4px",
                    borderLeft: "3px solid transparent",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.06)" },
                    "&.active": {
                        bgcolor: "rgba(255,255,255,0.10)",
                        borderLeftColor: "#81BC91",
                        "& .MuiListItemIcon-root": { color: "#81BC91" }
                    }
                }}
            >
                <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}>
                    <Ikona fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={nazwa} />
            </ListItemButton>
        );
    }

    // pierwsza grupa zaczyna sie od razu od pulpitu
    const menu = (
        <Box component="nav" aria-label="Menu główne" sx={{ px: 1, py: 2 }}>
            <Typography sx={{ px: 1, mb: 3, fontWeight: 700, fontSize: 17 }}>
                Hurtownia<Box component="span" sx={{ color: "#92CCA4" }}>Mikroklimatu</Box>
            </Typography>
            <List disablePadding component="div">{strony.map(pozycja)}</List>
            <Typography sx={{
                mt: 3, mb: 1, px: 2, fontSize: 11, fontWeight: 600,
                textTransform: "uppercase", color: "rgba(255,255,255,0.65)"
            }}>
                Analityka
            </Typography>
            <List disablePadding component="div">{analityka.map(pozycja)}</List>
        </Box>
    );

    const panel = {
        width: szerokoscMenu, color: "#F5F6F8", border: 0,
        bgcolor: ciemny ? "#183E34" : "#191C2B", backgroundImage: "none"
    };

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            {/* stale menu na komputerze */}
            <Drawer variant="permanent" sx={{
                display: { xs: "none", md: "block" }, flexShrink: 0,
                width: szerokoscMenu, "& .MuiDrawer-paper": panel
            }}>
                {menu}
            </Drawer>

            {/* wysuwane menu na mniejszych ekranach */}
            <Drawer open={otwarte} onClose={() => ustawOtwarte(false)}
                sx={{ display: { md: "none" }, "& .MuiDrawer-paper": panel }}>
                {menu}
            </Drawer>

            <Box sx={{ flex: 1, minWidth: 0 }}>
                {/* jeden naglowek nad zawartoscia strony */}
                <AppBar position="sticky" color="inherit" elevation={0}
                    sx={{ bgcolor: "background.paper", borderBottom: 1, borderColor: "divider" }}>
                    <Toolbar>
                        <IconButton aria-label="Otwórz menu" onClick={() => ustawOtwarte(true)}
                            sx={{ display: { md: "none" }, mr: 1 }} edge="start">
                            <Menu />
                        </IconButton>
                        <Typography component="h1" sx={{
                            flexGrow: 1, fontSize: { xs: 18, sm: 22 }, fontWeight: 600
                        }}>
                            {tytul}
                        </Typography>
                        <Tooltip title={ciemny ? "Włącz jasny motyw" : "Włącz ciemny motyw"}>
                            <IconButton onClick={przelaczMotyw}>
                                {ciemny ? <LightModeOutlined /> : <DarkModeOutlined />}
                            </IconButton>
                        </Tooltip>
                    </Toolbar>
                </AppBar>

                {/* router wstawia tu zawartosc aktywnej strony */}
                <Box component="main" sx={{ p: { xs: 2, md: 3 } }}>
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
}