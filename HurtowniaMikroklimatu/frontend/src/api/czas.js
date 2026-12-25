import klient from "./klient";

// pobranie dostepnych wartosci wymiaru czasu
export async function pobierzCzas() {
    const odpowiedz = await klient.get("/czas");
    return odpowiedz.data;
}