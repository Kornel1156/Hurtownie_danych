import FiltrRoku from "../components/FiltrRoku";
import {useEffect, useState} from "react";
import {Alert, Box, LinearProgress} from "@mui/material";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import SensorsIcon from "@mui/icons-material/Sensors";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import KartaStatystyczna from "../components/KartaStatystyczna";
import WykresTemperatury from "../components/WykresTemperatury";
import WykresWilgotnosci from "../components/WykresWilgotnosci";
import TabelaPomiarow from "../components/TabelaPomiarow";
import {pobierzPomiary} from "../api/pomiary";
import {pobierzCzujniki} from "../api/czujniki";
import {pobierzObiekty} from "../api/obiekty";
import {pobierzStrefy} from "../api/strefy";
import {pobierzAnalizeTypowObiektow, pobierzPivot} from "../api/analizy";

const miesiace = [
    "Sty", "Lut", "Mar", "Kwi", "Maj", "Cze",
    "Lip", "Sie", "Wrz", "Paź", "Lis", "Gru"
];

const typy = {
    SZKLARNIA: "Szklarnie", GRUNT_ROLNY: "Pola", OBSZAR_LESNY: "Lasy"
};

// brak odczytu pozostaje pusta wartoscia na wykresie
function naLiczbe(wartosc) {
    return wartosc == null ? null : Number(wartosc);
}

export default function Pulpit() {
    // przy zmianie roku poprzedni widok zostaje odlaczony
    return (
        <FiltrRoku>
            {rok => <DanePulpitu key={rok} rok={rok}/>}
        </FiltrRoku>
    );
}

function DanePulpitu({rok}) {
    const [dane, ustawDane] = useState(null);
    const [blad, ustawBlad] = useState(false);

    useEffect(() => {
        let aktywny = true;

        async function zaladuj() {
            try {
                // dla wszystkich lat pomijamy parametr rok
                const filtr = rok ? {rok: Number(rok)} : {};

                // sortowanie odbywa sie w bazie przed pobraniem pieciu rekordow
                const [wynik, czujniki, obiekty, strefy, pivot, analiza] = await Promise.all([
                    pobierzPomiary({...filtr, strona: 1, limit: 5, sortowanie: "najnowsze"}),
                    pobierzCzujniki(),
                    pobierzObiekty(),
                    pobierzStrefy(),
                    pobierzPivot({...filtr, miara: "temperatura_powietrza"}),
                    pobierzAnalizeTypowObiektow(filtr)
                ]);

                if (!aktywny) return;

                // licznik obejmuje wszystkie pomiary a tabela tylko pierwsza strone
                ustawDane({
                    liczbaPomiarow: wynik.liczba_rekordow,
                    pomiary: wynik.pomiary,
                    liczbaCzujnikow: czujniki.length,
                    liczbaObiektow: obiekty.length,
                    liczbaStref: strefy.length,

                    // przygotowanie serii dla obu wykresow
                    temperatury: pivot.wyniki.map(p => ({
                        okres: miesiace[p.miesiac - 1] + " " + p.rok,
                        szklarnia: naLiczbe(p.szklarnia),
                        grunt_rolny: naLiczbe(p.grunt_rolny),
                        obszar_lesny: naLiczbe(p.obszar_lesny)
                    })),
                    wilgotnosci: analiza.map(p => ({
                        typ: p.typ_obiektu,
                        nazwa: typy[p.typ_obiektu],
                        wilgotnosc: naLiczbe(p.srednia_wilgotnosc_powietrza)
                    }))
                });
            } catch (error) {
                if (aktywny) {
                    console.error(error);
                    ustawBlad(true);
                }
            }
        }

        zaladuj();
        return () => {
            aktywny = false;
        };
    }, [rok]);

    if (blad) return <Alert severity="error">Nie udało się pobrać danych pulpitu.</Alert>;
    if (!dane) return <LinearProgress/>;

    return (
        <Box sx={{display: "grid", gap: 3, gridTemplateColumns: "minmax(0, 1fr)"}}>
            {/* tytul jest juz na pasku wiec zaczynamy od kart */}
            <Box sx={{
                display: "grid", gap: 2,
                gridTemplateColumns: {
                    xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))"
                }
            }}>
                <KartaStatystyczna tytul="Liczba pomiarów" wartosc={dane.liczbaPomiarow}
                                   opis={rok ? "Pomiary w roku " + rok : "Wszystkie lata"} ikona={<ShowChartIcon/>}/>
                <KartaStatystyczna tytul="Liczba czujników" wartosc={dane.liczbaCzujnikow}
                                   opis="Zarejestrowane czujniki" ikona={<SensorsIcon/>}/>
                <KartaStatystyczna tytul="Liczba obiektów" wartosc={dane.liczbaObiektow}
                                   opis="Obiekty pomiarowe" ikona={<BusinessOutlinedIcon/>}/>
                <KartaStatystyczna tytul="Liczba stref" wartosc={dane.liczbaStref}
                                   opis="Strefy uprawy" ikona={<LocationOnOutlinedIcon/>}/>
            </Box>

            {/* szerszy wykres temperatury i wezszy wykres wilgotnosci */}
            {dane.liczbaPomiarow === 0 ? (
                <Alert severity="info">Brak pomiarów w tym okresie.</Alert>
            ) : (
                <Box sx={{
                    display: "grid", gap: 2,
                    gridTemplateColumns: {xs: "minmax(0, 1fr)", lg: "minmax(0, 2fr) minmax(0, 1fr)"}
                }}>
                    <WykresTemperatury dane={dane.temperatury}/>
                    <WykresWilgotnosci dane={dane.wilgotnosci}/>
                </Box>
            )}
            <TabelaPomiarow dane={dane.pomiary} rok={rok}/>
        </Box>
    );
}
