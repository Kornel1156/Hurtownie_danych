import { useState } from "react";
import { Alert, Box, Button, Card, TextField, Typography } from "@mui/material";

const miesiace = [
    "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
    "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"
];

const typy = {
    SZKLARNIA: "Szklarnia",
    GRUNT_ROLNY: "Grunt rolny",
    OBSZAR_LESNY: "Obszar leśny"
};

// uklada pola w zaleznosci od szerokosci okna
const siatka = {
    display: "grid", gap: 1.5,
    gridTemplateColumns: {
        xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))",
        lg: "repeat(3, minmax(0, 1fr))"
    }
};

// tworzy opcje z wartosci pobranych z bazy
function opcje(lista, opis = wartosc => wartosc) {
    return (lista ?? []).map(wartosc => [String(wartosc), opis(wartosc)]);
}

function unikalne(lista) {
    return [...new Set(lista)].sort((a, b) => a.localeCompare(b, "pl"));
}

// ogranicza liczbe dni z uwzglednieniem lat przestepnych
function dniMiesiaca(f) {
    if (!f.miesiac) return 31;
    return new Date(Number(f.rok || 2000), Number(f.miesiac), 0).getDate();
}

export default function FiltryPomiarow({ slowniki, aktywne, zastosuj }) {
    const { czas, obiekty, strefy, rosliny, czujniki } = slowniki;

    // zmiany w formularzu czekaja na zatwierdzenie
    const [filtry, ustawFiltry] = useState(aktywne);

    function zmien(event) {
        const { name, value } = event.target;
        const nowe = { ...filtry };
        if (value !== "") nowe[name] = value;
        else delete nowe[name];

        // usun zalezne wybory po zmianie zakresu
        if (name === "wojewodztwo" || name === "typ_obiektu") {
            delete nowe.id_obiektu;
            delete nowe.id_strefy;
        }
        if (name === "id_obiektu" || name === "id_rosliny") delete nowe.id_strefy;
        if (nowe.kwartal && Math.ceil(Number(nowe.miesiac) / 3) !== Number(nowe.kwartal)) {
            delete nowe.miesiac;
        }
        if (Number(nowe.dzien) > dniMiesiaca(nowe)) delete nowe.dzien;

        ustawFiltry(nowe);
    }

    // pokaz tylko obiekty i strefy pasujace do wybranej lokalizacji
    const dostepneObiekty = obiekty.filter(o =>
        (!filtry.wojewodztwo || o.wojewodztwo === filtry.wojewodztwo) &&
        (!filtry.typ_obiektu || o.typ_obiektu === filtry.typ_obiektu)
    );
    const dostepneStrefy = strefy.filter(s =>
        dostepneObiekty.some(o => o.id_obiektu === s.id_obiektu) &&
        (!filtry.id_obiektu || String(s.id_obiektu) === filtry.id_obiektu) &&
        (!filtry.id_rosliny || String(s.id_rosliny) === filtry.id_rosliny)
    );
    const dostepneMiesiace = (czas.miesiace ?? []).filter(m =>
        !filtry.kwartal || Math.ceil(m / 3) === Number(filtry.kwartal)
    );

    // nazwy pol odpowiadaja parametrom endpointu pomiarow
    const polaCzasu = [
        ["rok", "Rok", opcje(czas.lata)],
        ["kwartal", "Kwartał", opcje(czas.kwartaly, k => ["I", "II", "III", "IV"][k - 1])],
        ["miesiac", "Miesiąc", opcje(dostepneMiesiace, m => miesiace[m - 1])],
        ["dzien", "Dzień miesiąca", opcje((czas.dni ?? []).filter(d => d <= dniMiesiaca(filtry)))],
        ["godzina", "Godzina", opcje(czas.godziny, h => String(h).padStart(2, "0") + ":00")],
        ["pora_dnia", "Pora dnia", opcje(czas.pory_dnia, p => p === "DZIEŃ" ? "Dzień" : "Noc")]
    ];

    const polaMiejsca = [
        ["wojewodztwo", "Województwo", opcje(unikalne(obiekty.map(o => o.wojewodztwo)))],
        ["typ_obiektu", "Typ obiektu", opcje(unikalne(obiekty.map(o => o.typ_obiektu)), t => typy[t] ?? t)],
        ["id_obiektu", "Obiekt", dostepneObiekty.map(o =>
            [String(o.id_obiektu), o.nazwa_kompleksu + " – " + o.miasto])],
        ["id_rosliny", "Roślina i odmiana", rosliny.map(r =>
            [String(r.id_rosliny), r.gatunek + " – " + r.odmiana])],
        ["id_strefy", "Strefa", dostepneStrefy.map(s =>
            [String(s.id_strefy), s.numer_nawy + " – " + s.nazwa_kompleksu])],
        ["id_czujnika", "Czujnik", czujniki.map(c => [String(c.id_czujnika), c.kod_seryjny])]
    ];

    // sprawdz rowniez filtry wpisane recznie w adresie
    function bledne([nazwa, , lista]) {
        return Boolean(filtry[nazwa]) && !lista.some(([id]) => id === filtry[nazwa]);
    }
    const niepoprawne = [...polaCzasu, ...polaMiejsca].some(bledne);
    const zmienione = JSON.stringify(filtry) !== JSON.stringify(aktywne);

    function pole(definicja) {
        const [nazwa, etykieta, lista] = definicja;
        return (
            <TextField key={nazwa} name={nazwa} label={etykieta} select fullWidth
                size="small" value={filtry[nazwa] ?? ""} onChange={zmien}
                error={bledne(definicja)}
                slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}>
                <option value="">Bez ograniczeń</option>
                {bledne(definicja) && <option disabled value={filtry[nazwa]}>Niedostępne</option>}
                {lista.map(([id, opis]) => <option key={id} value={id}>{opis}</option>)}
            </TextField>
        );
    }

    function wyczysc() {
        ustawFiltry({});
        zastosuj({});
    }

    return (
        <Card variant="outlined" component="form" sx={{ p: 2.5, display: "grid", gap: 2 }}
            onSubmit={event => {
                event.preventDefault();
                if (!niepoprawne) zastosuj(filtry);
            }}>
            <Typography component="h2" variant="subtitle1" fontWeight={600}>Czas pomiaru</Typography>
            <Box sx={siatka}>{polaCzasu.map(pole)}</Box>
            <Typography component="h2" variant="subtitle1" fontWeight={600}>
                Lokalizacja, roślina i czujnik
            </Typography>
            <Box sx={siatka}>{polaMiejsca.map(pole)}</Box>
            {niepoprawne && <Alert severity="warning">Popraw zaznaczone pola lub wyczyść filtry.</Alert>}
            <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mr: "auto" }}>
                    {zmienione ? "Zmiany czekają na zastosowanie" : "Aktywne filtry · " + Object.keys(aktywne).length}
                </Typography>
                <Button type="button" onClick={wyczysc}>Wyczyść</Button>
                <Button type="submit" variant="contained" disabled={niepoprawne}>Zastosuj filtry</Button>
            </Box>
        </Card>
    );
}
