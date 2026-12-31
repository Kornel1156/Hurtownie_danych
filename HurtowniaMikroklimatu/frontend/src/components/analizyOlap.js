import {
    pobierzAnalizeTypowObiektow, pobierzRollup, pobierzDrilldown,
    pobierzSlice, pobierzDice, pobierzPivot, pobierzOptimum
} from "../api/analizy";

// konfiguracja decyduje o polach formularza i wywolanej funkcji
export const analizy = {
    typy: {
        nazwa: "Porównanie obiektów",
        opis: "Porównaj temperaturę, wilgotność i skład podłoża w szklarniach, na polach i w lasach.",
        pobierz: pobierzAnalizeTypowObiektow,
        pola: ["rok"]
    },
    rollup: {
        nazwa: "Roll-up",
        opis: "Przejdź od miesięcy do podsumowań kwartalnych, rocznych i całego okresu. Podsumowania obejmują te same pomiary.",
        pobierz: pobierzRollup,
        pola: ["rok", "typ_obiektu"]
    },
    drilldown: {
        nazwa: "Drill-down",
        opis: "Wybierz poziom szczegółowości. W tabeli kliknij „Rozwiń”, aby zbadać wybrany okres dokładniej.",
        pobierz: pobierzDrilldown,
        pola: ["poziom", "rok", "kwartal", "miesiac", "dzien", "typ_obiektu", "id_obiektu", "id_strefy"],
        start: { poziom: "rok" }
    },
    slice: {
        nazwa: "Slice",
        opis: "Wybierz jeden gatunek i porównaj jego miesięczne wyniki ze wszystkich dostępnych lat.",
        pobierz: pobierzSlice,
        pola: ["gatunek"]
    },
    dice: {
        nazwa: "Dice",
        opis: "Połącz kilka warunków. Granice miesięcy i temperatury wchodzą do zakresu.",
        pobierz: pobierzDice,
        pola: ["rok", "miesiac_od", "miesiac_do", "typ_obiektu", "wojewodztwo", "gatunek",
            "id_czujnika", "temperatura_od", "temperatura_do"]
    },
    pivot: {
        nazwa: "Pivot",
        opis: "Porównaj miesięczne średnie. Każda kolumna odpowiada innemu typowi obiektu.",
        pobierz: pobierzPivot,
        pola: ["rok", "miara"],
        start: { miara: "temperatura_powietrza" }
    },
    optimum: {
        nazwa: "Odchylenia od optimum",
        opis: "Porównaj pomiary z wartościami przyjętymi dla roślin. Odczyt mieści się w normie, gdy bezwzględne odchylenie nie przekracza tolerancji.",
        pobierz: pobierzOptimum,
        pola: ["rok", "miara", "tolerancja"],
        start: { miara: "temperatura", tolerancja: "2", wymiary: "gatunek" }
    }
};

export const typy = {
    SZKLARNIA: "Szklarnia", GRUNT_ROLNY: "Grunt rolny", OBSZAR_LESNY: "Obszar leśny"
};

export const poziomy = {
    rok: "Rok", kwartal: "Kwartał", miesiac: "Miesiąc", dzien: "Dzień", godzina: "Godzina"
};

export const wymiary = {
    rok: "Rok", kwartal: "Kwartał", miesiac: "Miesiąc", pora_dnia: "Pora dnia",
    gatunek: "Gatunek", odmiana: "Odmiana", typ_obiektu: "Typ obiektu",
    wojewodztwo: "Województwo", obiekt: "Obiekt", strefa: "Strefa", czujnik: "Czujnik"
};

// backend przyjmuje inne klucze temperatury i wilgotnosci w obu analizach
export const miaryOptimum = {
    temperatura: "Temperatura powietrza (°C)", wilgotnosc: "Wilgotność powietrza (%)",
    co2: "CO₂ (ppm)", ph: "pH", ec: "EC (µS/cm)"
};

export const miaryPivot = {
    temperatura_powietrza: miaryOptimum.temperatura,
    temperatura_gruntu: "Temperatura gruntu (°C)",
    wilgotnosc_powietrza: miaryOptimum.wilgotnosc,
    wilgotnosc_gruntu: "Wilgotność gruntu (%)",
    co2: "CO₂ (ppm)", ph: "pH", ec: "EC (µS/cm)", swiatlo: "Światło (lx)",
    azot: "Azot (mg/kg)", fosfor: "Fosfor (mg/kg)", potas: "Potas (mg/kg)"
};

export const etykiety = {
    ...poziomy, ...wymiary,
    id_obiektu: "Obiekt", id_strefy: "Strefa", id_czujnika: "Czujnik",
    poziom: "Poziom szczegółowości", miara: "Miara", tolerancja: "Tolerancja ±",
    miesiac_od: "Od miesiąca", miesiac_do: "Do miesiąca",
    temperatura_od: "Temperatura od (°C)", temperatura_do: "Temperatura do (°C)",
    poziom_agregacji: "Poziom", liczba_pomiarow: "Pomiary",
    srednia_temperatura: "Śr. temperatura (°C)", minimalna_temperatura: "Min. (°C)",
    maksymalna_temperatura: "Maks. (°C)", srednia_wilgotnosc: "Wilg. powietrza (%)",
    srednia_wilgotnosc_powietrza: "Wilg. powietrza (%)", srednia_wilgotnosc_gruntu: "Wilg. gruntu (%)",
    srednie_co2: "CO₂ (ppm)", srednie_ec: "EC (µS/cm)", srednie_ph: "pH",
    sredni_azot: "Azot (mg/kg)", sredni_fosfor: "Fosfor (mg/kg)", sredni_potas: "Potas (mg/kg)",
    srednie_natezenie_swiatla: "Światło (lx)", szklarnia: "Szklarnia", grunt_rolny: "Grunt rolny",
    obszar_lesny: "Obszar leśny", sredni_pomiar: "Śr. pomiar", srednie_optimum: "Śr. optimum",
    srednie_odchylenie: "Śr. odchylenie", srednie_odchylenie_bezwzgledne: "Śr. odch. bezwzględne",
    pomiary_w_normie: "W normie", pomiary_poza_norma: "Poza normą"
};

export const miesiace = [
    "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
    "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"
];
