import {useEffect, useState} from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from "@mui/material";
import {pobierzCzas} from "../api/czas";
import {pobierzRollup} from "../api/analizy";
import {miesiace, typy} from "../components/analizyOlap";

// te same kolumny trafiaja do tabeli i pliku csv
const kolumny = [
    ["liczba_pomiarow", "Pomiary", 0],
    ["srednia_temperatura", "Temperatura (°C)", 2],
    ["srednia_wilgotnosc", "Wilgotność (%)", 2],
    ["srednie_co2", "CO₂ (ppm)", 2]
];

function formatuj(wartosc, cyfry, csv = false) {
    if (wartosc == null) return csv ? "" : "—";
    return Number(wartosc).toLocaleString("pl-PL", {
        useGrouping: !csv, minimumFractionDigits: cyfry, maximumFractionDigits: cyfry
    });
}

// oddziel miesiace od podsumowan zeby nie liczyc pomiarow wielokrotnie
function przygotuj(dane, rok, typ) {
    const okres = dane.filter(w => String(w.rok) === rok);
    const suma = okres.find(w => Number(w.poziom_agregacji) === 3);
    const wiersze = okres.filter(w => Number(w.poziom_agregacji) === 0)
        .sort((a, b) => a.miesiac - b.miesiac);
    if (wiersze.length && !suma) throw new Error("Brak podsumowania");
    return {rok, typ, obiekt: typy[typ] ?? "Wszystkie typy obiektów", suma, wiersze};
}

