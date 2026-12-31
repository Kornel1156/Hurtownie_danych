import {useEffect, useState} from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Checkbox,
    FormControlLabel,
    LinearProgress,
    Tab,
    Tabs,
    TextField,
    Typography
} from "@mui/material";
import {pobierzCzas} from "../api/czas";
import {pobierzObiekty} from "../api/obiekty";
import {pobierzStrefy} from "../api/strefy";
import {pobierzRosliny} from "../api/rosliny";
import {pobierzCzujniki} from "../api/czujniki";
import {analizy, etykiety, miaryOptimum, miaryPivot, miesiace, poziomy, typy, wymiary} from "../components/analizyOlap";
import WynikiOlap from "../components/WynikiOlap";

// zamiana tablic na pary wartosci i etykiet
function lista(wartosci, opis = v => v) {
    return Object.fromEntries((wartosci ?? []).map(v => [v, opis(v)]));
}

async function pobierzOpcje() {
    const [czas, obiekty, strefy, rosliny, czujniki] = await Promise.all([
        pobierzCzas(), pobierzObiekty(), pobierzStrefy(), pobierzRosliny(), pobierzCzujniki()
    ]);
    const miesiac = lista(czas.miesiace, m => miesiace[m - 1]);
    return {
        strefy,
        rok: lista(czas.lata), kwartal: lista(czas.kwartaly), miesiac,
        miesiac_od: miesiac, miesiac_do: miesiac, dzien: lista(czas.dni),
        typ_obiektu: typy, poziom: poziomy,
        wojewodztwo: lista(obiekty.map(o => o.wojewodztwo).sort()),
        gatunek: lista(rosliny.map(r => r.gatunek).sort((a, b) => a.localeCompare(b, "pl"))),
        id_obiektu: Object.fromEntries(obiekty.map(o => [o.id_obiektu, o.nazwa_kompleksu])),
        id_strefy: Object.fromEntries(strefy.map(s => [s.id_strefy, s.nazwa_kompleksu + " · " + s.numer_nawy])),
        id_czujnika: Object.fromEntries(czujniki.map(c => [c.id_czujnika, c.kod_seryjny]))
    };
}

// sprawdz dostepnosc opcji na podstawie stref z bazy
function dostepna(strefy, pola, nazwa, id) {
    if (!id) return true;
    const pasujeTyp = s => !pola.typ_obiektu || s.typ_obiektu === pola.typ_obiektu;

    if (nazwa === "wojewodztwo" && pola.typ_obiektu) {
        return strefy.some(s => pasujeTyp(s) && s.wojewodztwo === id);
    }
    if (nazwa === "gatunek" && (pola.typ_obiektu || pola.wojewodztwo)) {
        return strefy.some(s => pasujeTyp(s) && s.gatunek === id
            && (!pola.wojewodztwo || s.wojewodztwo === pola.wojewodztwo));
    }
    if (nazwa === "id_obiektu" && pola.typ_obiektu) {
        return strefy.some(s => pasujeTyp(s) && String(s.id_obiektu) === id);
    }
    if (nazwa === "id_strefy" && (pola.typ_obiektu || pola.id_obiektu)) {
        return strefy.some(s => pasujeTyp(s) && String(s.id_strefy) === id
            && (!pola.id_obiektu || String(s.id_obiektu) === pola.id_obiektu));
    }
    return true;
}

// pomin puste pola przy porownaniu i wysylce
function parametry(pola) {
    return Object.fromEntries(Object.entries(pola).filter(([, v]) => v !== ""));
}

