import {
    Box, Button, Card, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Typography
} from "@mui/material";
import { Link } from "react-router-dom";

// wspolne formatowanie wartosci z bazy
const liczba = new Intl.NumberFormat("pl-PL", {
    minimumFractionDigits: 2, maximumFractionDigits: 2
});

const data = new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC"
});

function formatuj(wartosc) {
    return wartosc == null ? "—" : liczba.format(Number(wartosc));
}

// kolejnosc wierszy ustala baza przed ograniczeniem wynikow
export default function TabelaPomiarow({ dane = [], podglad = true, rok = "" }) {
    return (
        <Card variant="outlined" sx={{ borderRadius: "4px" }}>
            {/* naglowek sekcji pojawia sie tylko na pulpicie */}
            {podglad && (
                <Box sx={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    flexWrap: "wrap", gap: 1, p: 2.5
                }}>
                    <Typography component="h2" sx={{ fontSize: 16, fontWeight: 600 }}>
                        Najnowsze pomiary
                    </Typography>
                    <Button component={Link} to={rok ? "/pomiary?rok=" + rok : "/pomiary"} variant="outlined" size="small"
                        sx={{ textTransform: "none", borderRadius: "4px" }}>
                        Zobacz wszystkie
                    </Button>
                </Box>
            )}

            <TableContainer>
                <Table size="small" aria-label={podglad ? "Najnowsze pomiary" : "Lista pomiarów"}
                    sx={{ minWidth: 920, "& td, & th": { py: 1.5 } }}>
                    <TableHead>
                        <TableRow>
                            <TableCell>Data</TableCell>
                            <TableCell>Godzina</TableCell>
                            <TableCell>Obiekt</TableCell>
                            <TableCell>Strefa</TableCell>
                            <TableCell>Roślina</TableCell>
                            <TableCell align="right">Temperatura (°C)</TableCell>
                            <TableCell align="right">Wilgotność (%)</TableCell>
                            <TableCell align="right">CO₂ (ppm)</TableCell>
                            <TableCell align="right">pH</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {/* kilka stref moze miec odczyt z tej samej godziny */}
                        {dane.map(p => (
                            <TableRow key={p.id_pomiaru} hover>
                                <TableCell>{data.format(new Date(p.pelna_data))}</TableCell>
                                <TableCell>{String(p.godzina).padStart(2, "0") + ":00"}</TableCell>
                                <TableCell>{p.nazwa_kompleksu}</TableCell>
                                <TableCell sx={{ whiteSpace: "nowrap" }}>{p.numer_nawy}</TableCell>
                                <TableCell>{p.gatunek}</TableCell>
                                <TableCell align="right">{formatuj(p.wartosc_temperatura_powietrza_c)}</TableCell>
                                <TableCell align="right">{formatuj(p.wartosc_wilgotnosc_powietrza)}</TableCell>
                                <TableCell align="right">{formatuj(p.wartosc_co2)}</TableCell>
                                <TableCell align="right">{formatuj(p.wartosc_ph)}</TableCell>
                            </TableRow>
                        ))}
                        {dane.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={9} align="center">Brak pomiarów</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Card>
    );
}
