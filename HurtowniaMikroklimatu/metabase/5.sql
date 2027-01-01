SELECT DATE_TRUNC('month', c.pelna_data)::date AS okres,
    ROUND(AVG(p.wartosc_temperatura_powietrza_c) FILTER (WHERE o.typ_obiektu = 'SZKLARNIA'), 2) AS "Szklarnia" ,
    ROUND(AVG(p.wartosc_temperatura_powietrza_c) FILTER (WHERE o.typ_obiektu = 'GRUNT_ROLNY'), 2) AS "Grunt rolny" ,
    ROUND(AVG(p.wartosc_temperatura_powietrza_c) FILTER (WHERE o.typ_obiektu = 'OBSZAR_LESNY'), 2) AS "Obszar leśny" 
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
