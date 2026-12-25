import klient from "./klient";

// po stronie frontendu wywyłujemy endpointy


// pobranie wszystkich czujnikow
// export umowliwia wykorzystanie funkcji poza plikiem
// await oczekuje na odpowiedz backendu bez blokowania glownego watku tylko dizeki async mozemy uzywac waiayt
// otrzymuje zwrocaoen dane w formacie JSON
export async function pobierzCzujniki() {
    const odpowiedz = await klient.get("/czujniki");
    return odpowiedz.data;
}

// pobranie pojedynczego czujnika
export async function pobierzCzujnik(id) {
    const odpowiedz = await klient.get(`/czujniki/${id}`);
    return odpowiedz.data;
}

// dodanie nowego czujnika
export async function dodajCzujnik(dane) {
    const odpowiedz = await klient.post("/czujniki", dane);
    return odpowiedz.data;
}

// aktualizacja istniejacego czujnika
export async function aktualizujCzujnik(id, dane) {
    const odpowiedz = await klient.put(`/czujniki/${id}`, dane);
    return odpowiedz.data;
}

// usuniecie czujnika
export async function usunCzujnik(id) {
    const odpowiedz = await klient.delete(`/czujniki/${id}`);
    return odpowiedz.data;
}