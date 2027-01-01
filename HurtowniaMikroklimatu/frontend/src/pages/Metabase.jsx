import {useEffect, useState} from "react";
import {Alert, Box, Button, LinearProgress} from "@mui/material";
import klient from "../api/klient";

const adres = "http://localhost:3000";
const numer = Number(import.meta.env.VITE_METABASE_DASHBOARD_ID || 2);
const endpoint = new URL(klient.getUri({url: "/metabase/token"}), window.location.origin).href;
let ladowanie;

// zaladuj skrypt tylko raz podczas pracy aplikacji
function zaladujMetabase() {
    if (ladowanie) return ladowanie;
    window.metabaseConfig = {
        instanceUrl: adres,
        isGuest: true,
        guestEmbedProviderUri: endpoint
    };
    ladowanie = new Promise((resolve, reject) => {
        const skrypt = document.createElement("script");
        skrypt.src = adres + "/app/embed.js";
        skrypt.onload = resolve;
        skrypt.onerror = () => {
            skrypt.remove();
            ladowanie = null;
            reject(new Error("Nie udało się połączyć z Metabase na porcie 3000."));
        };
        document.head.appendChild(skrypt);
    });
    return ladowanie;
}

export default function Metabase() {
    const [token, ustawToken] = useState("");
    const [blad, ustawBlad] = useState("");
    const [proba, ustawProbe] = useState(0);

    // pobierz pierwszy token z backendu
    useEffect(() => {
        let aktywny = true;

        async function uruchom() {
            try {
                const {data} = await klient.post("/metabase/token", {
                    entityType: "dashboard", entityId: numer
                });
                if (!data.jwt) throw new Error("Brak tokenu");
                await zaladujMetabase();
                if (aktywny) ustawToken(data.jwt);
            } catch (e) {
                if (aktywny) ustawBlad(e.response?.data?.blad || e.message || "Błąd połączenia");
            }
        }

        uruchom();
        return () => {
            aktywny = false;
        };
    }, [proba]);

    if (blad) return (
        <Alert severity="error" action={<Button onClick={() => {
            ustawBlad("");
            ustawProbe(n => n + 1);
        }}>Ponów</Button>}>{blad}</Alert>
    );
    if (!token) return <LinearProgress/>;

    // metabase wyswietla wykresy i obsluguje odswiezanie tokenu
    // metabase wyswietla wykresy i obsluguje odswiezanie tokenu
    return (
        <Box
            sx={{
                minWidth: 0,
                width: "100%",
                height: "1500px",
                "& metabase-dashboard": {
                    display: "block",
                    width: "100%",
                    height: "100%",
                },
                "& iframe": {
                    width: "100%",
                    height: "100%",
                },
            }}
        >
            <metabase-dashboard
                token={token}
                with-title="false"
                with-downloads="false"
                style={{display: "block", width: "100%", height: "100%"}}
            />
        </Box>
    );
}


