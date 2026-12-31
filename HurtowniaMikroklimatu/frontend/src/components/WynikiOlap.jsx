import {useState} from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Pagination,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    useTheme
} from "@mui/material";
import {CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";
import {etykiety, miaryOptimum, miaryPivot, miesiace, poziomy, typy} from "../components/analizyOlap";

const agregacje = {0: "Miesiąc", 1: "Kwartał", 3: "Rok", 7: "Cały okres"};
const liczba = new Intl.NumberFormat("pl-PL", {maximumFractionDigits: 2});
const hierarchia = Object.keys(poziomy);
const rozmiar = 25;

// przedstawienie liczb i nazw zgodnie z rodzajem kolumny
function formatuj(pole, wartosc, opcje) {
    if (wartosc == null) return "—";
    if (pole === "poziom_agregacji") return agregacje[wartosc];
    if (pole === "typ_obiektu") return typy[wartosc] ?? wartosc;
    if (pole === "miesiac") return miesiace[Number(wartosc) - 1];
    if (pole === "godzina") return String(wartosc).padStart(2, "0") + ":00";
    if (pole.startsWith("id_")) return opcje[pole]?.[wartosc] ?? wartosc;
    if (["rok", "kwartal", "dzien", "gatunek", "odmiana", "wojewodztwo", "pora_dnia"].includes(pole)) {
        return wartosc;
    }
    return liczba.format(Number(wartosc));
}

// wykres korzysta z tych samych srednich co tabela
function WykresPivot({dane}) {
    const motyw = useTheme();
    const kolory = motyw.palette.mode === "dark"
        ? ["#ABBCFF", "#E4B66F", "#81BC91"] : ["#555875", "#A2681A", "#287554"];
    const serie = ["szklarnia", "grunt_rolny", "obszar_lesny"];
    const punkty = dane.map(w => {
        const punkt = {okres: String(w.miesiac).padStart(2, "0") + "/" + w.rok};
        for (const nazwa of serie) punkt[nazwa] = w[nazwa] == null ? null : Number(w[nazwa]);
        return punkt;
    });

    return (
        <Box sx={{height: 300, minWidth: 0, px: 1, py: 2}}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={punkty} margin={{right: 24}}>
                    <CartesianGrid vertical={false} stroke={motyw.palette.divider}/>
                    <XAxis dataKey="okres" minTickGap={24} stroke={motyw.palette.text.secondary}/>
                    <YAxis width={72} stroke={motyw.palette.text.secondary}/>
                    <Tooltip contentStyle={{backgroundColor: motyw.palette.background.paper}}
                             formatter={v => liczba.format(v)}/>
                    <Legend/>
                    {serie.map((pole, i) => (
                        <Line key={pole} name={etykiety[pole]} dataKey={pole}
                              stroke={kolory[i]} strokeWidth={2} dot={{r: 2}} isAnimationActive={false}/>
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default function WynikiOlap({rodzaj, dane, parametry, opcje, rozwin, blokada}) {
    const [strona, ustawStrone] = useState(1);
    if (!dane.length || (rodzaj === "rollup" && !Number(dane[0].liczba_pomiarow))) {
        return <Alert severity="info">Brak pomiarów dla tego zestawu parametrów.</Alert>;
    }

    // flask moze zwrocic pola alfabetycznie wiec kolejnosc ustalamy jawnie
    const kolumny = Object.keys(etykiety).filter(k => Object.hasOwn(dane[0], k));
    const poczatek = (strona - 1) * rozmiar;
    const nastepny = rodzaj === "drilldown" && hierarchia[hierarchia.indexOf(parametry.poziom) + 1];
    const miara = rodzaj === "pivot" ? miaryPivot[parametry.miara] : miaryOptimum[parametry.miara];

    return (
        <Card variant="outlined" sx={{minWidth: 0}}>
            <Box sx={{p: 2}}>
                <Typography component="h2" fontWeight={600}>
                    {miara || "Wyniki analizy"} · {liczba.format(dane.length)} wierszy
                </Typography>
                {rodzaj === "optimum" && (
                    <Typography variant="body2" color="text.secondary">
                        Tolerancja ±{liczba.format(parametry.tolerancja)}
                        {parametry.miara === "wilgotnosc" ? " pkt proc." : ""} · Odchylenie = pomiar − optimum
                    </Typography>
                )}
            </Box>

            {rodzaj === "pivot" && <WykresPivot dane={dane}/>}

            <TableContainer>
                <Table size="small" aria-label="Wyniki analizy">
                    <TableHead>
                        <TableRow>
                            {kolumny.map(k => (
                                <TableCell key={k} sx={{whiteSpace: "nowrap"}}>{etykiety[k]}</TableCell>
                            ))}
                            {nastepny && <TableCell>Szczegóły</TableCell>}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {dane.slice(poczatek, poczatek + rozmiar).map((w, i) => (
                            <TableRow key={poczatek + i} hover
                                      sx={Number(w.poziom_agregacji) > 0
                                          ? {bgcolor: "action.selected", "& td": {fontWeight: 700}} : {}}>
                                {kolumny.map(k => (
                                    <TableCell key={k} sx={{whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums"}}>
                                        {formatuj(k, w[k], opcje)}
                                    </TableCell>
                                ))}
                                {nastepny && (
                                    <TableCell>
                                        <Button size="small" disabled={blokada}
                                                onClick={() => rozwin(w, nastepny)}>Rozwiń</Button>
                                    </TableCell>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            {dane.length > rozmiar && (
                <Pagination sx={{m: 2}} size="small" count={Math.ceil(dane.length / rozmiar)}
                            page={strona} onChange={(_, n) => ustawStrone(n)}/>
            )}
        </Card>
    );
}
