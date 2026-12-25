import klient from "./klient";

// pobranie wszystkich roslin
export async function pobierzRosliny() {
    const odpowiedz = await klient.get("/rosliny");
    return odpowiedz.data;
}