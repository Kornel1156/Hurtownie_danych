SELECT r.gatunek, ROUND(AVG(p.wartosc_azotu), 2) AS "Azot", ROUND(AVG(p.wartosc_fosforu), 2) AS "Fosfor", ROUND(AVG(p.wartosc_potasu), 2) AS "Potas"
FROM pomiar_srodowiskowy p
JOIN czas c ON c.id_czasu = p.id_czasu
JOIN strefa_uprawy s ON s.id_strefy = p.id_strefy
JOIN obiekt_pomiarowy o ON o.id_obiektu = s.id_obiektu
JOIN roslina r ON r.id_rosliny = s.id_rosliny
WHERE TRUE
[[AND c.rok = {{rok}}]]
[[AND c.miesiac = {{miesiac}}]]
[[AND o.typ_obiektu = {{typ_obiektu}}]]
[[AND o.wojewodztwo = {{wojewodztwo}}]]
GROUP BY 1 ORDER BY 1
