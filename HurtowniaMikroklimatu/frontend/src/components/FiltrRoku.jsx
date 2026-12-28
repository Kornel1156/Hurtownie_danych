import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Alert, Box, LinearProgress, MenuItem, TextField } from "@mui/material";
import { pobierzCzas } from "../api/czas";

// ten sam wybor roku na pulpicie i na liscie pomiarow
export default function FiltrRoku({ children }) {
    const [parametry, ustawParametry] = useSearchParams();
    const rok = parametry.get("rok") ?? "";
    const [lata, ustawLata] = useState(null);
    const [blad, ustawBlad] = useState(false);

    // pobranie lat z wymiaru czasu przy otwarciu strony
    useEffect(() => {
        let aktywny = true;
        pobierzCzas()
            .then(dane => {
                if (aktywny) ustawLata((dane.lata ?? []).map(String));
            })
            .catch(() => {
                if (aktywny) ustawBlad(true);
            });

        return () => { aktywny = false; };
    }, []);

    // zapis wyboru w adresie pozwala odswiezyc strone bez utraty filtra
    function zmienRok(event) {
        const wybrany = event.target.value;
        const nowe = new URLSearchParams(parametry);
        if (wybrany) nowe.set("rok", wybrany);
        else nowe.delete("rok");
        ustawParametry(nowe);
    }

    if (!lata && !blad) return <LinearProgress />;

    const opcje = lata ?? [];
    const nieznany = rok !== "" && !opcje.includes(rok);
    const poprawny = !nieznany || (blad && /^\d{4}$/.test(rok));

    return (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "minmax(0, 1fr)" }}>
            <TextField
                select
                label="Rok pomiaru"
                value={rok}
                size="small"
                onChange={zmienRok}
                slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}
                sx={{ justifySelf: "end", width: { xs: "100%", sm: 210 } }}
            >
                <MenuItem value="">Wszystkie lata</MenuItem>
                {nieznany && <MenuItem disabled value={rok}>{rok}</MenuItem>}
                {opcje.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
            </TextField>
            {blad && <Alert severity="warning">Nie udało się pobrać listy lat.</Alert>}

            {/* przekazanie wybranego roku do widoku */}
            {poprawny ? children(rok) : (
                <Alert severity="info">Tego roku nie ma w bazie. Wybierz inny okres.</Alert>
            )}
        </Box>
    );
}
