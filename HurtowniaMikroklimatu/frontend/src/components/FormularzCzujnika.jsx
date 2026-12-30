import { useState } from "react";
import {
    Alert, Button, Dialog, DialogActions, DialogContent,
    DialogContentText, DialogTitle, TextField
} from "@mui/material";
import { dodajCzujnik, aktualizujCzujnik, usunCzujnik } from "../api/czujniki";

// nazwy i limity pol odpowiadaja tabeli czujnik
const pola = [
    ["kod_seryjny", "Kod seryjny", 100],
    ["model", "Model", 100],
    ["producent", "Producent", 100],
    ["typ_czujnika", "Typ czujnika", 60]
];

const tytuly = {
    dodaj: "Dodaj czujnik",
    edytuj: "Edytuj czujnik",
    usun: "Usuń czujnik"
};

// data z flask trafia do pola daty w formacie rok-miesiac-dzien
function dataPola(wartosc) {
    if (!wartosc) return "";
    const data = new Date(wartosc);
    return Number.isNaN(data.getTime()) ? "" : data.toISOString().slice(0, 10);
}

export default function FormularzCzujnika({ tryb, czujnik, zamknij, poSukcesie }) {
    const [zapis, ustawZapis] = useState(false);
    const [blad, ustawBlad] = useState("");
    const usuwanie = tryb === "usun";

    async function zatwierdz(event) {
        event.preventDefault();
        if (zapis) return;

        // zbierz tylko pola akceptowane przez backend
        const dane = {};
        if (!usuwanie) {
            const formularz = new FormData(event.currentTarget);
            for (const [nazwa, etykieta] of pola) {
                dane[nazwa] = formularz.get(nazwa).trim();
                if (!dane[nazwa]) {
                    ustawBlad("Uzupełnij pole „" + etykieta + "”.");
                    return;
                }
            }
            dane.data_kalibracji = formularz.get("data_kalibracji") || null;
        }

        ustawBlad("");
        ustawZapis(true);
        try {
            // zmien liste dopiero po potwierdzeniu operacji przez serwer
            if (usuwanie) {
                await usunCzujnik(czujnik.id_czujnika);
                poSukcesie(czujnik);
            } else if (tryb === "edytuj") {
                poSukcesie(await aktualizujCzujnik(czujnik.id_czujnika, dane));
            } else {
                poSukcesie(await dodajCzujnik(dane));
            }
        } catch (error) {
            const status = error.response?.status;
            if (status === 409) {
                ustawBlad(usuwanie
                    ? "Ten czujnik ma przypisane pomiary. Nie można go usunąć."
                    : "Czujnik o takim kodzie seryjnym już istnieje.");
            } else if (status === 404) {
                ustawBlad("Nie znaleziono czujnika. Zamknij okno i odśwież listę.");
            } else {
                ustawBlad(error.response?.data?.blad || "Nie udało się potwierdzić operacji. Odśwież listę przed ponowieniem.");
            }
            ustawZapis(false);
        }
    }

    return (
        <Dialog open fullWidth maxWidth="xs" aria-labelledby="tytul-czujnika"
            onClose={zapis ? undefined : zamknij}>
            <form onSubmit={zatwierdz}>
                <DialogTitle id="tytul-czujnika">{tytuly[tryb]}</DialogTitle>
                <DialogContent dividers sx={{ display: "grid", gap: 2.5 }}>
                    {usuwanie ? (
                        <DialogContentText sx={{ overflowWrap: "anywhere" }}>
                            Czy usunąć czujnik <strong>{czujnik.kod_seryjny}</strong>?
                            {" "}Tej operacji nie można cofnąć.
                        </DialogContentText>
                    ) : (
                        <>
                            {pola.map(([nazwa, etykieta, limit], i) => (
                                <TextField key={nazwa} name={nazwa} label={etykieta}
                                    required fullWidth autoFocus={i === 0} disabled={zapis}
                                    defaultValue={czujnik?.[nazwa] ?? ""}
                                    slotProps={{ htmlInput: { maxLength: limit } }} />
                            ))}
                            <TextField type="date" name="data_kalibracji" disabled={zapis}
                                label="Data kalibracji (opcjonalna)"
                                defaultValue={dataPola(czujnik?.data_kalibracji)}
                                slotProps={{ inputLabel: { shrink: true } }} />
                        </>
                    )}
                    {blad && <Alert severity="error">{blad}</Alert>}
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button type="button" disabled={zapis} onClick={zamknij}>Anuluj</Button>
                    <Button type="submit" variant="contained" disabled={zapis}
                        color={usuwanie ? "error" : "primary"}>
                        {zapis ? "Proszę czekać…" : usuwanie ? "Usuń" : "Zapisz"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