export default function Analizy() {
    const [rodzaj, ustawRodzaj] = useState("typy");
    const [opcje, ustawOpcje] = useState(null);
    const [blad, ustawBlad] = useState(false);
    const [proba, ustawProbe] = useState(0);

    useEffect(() => {
        let aktywny = true;
        pobierzOpcje()
            .then(dane => {
                if (aktywny) ustawOpcje(dane);
            })
            .catch(() => {
                if (aktywny) ustawBlad(true);
            });
        return () => {
            aktywny = false;
        };
    }, [proba]);

    if (blad) return (
        <Alert severity="error" action={
            <Button onClick={() => {
                ustawBlad(false);
                ustawProbe(n => n + 1);
            }}>Ponów</Button>
        }>Nie udało się pobrać parametrów analiz.</Alert>
    );
    if (!opcje) return <LinearProgress/>;

    return (
        <Box sx={{display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 2}}>
            <Card variant="outlined">
                <Tabs value={rodzaj} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile
                      aria-label="Rodzaj analizy" onChange={(_, id) => ustawRodzaj(id)}>
                    {Object.entries(analizy).map(([id, a]) => (
                        <Tab key={id} value={id} label={a.nazwa} sx={{textTransform: "none"}}/>
                    ))}
                </Tabs>
            </Card>
            {/* kazda zakladka pamieta swoje filtry i wynik */}
            {Object.keys(analizy).map(id => (
                <PanelAnalizy key={id} rodzaj={id} opcje={opcje} aktywny={id === rodzaj}/>
            ))}
        </Box>
    );
}

