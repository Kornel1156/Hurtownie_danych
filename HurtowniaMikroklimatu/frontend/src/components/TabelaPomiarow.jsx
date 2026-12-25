import {
    Card,
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button
} from "@mui/material";

import { Link } from "react-router-dom";


// formatowanie wartosci liczbowych
function formatujLiczbe(wartosc) {
    if (wartosc == null) {
        return "—";
    }

    return Number(wartosc).toLocaleString("pl-PL", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


// formatowanie daty pomiaru
function formatujDate(data) {
    return new Date(data).toLocaleDateString("pl-PL", {
        timeZone: "UTC"
    });
}


// komponent tabeli pomiarow
export default function TabelaPomiarow({ dane = [] }) {

    return (
        <Card
            sx={{
                borderRadius: "4px"
            }}
        >

            {/* naglowek tabeli */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    p: 2.5
                }}
            >

                <Box>

                    <Typography
                        sx={{
                            fontSize: 16,
                            fontWeight: 600
                        }}
                    >
                        Podgląd pomiarów
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 13,
                            color: "text.secondary",
                            mt: 0.5
                        }}
                    >
                        Przykładowe pomiary środowiskowe
                    </Typography>

                </Box>

                {/* przejscie do strony pomiarow */}
                <Button
                    component={Link}
                    to="/pomiary"
                    variant="outlined"
                    size="small"
                    sx={{
                        textTransform: "none",
                        borderRadius: "4px"
                    }}
                >
                    Zobacz wszystkie
                </Button>

            </Box>

            {/* kontener umozliwiajacy przewijanie tabeli */}
            <TableContainer>

                <Table sx={{ minWidth: 850 }}>

                    {/* nazwy kolumn */}
                    <TableHead>

                        <TableRow>

                            <TableCell>Data</TableCell>

                            <TableCell>Godzina</TableCell>

                            <TableCell>Obiekt</TableCell>

                            <TableCell>Roślina</TableCell>

                            <TableCell align="right">
                                Temperatura (°C)
                            </TableCell>

                            <TableCell align="right">
                                Wilgotność (%)
                            </TableCell>

                            <TableCell align="right">
                                CO₂ (ppm)
                            </TableCell>

                            <TableCell align="right">
                                pH
                            </TableCell>

                        </TableRow>

                    </TableHead>

                    {/* zawartosc tabeli */}
                    <TableBody>

                        {/* generowanie wierszy na podstawie danych */}
                        {dane.map((pomiar) => (

                            <TableRow
                                key={pomiar.id_pomiaru}
                                hover
                            >

                                <TableCell>
                                    {formatujDate(pomiar.pelna_data)}
                                </TableCell>

                                <TableCell>
                                    {String(pomiar.godzina)
                                        .padStart(2, "0")}:00
                                </TableCell>

                                <TableCell>
                                    {pomiar.nazwa_kompleksu}
                                </TableCell>

                                <TableCell>
                                    {pomiar.gatunek}
                                </TableCell>

                                <TableCell align="right">
                                    {formatujLiczbe(
                                        pomiar.wartosc_temperatura_powietrza_c
                                    )}
                                </TableCell>

                                <TableCell align="right">
                                    {formatujLiczbe(
                                        pomiar.wartosc_wilgotnosc_powietrza
                                    )}
                                </TableCell>

                                <TableCell align="right">
                                    {formatujLiczbe(
                                        pomiar.wartosc_co2
                                    )}
                                </TableCell>

                                <TableCell align="right">
                                    {formatujLiczbe(
                                        pomiar.wartosc_ph
                                    )}
                                </TableCell>

                            </TableRow>

                        ))}

                        {/* komunikat w przypadku braku danych */}
                        {dane.length === 0 && (

                            <TableRow>

                                <TableCell
                                    colSpan={8}
                                    align="center"
                                    sx={{
                                        py: 4,
                                        color: "text.secondary"
                                    }}
                                >
                                    Brak dostępnych pomiarów
                                </TableCell>

                            </TableRow>

                        )}

                    </TableBody>

                </Table>

            </TableContainer>

        </Card>
    );
}