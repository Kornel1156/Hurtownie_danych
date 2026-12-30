import {Box, Button, Typography} from "@mui/material";
import {Link, useSearchParams} from "react-router-dom";
import TabelaWymiaru from "../components/TabelaWymiaru";
import {pobierzStrefy} from "../api/strefy";

const kolumny = [
    {pole: "nazwa_kompleksu", tytul: "Obiekt"},
    {pole: "numer_nawy", tytul: "Strefa"},
    {pole: "miasto", tytul: "Miasto"},
    {pole: "gatunek", tytul: "Gatunek"},
    {pole: "odmiana", tytul: "Odmiana"},
    {pole: "powierzchnia_m2", tytul: "Powierzchnia (m²)", liczba: true}
];

export default function Strefy() {
    // odczyt obiektu wybranego na poprzedniej stronie
    const [parametry] = useSearchParams();
    const id = parametry.get("id_obiektu");

    return (
        <TabelaWymiaru key={id || "wszystkie"} nazwa="Strefy uprawy" klucz="id_strefy"
                       pobierz={pobierzStrefy} kolumny={kolumny}
                       podpowiedz="Obiekt, strefa, miasto, gatunek lub odmiana"
                       filtr={s => !id || String(s.id_obiektu) === id}
                       opis={id && (
                           <Box sx={{display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap"}}>
                               <Typography variant="body2">Wybrany obiekt · ID {id}</Typography>
                               <Button component={Link} to="/strefy" size="small">Pokaż wszystkie strefy</Button>
                           </Box>
                       )}/>
    );
}
