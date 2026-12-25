import klient from "./klient";

// pobranie analizy wedlug typow obiektow , porownanie typow obiektow pomiarowych
export async function pobierzAnalizeTypowObiektow(parametry = {}) {
    const odpowiedz = await klient.get("/analizy/typy-obiektow", {
        params: parametry
    });

    return odpowiedz.data;
}

// pobranie analizy rollup , agregacja hierarchiczna danych
export async function pobierzRollup(parametry = {}) {
    const odpowiedz = await klient.get("/analizy/rollup", {
        params: parametry
    });

    return odpowiedz.data;
}

// pobranie analizy drilldown , przechodzenie do bardziej szczegolowych danych
export async function pobierzDrilldown(parametry = {}) {
    const odpowiedz = await klient.get("/analizy/drilldown", {
        params: parametry
    });

    return odpowiedz.data;
}

// pobranie analizy slice , wybor okreslonej wartosci wymiaru
export async function pobierzSlice(parametry = {}) {
    const odpowiedz = await klient.get("/analizy/slice", {
        params: parametry
    });

    return odpowiedz.data;
}

// pobranie analizy dice , filtrowanie wielowymiarowe
export async function pobierzDice(parametry = {}) {
    const odpowiedz = await klient.get("/analizy/dice", {
        params: parametry
    });

    return odpowiedz.data;
}

// pobranie analizy pivot , przeksztalcenie danych do ukladu tabeli przestawnej
export async function pobierzPivot(parametry = {}) {
    const odpowiedz = await klient.get("/analizy/pivot", {
        params: parametry
    });

    return odpowiedz.data;
}

// pobranie analizy odchylen od wartosci optymalnych , porownanie pomiarow z wartosciami optymalnymi dla roslin
export async function pobierzOptimum(parametry = {}) {
    const odpowiedz = await klient.get("/analizy/optimum", {
        params: parametry
    });

    return odpowiedz.data;
}