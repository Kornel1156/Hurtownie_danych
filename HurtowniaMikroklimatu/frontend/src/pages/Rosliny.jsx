import {Typography} from "@mui/material";
import TabelaWymiaru from "../components/TabelaWymiaru";
import {pobierzRosliny} from "../api/rosliny";

// wyswietlamy wartosci referencyjne zapisane w tabeli roslin
const kolumny = [
    {pole: "gatunek", tytul: "Gatunek"},
    {pole: "odmiana", tytul: "Odmiana"},
    {pole: "optymalna_temperatura_c", tytul: "Temperatura (°C)", liczba: true},
    {pole: "optymalna_wilgotnosc", tytul: "Wilgotność (%)", liczba: true},
    {pole: "optymalne_co2", tytul: "CO₂ (ppm)", liczba: true},
    {pole: "optymalne_ph", tytul: "pH", liczba: true},
    {pole: "optymalne_ec", tytul: "EC (µS/cm)", liczba: true}
];

export default function Rosliny() {
    return (
        <TabelaWymiaru nazwa="Rośliny" klucz="id_rosliny"
                       pobierz={pobierzRosliny} kolumny={kolumny}
                       podpowiedz="Gatunek lub odmiana"
                       opis={
                           <Typography variant="body2" color="text.secondary">
                               Optymalne warunki dla odmian przyjęte w symulacji
                           </Typography>
                       }/>
    );
}
