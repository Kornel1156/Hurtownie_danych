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

    const [uwaga, ustawUwage] = useState("");

    // kazde pole zalezy tylko od wyborow wyzej w hierarchii
    function dostepna(nazwa, id, f) {
        if (nazwa === "miesiac") return !f.kwartal || Math.ceil(Number(id) / 3) === Number(f.kwartal);
        if (nazwa === "dzien") return Number(id) <= dniMiesiaca(f);

        const pasuje = s => (!f.typ_obiektu || s.typ_obiektu === f.typ_obiektu)
            && (!f.wojewodztwo || s.wojewodztwo === f.wojewodztwo);

        if (nazwa === "wojewodztwo") {
            return !f.typ_obiektu || strefy.some(s =>
                s.typ_obiektu === f.typ_obiektu && s.wojewodztwo === id);
        }
        if (nazwa === "id_obiektu") {
            return strefy.some(s => pasuje(s) && String(s.id_obiektu) === id);
        }

        const wObiekcie = s => pasuje(s) && (!f.id_obiektu || String(s.id_obiektu) === f.id_obiektu);
        if (nazwa === "id_rosliny") {
            return strefy.some(s => wObiekcie(s) && String(s.id_rosliny) === id);
        }
        if (nazwa === "id_strefy") {
            return strefy.some(s => wObiekcie(s) && String(s.id_strefy) === id
                && (!f.id_rosliny || String(s.id_rosliny) === f.id_rosliny));
        }
        return true;
    }

    function zmien(event) {
        const { name, value } = event.target;
        const nowe = { ...filtry };
        if (value !== "") nowe[name] = value;
        else delete nowe[name];

        // zachowaj kazdy wybor ktory nadal pasuje
        const usuniete = [];
        for (const [pole, opis] of [...polaCzasu, ...polaMiejsca]) {
            if (nowe[pole] && !dostepna(pole, nowe[pole], nowe)) {
                delete nowe[pole];
                usuniete.push(opis);
            }
        }
        ustawUwage(usuniete.length ? "Wyczyszczono niedostępne filtry — " + usuniete.join(", ") : "");
        ustawFiltry(nowe);
    }

    // nazwy pol odpowiadaja parametrom endpointu pomiarow
    const polaCzasu = [
        ["rok", "Rok", opcje(czas.lata)],
        ["kwartal", "Kwartał", opcje(czas.kwartaly, k => ["I", "II", "III", "IV"][k - 1])],
        ["miesiac", "Miesiąc", opcje(czas.miesiace, m => miesiace[m - 1])],
        ["dzien", "Dzień miesiąca", opcje(czas.dni)],
        ["godzina", "Godzina", opcje(czas.godziny, h => String(h).padStart(2, "0") + ":00")],
        ["pora_dnia", "Pora dnia", opcje(czas.pory_dnia, p => p === "DZIEŃ" ? "Dzień" : "Noc")]
    ];

    const polaMiejsca = [
        ["typ_obiektu", "Typ obiektu", opcje(unikalne(obiekty.map(o => o.typ_obiektu)), t => typy[t] ?? t)],
        ["wojewodztwo", "Województwo", opcje(unikalne(obiekty.map(o => o.wojewodztwo)))],
        ["id_obiektu", "Obiekt", obiekty.map(o =>
            [String(o.id_obiektu), o.nazwa_kompleksu + " – " + o.miasto])],
        ["id_rosliny", "Roślina i odmiana", rosliny.map(r =>
            [String(r.id_rosliny), r.gatunek + " – " + r.odmiana])],
        ["id_strefy", "Strefa", strefy.map(s =>
            [String(s.id_strefy), s.numer_nawy + " – " + s.nazwa_kompleksu])],
        ["id_czujnika", "Czujnik", czujniki.map(c => [String(c.id_czujnika), c.kod_seryjny])]
    ];

    // sprawdz rowniez filtry wpisane recznie w adresie
    function bledne([nazwa, , lista]) {
        return Boolean(filtry[nazwa]) && (!lista.some(([id]) => id === filtry[nazwa])
            || !dostepna(nazwa, filtry[nazwa], filtry));
    }
    const niepoprawne = [...polaCzasu, ...polaMiejsca].some(bledne);
    const zmienione = [...polaCzasu, ...polaMiejsca].some(([n]) => filtry[n] !== aktywne[n]);

    function pole(definicja) {
        const [nazwa, etykieta, lista] = definicja;
        return (
            <TextField key={nazwa} name={nazwa} label={etykieta} select fullWidth
                size="small" value={filtry[nazwa] ?? ""} onChange={zmien}
                error={bledne(definicja)} sx={{ "& option:disabled": { color: "GrayText" } }}
                slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}>
                <option value="">Bez ograniczeń</option>
                {filtry[nazwa] && !lista.some(([id]) => id === filtry[nazwa]) && <option disabled value={filtry[nazwa]}>Niedostępne</option>}
                {lista.map(([id, opis]) => <option key={id} value={id} disabled={!dostepna(nazwa, id, filtry)}>{opis}</option>)}
            </TextField>
        );
    }

    function wyczysc() {
        ustawUwage("");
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
            {uwaga && <Alert severity="info">{uwaga}</Alert>}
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
