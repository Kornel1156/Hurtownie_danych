import { useEffect, useState } from "react";

import {
    Box,
    Typography,
    CircularProgress,
    Alert
} from "@mui/material";

// ikony kart statystycznych
import ShowChartIcon from "@mui/icons-material/ShowChart";
import SensorsIcon from "@mui/icons-material/Sensors";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";

// komponenty pulpitu
import KartaStatystyczna from "../components/KartaStatystyczna";
import WykresTemperatury from "../components/WykresTemperatury";
import WykresWilgotnosci from "../components/WykresWilgotnosci";
import TabelaPomiarow from "../components/TabelaPomiarow";

// funkcje komunikacji z backendem
import { pobierzPomiary } from "../api/pomiary";
import { pobierzCzujniki } from "../api/czujniki";
import { pobierzObiekty } from "../api/obiekty";
import { pobierzStrefy } from "../api/strefy";

import {
    pobierzPivot,
    pobierzAnalizeTypowObiektow
} from "../api/analizy";


// skrocone nazwy miesiecy
const MIESIACE = [
    "Sty", "Lut", "Mar", "Kwi",
    "Maj", "Cze", "Lip", "Sie",
    "Wrz", "Paź", "Lis", "Gru"
];


// nazwy typow obiektow wyswietlane na wykresie
const TYPY_OBIEKTOW = {
    SZKLARNIA: "Szklarnie",
    GRUNT_ROLNY: "Pola",
    OBSZAR_LESNY: "Lasy"
};


// konwersja wartosci tekstowej na liczbe
function naLiczbe(wartosc) {
    return wartosc == null ? null : Number(wartosc);
}


