SELECT CASE o.typ_obiektu
    WHEN 'SZKLARNIA' THEN 'Szklarnia'
    WHEN 'GRUNT_ROLNY' THEN 'Grunt rolny'
    WHEN 'OBSZAR_LESNY' THEN 'Obszar leśny'
END AS obiekt, ROUND(AVG(p.wartosc_temperatura_gruntu_c), 2) AS "Temperatura (°C)", ROUND(AVG(p.wartosc_wilgotnosc_gruntu), 2) AS "Wilgotność (%)", ROUND(AVG(p.wartosc_ph), 2) AS "pH", ROUND(AVG(p.wartosc_ec), 2) AS "EC"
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
