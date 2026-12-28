import {useEffect, useState} from "react";
import {useSearchParams} from "react-router-dom";
import {Alert, Box, Button, LinearProgress, Pagination, Typography} from "@mui/material";
import FiltryPomiarow from "../components/FiltryPomiarow";
import TabelaPomiarow from "../components/TabelaPomiarow";
import {pobierzCzas} from "../api/czas";
import {pobierzObiekty} from "../api/obiekty";
import {pobierzStrefy} from "../api/strefy";
import {pobierzRosliny} from "../api/rosliny";
import {pobierzCzujniki} from "../api/czujniki";
import {pobierzPomiary} from "../api/pomiary";

const nazwy = [
    "rok", "kwartal", "miesiac", "dzien", "godzina", "pora_dnia",
    "wojewodztwo", "typ_obiektu", "id_obiektu", "id_rosliny", "id_strefy", "id_czujnika"
];

export default function Pomiary() {
    const [parametry, ustawParametry] = useSearchParams();
    const [slowniki, ustawSlowniki] = useState(null);
    const [blad, ustawBlad] = useState(false);

    // pobranie list wyboru raz po wejsciu na strone
    useEffect(() => {
        let aktywny = true;
        Promise.all([
            pobierzCzas(), pobierzObiekty(), pobierzStrefy(), pobierzRosliny(), pobierzCzujniki()
        ]).then(([czas, obiekty, strefy, rosliny, czujniki]) => {
            if (aktywny) ustawSlowniki({czas, obiekty, strefy, rosliny, czujniki});
        }).catch(() => {
            if (aktywny) ustawBlad(true);
        });
        return () => {
            aktywny = false;
        };
    }, []);

    // zachowaj rok przekazany z pulpitu i pozostale zatwierdzone filtry
    const aktywne = {};
    for (const nazwa of nazwy) {
        const wartosc = parametry.get(nazwa);
        if (wartosc) aktywne[nazwa] = wartosc;
    }
    const klucz = new URLSearchParams(aktywne).toString();
    const numer = Number(parametry.get("strona"));
    const strona = Number.isSafeInteger(numer) && numer > 0 && numer <= 2147483647 ? numer : 1;

    function przejdz(nowa) {
        ustawParametry({...aktywne, strona: String(nowa)});
    }

    return (
        <Box sx={{display: "grid", gap: 2, gridTemplateColumns: "minmax(0, 1fr)"}}>
            {blad && (
                <Alert severity="warning" action={<Button onClick={() => ustawParametry({})}>Wyczyść</Button>}>
                    Nie udało się pobrać opcji filtrów. Odśwież stronę, aby spróbować ponownie.
                </Alert>
            )}
            {slowniki && (
                <FiltryPomiarow key={klucz} slowniki={slowniki} aktywne={aktywne}
                                zastosuj={filtry => ustawParametry(filtry)}/>
            )}

            {/* nowy klucz usuwa poprzednie wyniki na czas pobierania */}
            <Wyniki key={klucz + ":" + strona} klucz={klucz} strona={strona} przejdz={przejdz}/>
        </Box>
    );
}

function Wyniki({klucz, strona, przejdz}) {
    const [wynik, ustawWynik] = useState(null);
    const [blad, ustawBlad] = useState(false);

    useEffect(() => {
        let aktywny = true;
        const filtry = Object.fromEntries(new URLSearchParams(klucz));

        // baza filtruje wszystkie dane i zwraca maksymalnie dwadziescia piec wierszy
        pobierzPomiary({...filtry, strona, limit: 25, sortowanie: "najnowsze"})
            .then(dane => {
                if (aktywny) ustawWynik(dane);
            })
            .catch(() => {
                if (aktywny) ustawBlad(true);
            });

        // starsza odpowiedz nie moze zastapic nowej
        return () => {
            aktywny = false;
        };
    }, [klucz, strona]);

    if (blad) return <Alert severity="error">Nie udało się pobrać pomiarów. Sprawdź filtry lub połączenie z
        API.</Alert>;
    if (!wynik) return <LinearProgress/>;
    if (!wynik.liczba_rekordow) return <Alert severity="info">Brak pomiarów dla wybranych filtrów.</Alert>;
    if (strona > wynik.liczba_stron) {
        return (
            <Alert severity="info" action={<Button onClick={() => przejdz(1)}>Pierwsza strona</Button>}>
                Ta strona wyników nie istnieje.
            </Alert>
        );
    }

    return (
        <>
            <Typography variant="body2" color="text.secondary" role="status">
                Liczba pomiarów · {wynik.liczba_rekordow.toLocaleString("pl-PL")}
                {" · "}Strona {strona} z {wynik.liczba_stron.toLocaleString("pl-PL")}
            </Typography>
            <TabelaPomiarow dane={wynik.pomiary} podglad={false}/>
            {wynik.liczba_stron > 1 && (
                <Pagination size="small" siblingCount={0} count={wynik.liczba_stron}
                            page={strona} onChange={(_, nowa) => przejdz(nowa)}/>
            )}
        </>
    );
}
