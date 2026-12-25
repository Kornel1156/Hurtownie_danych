import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import UkladGlowny from "./layouts/UkladGlowny";

import Pulpit from "./pages/Pulpit";
import Pomiary from "./pages/Pomiary";
import Czujniki from "./pages/Czujniki";
import Obiekty from "./pages/Obiekty";
import Strefy from "./pages/Strefy";
import Rosliny from "./pages/Rosliny";
import Analizy from "./pages/Analizy";
import Raporty from "./pages/Raporty";
import Metabase from "./pages/Metabase";

// glowny komponent aplikacji
export default function App() {
    return (

        // obsluga nawigacji za pomoca adresow url
        <BrowserRouter>

            {/* konfiguracja dostepnych sciezek */}
            <Routes>

                {/* wspolny uklad wszystkich podstron */}
                <Route path="/" element={<UkladGlowny />}>

                    {/* domyslny widok aplikacji */}
                    <Route index element={<Pulpit />} />

                    {/* widok pomiarow */}
                    <Route path="pomiary" element={<Pomiary />} />

                    {/* widok czujnikow */}
                    <Route path="czujniki" element={<Czujniki />} />

                    {/* widok obiektow */}
                    <Route path="obiekty" element={<Obiekty />} />

                    {/* widok stref uprawy */}
                    <Route path="strefy" element={<Strefy />} />

                    {/* widok roslin */}
                    <Route path="rosliny" element={<Rosliny />} />

                    {/* widok analiz olap */}
                    <Route path="analizy" element={<Analizy />} />

                    {/* widok raportow */}
                    <Route path="raporty" element={<Raporty />} />

                    {/* widok metabase */}
                    <Route path="metabase" element={<Metabase />} />

                    {/* przekierowanie nieznanych adresow na pulpit */}
                    <Route path="*" element={<Navigate to="/" replace />} />

                </Route>

            </Routes>

        </BrowserRouter>
    );
}