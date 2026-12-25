import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({

    // obsluga aplikacji react
    plugins: [react()],

    // konfiguracja serwera deweloperskiego
    server: {

        // dostep do serwera spoza kontenera
        host: "0.0.0.0",

        // ustawienie portu aplikacji
        port: 5173,

        // automatyczne wykrywanie zmian w plikach
        watch: {
            usePolling: true
        }
    }
});