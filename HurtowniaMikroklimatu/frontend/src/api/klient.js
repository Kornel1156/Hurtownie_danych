import axios from "axios";

// utworzenie wspolnego klienta http
const klient = axios.create({

    // pobranie adresu backendu z pliku env
    baseURL: import.meta.env.VITE_API_URL,

    // maksymalny czas oczekiwania na odpowiedz w milisekundach
    timeout: 30000,

    // ustawienie oczekiwanego formatu odpowiedzi
    headers: {
        "Accept": "application/json"
    }
});

// udostepnienie klienta pozostalym modulom
export default klient;