// glowny komponent pulpitu
export default function Pulpit() {

    // przechowywanie danych statystycznych
    const [statystyki, ustawStatystyki] = useState(null);

    // przechowywanie danych wykresu temperatury
    const [temperatury, ustawTemperatury] = useState([]);

    // przechowywanie danych wykresu wilgotnosci
    const [wilgotnosci, ustawWilgotnosci] = useState([]);

    // przechowywanie pomiarow wyswietlanych w tabeli
    const [pomiary, ustawPomiary] = useState([]);

    // informacja o trwajacym pobieraniu danych
    const [ladowanie, ustawLadowanie] = useState(true);

    // przechowywanie komunikatu bledu
    const [blad, ustawBlad] = useState(null);


    // pobranie danych po zamontowaniu komponentu
    useEffect(() => {

        // zabezpieczenie przed aktualizacja nieaktywnego komponentu
        let aktywny = true;

        // asynchroniczne pobieranie danych
        async function pobierzDanePulpitu() {

            try {

                // rownolegle wykonywanie zapytan do backendu
                const [
                    odpowiedzPomiarow,
                    czujniki,
                    obiekty,
                    strefy,
                    pivot,
                    analizaTypow
                ] = await Promise.all([

                    // pobranie pieciu pomiarow oraz liczby wszystkich rekordow
                    pobierzPomiary({
                        strona: 1,
                        limit: 5
                    }),

                    // pobranie wszystkich czujnikow
                    pobierzCzujniki(),

                    // pobranie wszystkich obiektow
                    pobierzObiekty(),

                    // pobranie wszystkich stref
                    pobierzStrefy(),

                    // pobranie srednich temperatur wedlug miesiecy
                    pobierzPivot({
                        miara: "temperatura_powietrza"
                    }),

                    // pobranie statystyk wedlug typu obiektu
                    pobierzAnalizeTypowObiektow()

                ]);

                if (!aktywny) {
                    return;
                }

                // zapisanie danych kart statystycznych
                ustawStatystyki({
                    liczbaPomiarow: odpowiedzPomiarow.liczba_rekordow,
                    liczbaCzujnikow: czujniki.length,
                    liczbaObiektow: obiekty.length,
                    liczbaStref: strefy.length
                });

                // zapisanie pomiarow do tabeli
                ustawPomiary(odpowiedzPomiarow.pomiary);

                // przygotowanie danych wykresu temperatury
                const daneTemperatury = pivot.wyniki.map((rekord) => ({

                    okres: `${MIESIACE[rekord.miesiac - 1]} ${rekord.rok}`,

                    szklarnia: naLiczbe(rekord.szklarnia),

                    grunt_rolny: naLiczbe(rekord.grunt_rolny),

                    obszar_lesny: naLiczbe(rekord.obszar_lesny)

                }));

                // zapisanie danych temperatury
                ustawTemperatury(daneTemperatury);

                // przygotowanie danych wykresu wilgotnosci
                const daneWilgotnosci = analizaTypow.map((rekord) => ({

                    typ: rekord.typ_obiektu,

                    nazwa: TYPY_OBIEKTOW[rekord.typ_obiektu],

                    wilgotnosc: naLiczbe(
                        rekord.srednia_wilgotnosc_powietrza
                    )

                }));

                // zapisanie danych wilgotnosci
                ustawWilgotnosci(daneWilgotnosci);

            } catch (error) {

                // obsluga bledu pobierania danych
                if (aktywny) {

                    console.error(error);

                    ustawBlad(
                        "Nie udało się pobrać danych pulpitu."
                    );

                }

            } finally {

                // zakonczenie ladowania danych
                if (aktywny) {
                    ustawLadowanie(false);
                }

            }

        }

        // uruchomienie funkcji pobierajacej dane
        pobierzDanePulpitu();

        // oznaczenie komponentu jako nieaktywnego
        return () => {
            aktywny = false;
        };

    }, []);


    return (

        <Box>

            {/* tytul strony */}
            <Typography
                variant="h5"
                sx={{
                    fontWeight: 600,
                    mb: 3
                }}
            >
                Pulpit analityczny
            </Typography>


            {/* wskaznik ladowania danych */}
            {ladowanie && (

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        py: 8
                    }}
                >

                    <CircularProgress />

                </Box>

            )}


            {/* komunikat bledu */}
            {blad && (

                <Alert severity="error">
                    {blad}
                </Alert>

            )}


            {/* zawartosc pulpitu */}
            {!ladowanie && !blad && statystyki && (

                <>

                    {/* kontener kart statystycznych */}
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                sm: "repeat(2, minmax(0, 1fr))",
                                lg: "repeat(4, minmax(0, 1fr))"
                            },
                            gap: 2,
                            mb: 3
                        }}
                    >

                        <KartaStatystyczna
                            tytul="Liczba pomiarów"
                            wartosc={statystyki.liczbaPomiarow}
                            opis="Pomiary środowiskowe"
                            ikona={<ShowChartIcon />}
                        />

                        <KartaStatystyczna
                            tytul="Liczba czujników"
                            wartosc={statystyki.liczbaCzujnikow}
                            opis="Zarejestrowane czujniki"
                            ikona={<SensorsIcon />}
                        />

                        <KartaStatystyczna
                            tytul="Liczba obiektów"
                            wartosc={statystyki.liczbaObiektow}
                            opis="Obiekty pomiarowe"
                            ikona={<BusinessOutlinedIcon />}
                        />

                        <KartaStatystyczna
                            tytul="Liczba stref"
                            wartosc={statystyki.liczbaStref}
                            opis="Strefy uprawy"
                            ikona={<LocationOnOutlinedIcon />}
                        />

                    </Box>


                    {/* kontener wykresow */}
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "minmax(0, 1fr)",
                                lg: "minmax(0, 2fr) minmax(0, 1fr)"
                            },
                            gap: 2,
                            mb: 3
                        }}
                    >

                        {/* wykres temperatury */}
                        <WykresTemperatury
                            dane={temperatury}
                        />

                        {/* wykres wilgotnosci */}
                        <WykresWilgotnosci
                            dane={wilgotnosci}
                        />

                    </Box>


                    {/* tabela pomiarow srodowiskowych */}
                    <TabelaPomiarow
                        dane={pomiary}
                    />

                </>

            )}

        </Box>

    );

}