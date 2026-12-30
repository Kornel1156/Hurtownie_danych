import {useEffect, useState} from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    IconButton,
    LinearProgress,
    Pagination,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import FormularzCzujnika from "../components/FormularzCzujnika";
import {pobierzCzujniki} from "../api/czujniki";

const rozmiar = 10;
const komunikaty = {
    dodaj: "Dodano czujnik",
    edytuj: "Zapisano zmiany",
    usun: "Usunięto czujnik"
};

// zachowaj dzien kalibracji niezaleznie od strefy czasowej
function dataKalibracji(wartosc) {
    if (!wartosc) return "—";
    const data = new Date(wartosc);
    return Number.isNaN(data.getTime()) ? "—" : data.toLocaleDateString("pl-PL", {
        timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric"
    });
}

export default function Czujniki() {
    const [czujniki, ustawCzujniki] = useState([]);
    const [stan, ustawStan] = useState("ladowanie");
    const [proba, ustawProbe] = useState(0);
    const [szukaj, ustawSzukaj] = useState("");
    const [strona, ustawStrone] = useState(1);
    const [okno, ustawOkno] = useState(null);
    const [komunikat, ustawKomunikat] = useState("");

    // pobierz liste po otwarciu widoku lub odswiezeniu
    useEffect(() => {
        let aktywny = true;
        pobierzCzujniki().then(lista => {
            if (!aktywny) return;
            if (!Array.isArray(lista)) throw new Error("Niepoprawna odpowiedź API");
            ustawCzujniki(lista);
            ustawStan("gotowe");
        }).catch(() => {
            if (aktywny) ustawStan("blad");
        });
        return () => {
            aktywny = false;
        };
    }, [proba]);

    function odswiez() {
        ustawStan("ladowanie");
        ustawKomunikat("");
        ustawProbe(n => n + 1);
        ustawStrone(1);
    }

    // wyszukiwanie na pobranej liscie bez kolejnych zapytan do bazy
    const tekst = szukaj.trim().toLocaleLowerCase("pl");
    const wyniki = czujniki.filter(c =>
        [c.kod_seryjny, c.model, c.producent, c.typ_czujnika]
            .some(w => String(w).toLocaleLowerCase("pl").includes(tekst))
    );

    // po usunieciu ostatniego wiersza wroc na poprzednia strone
    const liczbaStron = Math.max(1, Math.ceil(wyniki.length / rozmiar));
    const numer = Math.min(strona, liczbaStron);
    const start = (numer - 1) * rozmiar;
    const widoczne = wyniki.slice(start, start + rozmiar);

    // wykorzystaj rekord zwrocony przez serwer
    function poSukcesie(rekord) {
        const {tryb} = okno;
        if (tryb === "dodaj") {
            ustawCzujniki(lista => [rekord, ...lista]);
            ustawSzukaj("");
            ustawStrone(1);
        } else if (tryb === "edytuj") {
            ustawCzujniki(lista => lista.map(c =>
                c.id_czujnika === rekord.id_czujnika ? rekord : c
            ));
        } else {
            ustawCzujniki(lista => lista.filter(c => c.id_czujnika !== rekord.id_czujnika));
            if (widoczne.length === 1 && numer > 1) ustawStrone(numer - 1);
        }
        ustawKomunikat(komunikaty[tryb] + " · " + rekord.kod_seryjny);
        ustawOkno(null);
    }

    if (stan === "ladowanie") return <LinearProgress/>;
    if (stan === "blad") {
        return (
            <Alert severity="error" action={<Button onClick={odswiez}>Ponów</Button>}>
                Nie udało się pobrać czujników.
            </Alert>
        );
    }

    return (
        <Box sx={{display: "grid", gap: 2, gridTemplateColumns: "minmax(0, 1fr)"}}>
            <Box sx={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5}}>
                <TextField label="Szukaj czujnika" type="search" size="small"
                           placeholder="Kod, model, producent lub typ" value={szukaj}
                           sx={{width: {xs: "100%", sm: 340}, mr: "auto"}}
                           onChange={event => {
                               ustawSzukaj(event.target.value);
                               ustawStrone(1);
                           }}/>
                <Button onClick={odswiez}>Odśwież</Button>
                <Button variant="contained" startIcon={<AddIcon/>}
                        onClick={() => ustawOkno({tryb: "dodaj"})}>
                    Dodaj czujnik
                </Button>
            </Box>

            {komunikat && (
                <Alert severity="success" onClose={() => ustawKomunikat("")}>{komunikat}</Alert>
            )}

            <Card variant="outlined">
                <TableContainer>
                    <Table size="small" aria-label="Czujniki" sx={{minWidth: 820}}>
                        <TableHead>
                            <TableRow>
                                {["Kod seryjny", "Model", "Producent", "Typ", "Data kalibracji"].map(nazwa =>
                                    <TableCell key={nazwa}>{nazwa}</TableCell>
                                )}
                                <TableCell align="right">Akcje</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {widoczne.map(c => (
                                <TableRow key={c.id_czujnika} hover sx={{overflowWrap: "anywhere"}}>
                                    <TableCell sx={{fontWeight: 600}}>{c.kod_seryjny}</TableCell>
                                    <TableCell>{c.model}</TableCell>
                                    <TableCell>{c.producent}</TableCell>
                                    <TableCell>{c.typ_czujnika}</TableCell>
                                    <TableCell>{dataKalibracji(c.data_kalibracji)}</TableCell>
                                    <TableCell align="right" sx={{whiteSpace: "nowrap"}}>
                                        <Tooltip title="Edytuj">
                                            <IconButton size="small" aria-label={"Edytuj " + c.kod_seryjny}
                                                        onClick={() => ustawOkno({tryb: "edytuj", czujnik: c})}>
                                                <EditIcon fontSize="small"/>
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Usuń">
                                            <IconButton size="small" aria-label={"Usuń " + c.kod_seryjny}
                                                        onClick={() => ustawOkno({tryb: "usun", czujnik: c})}>
                                                <DeleteIcon fontSize="small"/>
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {widoczne.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{py: 4}}>
                                        {tekst ? "Brak pasujących czujników." : "Brak zarejestrowanych czujników."}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>

            <Box sx={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1}}>
                <Typography variant="body2" color="text.secondary" sx={{mr: "auto"}}>
                    Wyniki · {wyniki.length} z {czujniki.length}
                </Typography>
                {liczbaStron > 1 && (
                    <Pagination size="small" page={numer} count={liczbaStron}
                                onChange={(_, n) => ustawStrone(n)}/>
                )}
            </Box>

            {/* przy kazdym otwarciu formularz otrzymuje aktualne dane */}
            {okno && (
                <FormularzCzujnika {...okno} zamknij={() => ustawOkno(null)} poSukcesie={poSukcesie}/>
            )}
        </Box>
    );
}
F