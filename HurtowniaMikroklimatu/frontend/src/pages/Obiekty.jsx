import {Button} from "@mui/material";
import {Link} from "react-router-dom";
import TabelaWymiaru from "../components/TabelaWymiaru";
import {pobierzObiekty} from "../api/obiekty";
import {pobierzStrefy} from "../api/strefy";

const kolumny = [
    {pole: "nazwa_kompleksu", tytul: "Nazwa obiektu"},
    {pole: "typ", tytul: "Typ"},
    {pole: "miasto", tytul: "Miasto"},
    {pole: "wojewodztwo", tytul: "Województwo"},
    {pole: "liczba", tytul: "Strefy", liczba: true},
    {pole: "suma", tytul: "Powierzchnia stref (m²)", liczba: true}
];

const typy = {
    SZKLARNIA: "Szklarnia", GRUNT_ROLNY: "Grunt rolny", OBSZAR_LESNY: "Obszar leśny"
};

// oba zapytania sa niezalezne wiec moga wykonywac sie wspolbieznie
async function pobierzZestawienie() {
    const [obiekty, strefy] = await Promise.all([pobierzObiekty(), pobierzStrefy()]);

    // sumujemy powierzchnie tylko dla stref danego obiektu
    return obiekty.map(o => {
        const przypisane = strefy.filter(s => s.id_obiektu === o.id_obiektu);
        return {
            ...o,
            typ: typy[o.typ_obiektu] ?? o.typ_obiektu,
            liczba: przypisane.length,
            suma: przypisane.reduce((suma, s) => suma + Number(s.powierzchnia_m2), 0)
        };
    });
}

export default function Obiekty() {
    return (
        <TabelaWymiaru nazwa="Obiekty pomiarowe" klucz="id_obiektu"
                       pobierz={pobierzZestawienie} kolumny={kolumny}
                       podpowiedz="Nazwa, typ, miasto lub województwo"
                       akcja={o => (
                           <Button component={Link} size="small" to={"/strefy?id_obiektu=" + o.id_obiektu}>
                               Strefy
                           </Button>
                       )}/>
    );
}