// eksportuj tylko miesiace aby mozna bylo sumowac kolumne pomiarow
function pobierzCsv(raport) {
    const naglowek = ["Rok", "Typ obiektu", "Miesiąc", ...kolumny.map(k => k[1])];
    const dane = raport.wiersze.map(w => [
        raport.rok, raport.obiekt, miesiace[w.miesiac - 1],
        ...kolumny.map(([pole, , cyfry]) => formatuj(w[pole], cyfry, true))
    ]);
    const tekst = [naglowek, ...dane].map(w => w.join(";")).join("\r\n");
    const plik = new Blob(["\uFEFF", tekst], {type: "text/csv;charset=utf-8"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(plik);
    link.download = `mikroklimat-${raport.rok}-${raport.typ || "wszystkie"}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// widok wydruku pomija nawigacje i formularz
const druk = `
@media print {
    @page { size: A4 portrait; margin: 14mm; }
    .MuiDrawer-root, .MuiAppBar-root, .bez-druku { display: none !important; }
    body, #root, #root > div, main, main > div, .raport {
        display: block !important;
        background: white !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
    }
    .raport { border: none !important; }
    .raport * { color: black !important; background: white !important; }
    .raport table { min-width: 0 !important; }
    .raport th, .raport td { padding: 7px 4px !important; font-size: 10pt; }
    .raport tr { break-inside: avoid; }
}`;

function Podglad({raport}) {
    const {rok, obiekt, wiersze, suma} = raport;
    if (!wiersze.length) return <Alert severity="info">Brak pomiarów za rok {rok} · {obiekt}</Alert>;

    return (
        <Card className="raport" variant="outlined">
            <Box sx={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1, p: 2.5}}>
                <Box sx={{mr: "auto"}}>
                    <Typography component="h2" variant="h6">Mikroklimat · {rok}</Typography>
                    <Typography color="text.secondary" variant="body2">{obiekt}</Typography>
                </Box>
                <Box className="bez-druku" sx={{display: "flex", gap: 1, flexWrap: "wrap"}}>
                    <Button variant="outlined" onClick={() => pobierzCsv(raport)}>Pobierz CSV</Button>
                    <Button variant="outlined" onClick={() => window.print()}>Drukuj / PDF</Button>
                </Box>
            </Box>
            <TableContainer>
                <Table size="small" aria-label="Miesięczne wyniki mikroklimatu" sx={{minWidth: 650}}>
                    <TableHead>
                        <TableRow>
                            <TableCell>Okres</TableCell>
                            {kolumny.map(([pole, opis]) => <TableCell key={pole} align="right">{opis}</TableCell>)}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {[...wiersze, suma].map(w => (
                            <TableRow key={w.miesiac ?? "rok"} sx={w === suma
                                ? {bgcolor: "action.selected", "& > *": {fontWeight: 700}} : {}}>
                                <TableCell component="th" scope="row">
                                    {w === suma ? "Rok " + rok : miesiace[w.miesiac - 1]}
                                </TableCell>
                                {kolumny.map(([pole, , cyfry]) => (
                                    <TableCell key={pole} align="right">{formatuj(w[pole], cyfry)}</TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <Typography variant="body2" color="text.secondary" sx={{p: 2.5}}>
                Temperatura i wilgotność dotyczą powietrza. Średnie roczne obejmują wszystkie pomiary
                wybranego okresu. Plik CSV zawiera tylko wiersze miesięczne.
            </Typography>
        </Card>
    );
}

export default function Raporty() {
    const [lata, ustawLata] = useState(null);
    const [rok, ustawRok] = useState("");
    const [typ, ustawTyp] = useState("");
    const [raport, ustawRaport] = useState(null);
    const [trwa, ustawTrwa] = useState(false);
    const [blad, ustawBlad] = useState("");
    const [proba, ustawProbe] = useState(0);

    // wybierz najnowszy rok dostepny w hurtowni
    useEffect(() => {
        let aktywny = true;
        pobierzCzas().then(dane => {
            if (!aktywny) return;
            const lista = dane.lata.map(String).sort((a, b) => b - a);
            ustawLata(lista);
            ustawRok(lista[0] ?? "");
        }).catch(() => {
            if (aktywny) ustawBlad("Nie udało się pobrać lat.");
        });
        return () => {
            aktywny = false;
        };
    }, [proba]);

    // zachowaj poprzedni raport do chwili otrzymania nowego
    async function generuj(event) {
        event.preventDefault();
        if (trwa || !rok) return;
        ustawTrwa(true);
        ustawBlad("");
        try {
            const dane = await pobierzRollup(typ ? {rok, typ_obiektu: typ} : {rok});
            ustawRaport(przygotuj(dane, rok, typ));
        } catch {
            ustawBlad("Nie udało się utworzyć raportu. Spróbuj ponownie.");
        } finally {
            ustawTrwa(false);
        }
    }

    if (!lata) return blad ? (
        <Alert severity="error" action={<Button onClick={() => {
            ustawBlad("");
            ustawProbe(n => n + 1);
        }}>Ponów</Button>}>{blad}</Alert>
    ) : <LinearProgress/>;
    if (!lata.length) return <Alert severity="info">Brak lat w tabeli czasu.</Alert>;

    const zmiana = raport && (rok !== raport.rok || typ !== raport.typ);
    return (
        <Box sx={{display: "grid", gap: 2, gridTemplateColumns: "minmax(0, 1fr)"}}>
            <style>{druk}</style>
            <Card className="bez-druku" component="form" variant="outlined" onSubmit={generuj}
                  sx={{display: "grid", p: 2.5, gap: 2}}>
                <Typography component="h2" variant="subtitle1" fontWeight={600}>Raport roczny</Typography>
                <Box sx={{display: "grid", gap: 2, gridTemplateColumns: {xs: "1fr", sm: "1fr 2fr auto"}}}>
                    <TextField select label="Rok" name="rok" value={rok} disabled={trwa}
                               slotProps={{select: {native: true}}} onChange={e => ustawRok(e.target.value)}>
                        {lata.map(r => <option key={r} value={r}>{r}</option>)}
                    </TextField>
                    <TextField select label="Typ obiektu" name="typ_obiektu" value={typ} disabled={trwa}
                               slotProps={{select: {native: true}, inputLabel: {shrink: true}}}
                               onChange={e => ustawTyp(e.target.value)}>
                        <option value="">Wszystkie typy obiektów</option>
                        {Object.entries(typy).map(([id, opis]) => <option key={id} value={id}>{opis}</option>)}
                    </TextField>
                    <Button type="submit" variant="contained" disabled={trwa}>Generuj raport</Button>
                </Box>
                {trwa && <LinearProgress/>}
                {blad && <Alert severity="error">{blad}</Alert>}
                {zmiana && <Typography role="status" variant="body2" color="text.secondary">
                    Filtry się zmieniły. Eksport i wydruk dotyczą nadal widocznego raportu.
                </Typography>}
            </Card>
            {raport && <Podglad raport={raport}/>}
        </Box>
    );
}