function PanelAnalizy({rodzaj, opcje, aktywny}) {
    const analiza = analizy[rodzaj];
    const [pola, ustawPola] = useState(analiza.start ?? {});
    const [wynik, ustawWynik] = useState(null);
    const [blad, ustawBlad] = useState("");
    const [trwa, ustawTrwa] = useState(false);
    const [historia, ustawHistorie] = useState([]);
    const [uwaga, ustawUwage] = useState("");
    if (!aktywny) return null;

    // porownaj formularz z parametrami widocznego wyniku
    const zmienione = wynik && JSON.stringify(parametry(pola)) !== JSON.stringify(wynik.parametry);
    const grupy = pola.wymiary ? pola.wymiary.split(",") : [];

    function zmien(nazwa, wartosc) {
        const nowe = {...pola, [nazwa]: wartosc};
        if (nazwa === "miara" && rodzaj === "optimum") nowe.tolerancja = "";
        // wyczysc tylko wybory ktore przestaly pasowac
        const usuniete = [];
        for (const pole of ["wojewodztwo", "gatunek", "id_obiektu", "id_strefy"]) {
            if (!dostepna(opcje.strefy, nowe, pole, nowe[pole])) {
                usuniete.push(opcje[pole][nowe[pole]]);
                nowe[pole] = "";
            }
        }
        ustawUwage(usuniete.length ? `Wyczyszczono niedostępne opcje — ${usuniete.join(", ")}` : "");
        ustawPola(nowe);
        ustawBlad("");
        ustawHistorie([]);
    }

    // wyslij tylko wypelnione parametry wybranej analizy
    async function wykonaj(wybor) {
        if (trwa) return;
        const p = parametry(wybor);
        ustawBlad("");
        ustawUwage("");

        if (Number(p.miesiac_od) > Number(p.miesiac_do) ||
            Number(p.temperatura_od) > Number(p.temperatura_do)) {
            ustawBlad("Dolna granica zakresu nie może przekraczać górnej.");
            return;
        }
        if (p.kwartal && p.miesiac && Math.ceil(Number(p.miesiac) / 3) !== Number(p.kwartal)) {
            ustawBlad("Miesiąc nie należy do wybranego kwartału.");
            return;
        }
        if (rodzaj === "optimum" && !p.wymiary) {
            ustawBlad("Wybierz przynajmniej jeden wymiar grupowania.");
            return;
        }

        ustawTrwa(true);
        try {
            const odpowiedz = await analiza.pobierz(p);
            // dwa endpointy zwracaja tablice a pozostale obiekt z polem wyniki
            const dane = Array.isArray(odpowiedz) ? odpowiedz : odpowiedz.wyniki;
            if (!Array.isArray(dane)) throw new Error("Niepoprawny format odpowiedzi");
            ustawWynik(stary => ({dane, parametry: p, numer: (stary?.numer ?? 0) + 1}));
        } catch (error) {
            ustawBlad(error.response?.data?.blad || "Nie udało się wykonać analizy. Spróbuj ponownie.");
        } finally {
            ustawTrwa(false);
        }
    }

    // przejdz nizej w hierarchii zachowujac okres z wybranego wiersza
    function rozwin(wiersz, poziom) {
        const nowe = {...pola, poziom};
        for (const nazwa of ["rok", "kwartal", "miesiac", "dzien"]) {
            if (wiersz[nazwa] != null) nowe[nazwa] = String(wiersz[nazwa]);
        }
        ustawHistorie([...historia, pola]);
        ustawPola(nowe);
        wykonaj(nowe);
    }

    function cofnij() {
        const poprzednie = historia.at(-1);
        ustawHistorie(historia.slice(0, -1));
        ustawPola(poprzednie);
        wykonaj(poprzednie);
    }

    function pole(nazwa) {
        const wybor = nazwa === "miara"
            ? (rodzaj === "pivot" ? miaryPivot : miaryOptimum)
            : opcje[nazwa];
        const wymagane = ["miara", "poziom", "tolerancja"].includes(nazwa)
            || (rodzaj === "slice" && nazwa === "gatunek");
        const etykieta = nazwa === "tolerancja" && pola.miara === "wilgotnosc"
            ? "Tolerancja ± (pkt proc.)" : etykiety[nazwa];

        return (
            <TextField sx={{"& option:disabled": {color: "GrayText"}}}
                       key={nazwa} name={nazwa} label={etykieta} size="small"
                       select={Boolean(wybor)} type={wybor ? undefined : "number"}
                       value={pola[nazwa] ?? ""} required={wymagane} disabled={trwa}
                       onChange={event => zmien(nazwa, event.target.value)}
                       slotProps={{
                           inputLabel: {shrink: true}, select: {native: true},
                           htmlInput: wybor ? {} : {step: "any", min: nazwa === "tolerancja" ? 0 : undefined}
                       }}>
                {wybor && [
                    <option key="" value="">{wymagane ? "Wybierz" : "Wszystkie"}</option>,
                    ...Object.entries(wybor).map(([id, opis]) => (
                        <option key={id} value={id} disabled={!dostepna(opcje.strefy, pola, nazwa, id)}>
                            {opis}
                        </option>
                    ))
                ]}
            </TextField>
        );
    }

    return (
        <>
            <Card variant="outlined" component="form" sx={{display: "grid", gap: 2.5, p: 2.5}}
                  onSubmit={event => {
                      event.preventDefault();
                      wykonaj(pola);
                  }}>
                <Typography variant="body2" color="text.secondary">{analiza.opis}</Typography>
                <Box sx={{
                    display: "grid", gap: 2,
                    gridTemplateColumns: {xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))"}
                }}>
                    {analiza.pola.map(pole)}
                </Box>

                {rodzaj === "optimum" && (
                    <Box component="fieldset" sx={{border: 0, m: 0, p: 0, minWidth: 0}}>
                        <Typography component="legend" variant="subtitle2">Grupuj według</Typography>
                        {Object.entries(wymiary).map(([id, opis]) => (
                            <FormControlLabel key={id} label={opis} control={
                                <Checkbox size="small" checked={grupy.includes(id)} disabled={trwa}
                                          onChange={e => {
                                              const nowe = e.target.checked ? [...grupy, id] : grupy.filter(g => g !== id);
                                              zmien("wymiary", nowe.join(","));
                                          }}/>
                            }/>
                        ))}
                    </Box>
                )}

                <Box sx={{display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "flex-end"}}>
                    {historia.length > 0 && (
                        <Button type="button" disabled={trwa} onClick={cofnij}>Poziom wyżej</Button>
                    )}
                    <Button disabled={trwa} type="button" onClick={() => {
                        ustawPola(analiza.start ?? {});
                        ustawUwage("");
                        ustawWynik(null);
                        ustawHistorie([]);
                        ustawBlad("");
                    }}>Resetuj</Button>
                    <Button type="submit" disabled={trwa} variant="contained">Wykonaj analizę</Button>
                </Box>
            </Card>
            {uwaga && <Alert severity="info">{uwaga}</Alert>}
            {trwa && <LinearProgress/>}
            {wynik && (zmienione || trwa || blad) && (
                <Typography role="status" variant="body2" color="text.secondary">
                    {trwa ? "Pobieranie danych. Poniżej poprzedni wynik."
                        : "Poniżej ostatni wynik. Kliknij „Wykonaj analizę”, aby go odświeżyć."}
                </Typography>
            )}
            {blad && <Alert severity="error">{blad}</Alert>}
            {wynik && <WynikiOlap key={wynik.numer} blokada={trwa || zmienione} {...wynik} rodzaj={rodzaj} opcje={opcje}
                                  rozwin={rozwin}/>}
        </>
    );
}
