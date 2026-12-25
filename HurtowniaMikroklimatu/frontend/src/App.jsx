import { useState, useEffect } from "react";
import klient from "./api/klient";

// glowny komponent aplikacji
function App() {

    // przechowywanie danych otrzymanych z backendu
    const [dane, ustawDane] = useState(null);

    // przechowywanie komunikatu bledu
    const [blad, ustawBlad] = useState(null);

    // wykonanie zapytania po zamontowaniu komponentu
    useEffect(() => {

        // wyslanie zapytania do backendu
        klient.get("/test")

            // zapisanie otrzymanych danych
            .then(odpowiedz => {
                ustawDane(odpowiedz.data);
            })

            // obsluga bledu polaczenia
            .catch(() => {
                ustawBlad("Nie udalo sie polaczyc z backendem");
            });

    }, []);

    // wyswietlenie interfejsu
    return (
        <div>
            <h1>Hurtownia Mikroklimatu</h1>

            {blad && <p>{blad}</p>}

            {!dane && !blad && <p>Łączenie z backendem...</p>}

            {dane && (
                <div>
                    <p>Połączenie działa poprawnie</p>
                    <p>Baza danych: {dane.baza}</p>
                    <p>Użytkownik: {dane.uzytkownik}</p>
                </div>
            )}
        </div>
    );
}

export default App;