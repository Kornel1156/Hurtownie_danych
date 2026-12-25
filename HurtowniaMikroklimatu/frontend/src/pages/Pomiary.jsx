import { useEffect, useState } from "react";
import { Alert, Box, LinearProgress, Pagination } from "@mui/material";
import { pobierzPomiary } from "../api/pomiary";
import TabelaPomiarow from "../components/TabelaPomiarow";

export default function Pomiary() {
    const [strona, ustawStrone] = useState(1);
    const [wynik, ustawWynik] = useState(null);
    const [blad, ustawBlad] = useState(false);

    // przy zmianie strony pobieramy tylko kolejna partie pomiarow
    useEffect(() => {
        let aktywny = true;
        pobierzPomiary({ strona, limit: 25, sortowanie: "najnowsze" })
            .then(dane => {
                if (aktywny) ustawWynik(dane);
            })
            .catch(() => {
                if (aktywny) ustawBlad(true);
            });

        return () => { aktywny = false; };
    }, [strona]);

    if (blad) return <Alert severity="error">Nie udało się pobrać pomiarów.</Alert>;
    if (!wynik || wynik.strona !== strona) return <LinearProgress />;

    return (
        <Box>
            {/* pelna lista korzysta z tej samej tabeli co pulpit */}
            <TabelaPomiarow dane={wynik.pomiary} podglad={false} />
            {wynik.liczba_stron > 1 && (
                <Pagination
                    sx={{ mt: 2 }}
                    count={wynik.liczba_stron}
                    page={strona}
                    onChange={(_, numer) => ustawStrone(numer)}
                />
            )}
        </Box>
    );
}