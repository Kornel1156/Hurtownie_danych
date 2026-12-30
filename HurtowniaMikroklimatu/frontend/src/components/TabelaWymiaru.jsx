import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Alert, Box, Button, Card, LinearProgress, Pagination, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, TableSortLabel, TextField, Typography
} from "@mui/material";

// porownywanie polskich nazw oraz numerow stref
const porownanie = new Intl.Collator("pl", { numeric: true, sensitivity: "base" });
const rozmiar = 10;

// jedna tabela obsluguje rozne zestawy kolumn
export default function TabelaWymiaru({
    nazwa, pobierz, klucz, kolumny, podpowiedz, akcja, filtr, opis
}) {
    const [dane, ustawDane] = useState(null);
    const [blad, ustawBlad] = useState(false);
    const [proba, ustawProbe] = useState(0);
    const [tekst, ustawTekst] = useState("");
    const [strona, ustawStrone] = useState(1);
    const [sort, ustawSort] = useState({ pole: kolumny[0].pole, kierunek: "asc" });

    // pobranie danych po otwarciu widoku lub ponowieniu proby
    useEffect(() => {
        let aktywny = true;
        pobierz().then(lista => {
            if (!Array.isArray(lista)) throw new Error("Niepoprawny format odpowiedzi");
            if (aktywny) ustawDane(lista);
        }).catch(() => {
            if (aktywny) ustawBlad(true);
        });
        return () => { aktywny = false; };
    }, [pobierz, proba]);

    function sortuj(pole) {
        const malejaco = sort.pole === pole && sort.kierunek === "asc";
        ustawSort({ pole, kierunek: malejaco ? "desc" : "asc" });
        ustawStrone(1);
    }

    if (blad) {
        return (
            <Alert severity="error" action={
                <Button onClick={() => { ustawBlad(false); ustawProbe(n => n + 1); }}>Ponów</Button>
            }>
                Nie udało się pobrać danych.
            </Alert>
        );
    }
    if (!dane) return <LinearProgress />;

    // najpierw filtrujemy i sortujemy cala liste a potem wybieramy strone
    const fraza = tekst.trim().toLocaleLowerCase("pl");
    const kolumna = kolumny.find(k => k.pole === sort.pole);
    const wyniki = dane.filter(w =>
        (!filtr || filtr(w)) && kolumny.some(k =>
            String(w[k.pole] ?? "").toLocaleLowerCase("pl").includes(fraza)
        )
    );
    wyniki.sort((a, b) => {
        const x = a[sort.pole];
        const y = b[sort.pole];
        const roznica = kolumna.liczba ? Number(x) - Number(y) : porownanie.compare(x, y);
        return sort.kierunek === "asc" ? roznica : -roznica;
    });
    const liczbaStron = Math.max(1, Math.ceil(wyniki.length / rozmiar));
    const numer = Math.min(strona, liczbaStron);
    const start = (numer - 1) * rozmiar;

    return (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "minmax(0, 1fr)" }}>
            {opis}
            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }}>
                <TextField type="search" label="Szukaj" placeholder={podpowiedz}
                    size="small" value={tekst} sx={{ width: { xs: "100%", sm: 370 } }}
                    onChange={event => {
                        ustawTekst(event.target.value);
                        ustawStrone(1);
                    }} />
                <Typography color="text.secondary" variant="body2" role="status">
                    Wyniki · {wyniki.length} z {dane.length}
                </Typography>
            </Box>

            <Card variant="outlined">
                <TableContainer>
                    <Table size="small" aria-label={nazwa} sx={{ minWidth: 800 }}>
                        <TableHead>
                            <TableRow>
                                {kolumny.map(k => (
                                    <TableCell key={k.pole} align={k.liczba ? "right" : "left"}
                                        sortDirection={sort.pole === k.pole ? sort.kierunek : false}>
                                        <TableSortLabel active={sort.pole === k.pole}
                                            direction={sort.pole === k.pole ? sort.kierunek : "asc"}
                                            onClick={() => sortuj(k.pole)}>
                                            {k.tytul}
                                        </TableSortLabel>
                                    </TableCell>
                                ))}
                                <TableCell align="right">Przejdź do</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {wyniki.slice(start, start + rozmiar).map(w => (
                                <TableRow key={w[klucz]} hover>
                                    {kolumny.map(k => (
                                        <TableCell key={k.pole} align={k.liczba ? "right" : "left"}
                                            sx={k.liczba ? { whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" } : {}}>
                                            {k.liczba && w[k.pole] != null
                                                ? Number(w[k.pole]).toLocaleString("pl-PL", { maximumFractionDigits: 2 })
                                                : w[k.pole] ?? "—"}
                                        </TableCell>
                                    ))}
                                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                                        {akcja?.(w)}
                                        <Button component={Link} size="small"
                                            to={"/pomiary?" + new URLSearchParams({ [klucz]: w[klucz] })}>
                                            Pomiary
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!wyniki.length && (
                                <TableRow>
                                    <TableCell colSpan={kolumny.length + 1} align="center" sx={{ py: 4 }}>
                                        Brak pasujących rekordów.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
            {liczbaStron > 1 && (
                <Pagination count={liczbaStron} page={numer} size="small"
                    onChange={(_, n) => ustawStrone(n)} />
            )}
        </Box>
    );
}
