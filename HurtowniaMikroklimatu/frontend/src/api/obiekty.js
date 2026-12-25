import klient from "./klient";

// pobranie wszystkich obiektow pomiarowych
export async function pobierzObiekty() {
    const odpowiedz = await klient.get("/obiekty");
    return odpowiedz.data;
}

// pobranie pojedynczego obiektu pomiarowego
export async function pobierzObiekt(id) {
    const odpowiedz = await klient.get(`/obiekty/${id}`);
    return odpowiedz.data;
}