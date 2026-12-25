import klient from "./klient";

// pobranie wszystkich stref uprawy
export async function pobierzStrefy() {
    const odpowiedz = await klient.get("/strefy");
    return odpowiedz.data;
}