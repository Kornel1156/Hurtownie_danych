import klient from "./klient";

// pobranie pomiarow z filtrowaniem i stronicowaniem
export async function pobierzPomiary(parametry = {}) {

    // wyslanie zapytania wraz z parametrami
    const odpowiedz = await klient.get("/pomiary", {
        params: parametry
    });

    // zwrocenie danych otrzymanych z backendu
    return odpowiedz.data;
}