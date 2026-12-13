/*

• CUBE = wszystkie kombinacje (każdy z każdym + wszystkie podsumowania po drodze + suma całkowita).

GROUP BY CUBE (rok, region, produkt)

Powstaną grupowania:
- (rok, region, produkt) – pełne szczegóły,
- (rok, region) – podsumowanie według roku i regionu,
- (rok, produkt) – podsumowanie według roku i produktu,
- (region, produkt) – podsumowanie według regionu i produktu,
- (rok) – tylko rok,
- (region) – tylko region,
- (produkt) – tylko produkt,
- () – suma całkowita.


• ROLLUP = zwijanie hierarchii wierszami (od najbardziej szczegółowego poziomu w górę, aż do sumy całkowitej).
ROLLUP skupia się na pierwszej kolumnie od lewej, która stanowi najwyższy poziom hierarchii.

GROUP BY ROLLUP (rok, region, produkt)

Powstaną grupowania:
- (rok, region, produkt) – pełne szczegóły,
- (rok, region) – podsumowanie regionów,
- (rok) – podsumowanie roku,
- () – suma całkowita.


GROUPING SETS to klauzula wewnątrz GROUP BY, która pozwala ręcznie i dokładnie wskazać,
jakie konkretne kombinacje grupowania baza danych ma policzyć – bez generowania niechcianych wierszy.

Możesz traktować ROLLUP i CUBE jako gotowe „szablony”, a GROUPING SETS jako tryb ręczny, 
w którym sam wybierasz klocki.

*/




-- 1. Podaj liczbę klientów z poszczególnych miast


-- select miasto , count(*) as klienci 
-- from KLIENCI group by miasto ;


-- 2.	Wypisać liczbę modeli poszczególnych marek, które są sprzedawane, 
-- ale tylko dla marek nie japońskich (bez Mazda i Toyota).

-- select count(marka) , marka from produkty as p 
-- where p.marka != 'Mazda' and p.marka != 'Toyota'
-- group by marka; 


-- 3. Wypisać obroty w poszczególnych latach w milionach. 
-- select SUM(tr.cena) / 1000000 as obrot , rok  from transakcje as tr 
-- join daty as d on d.id_data = tr.id_data
-- group by d.rok;

-- 4. Podaj obroty poszczególnych sklepów w milionach. 
-- select SUM(tr.cena) / 1000000 as obrot , s.id_sklep   from transakcje as tr 
-- join sklepy as s on s.id_sklep = tr.id_sklep
-- group by s.id_sklep;


-- 5. Podaj liczbę sprzedanych samochodów w poszczególnych sklepach z regionu wschodniego i centralnego. 
-- select count(tr.id_trans) as sprzedane_samochody , s.id_sklep from sklepy as s  
-- join transakcje as tr on tr.id_sklep = s.id_sklep
-- where s.region in ('wschodni','centralny')  
-- group by s.id_sklep;



-- 6.	Podaj liczbę sprzedanych samochodów w poszczególnych sklepach z regionu 
-- wschodniego i centralnego wraz z liczbą sprzedanych samochodów w całości tych regionów. 
-- select count(tr.id_trans) as sprzedane_samochody , s.id_sklep , s.region from sklepy as s  
-- join transakcje as tr on tr.id_sklep = s.id_sklep
-- where s.region in ('wschodni','centralny')  
-- group by rollup( s.region , s.id_sklep );


-- 7.	Podaj liczbę sprzedanych samochodów poszczególnych marek.
-- select count(tr.id_trans) as sprzedane_samochody , marka from transakcje as tr
-- join produkty as p on p.id_produkt = tr.id_produkt 
-- group by p.marka;



-- 8. Podaj liczbę sprzedanych samochodów poszczególnych marek bez marek japońskich: (Mazda i Toyota). 
-- select count(t.id_trans) as sprzedane , p.marka as marka  
-- from transakcje as t 
-- join produkty as p on p.id_produkt = t.id_produkt
-- where p.marka not in('Mazda' , 'Toyota')
-- group by p.marka;

-- 9. Podaj liczbę transakcji dla miast z których pochodzą klienci.
-- select count(t.id_trans) as transakcje , k.miasto as miasto from klienci as k
-- join transakcje as t on t.id_klient = k.id_klient
-- group by k.miasto;


-- 10. Podaj sumaryczne obroty w regionach w milionach
-- select sum(t.cena) / 1000000.0 as obroty , s.region from transakcje as t 
-- join sklepy as s on s.id_sklep = t.id_sklep
-- group by s.region;

-- 11. Podaj sumaryczne obroty sklepów w Rzeszowie i w Krakowie w poszczególnych latach (w milionach).
-- select sum(t.cena) / 1000000.0 as obroty , d.rok from transakcje as t
-- join daty as d on d.id_data = t.id_data
-- join sklepy as s on s.id_sklep = t.id_sklep
-- where s.miasto in('Rzeszow', 'Krakow')
-- group by d.rok;


-- 12. Podaj sumaryczne obroty sklepów w Rzeszowie i w Krakowie w poszczególnych 
-- latach wraz z podaniem obrotów sumarycznych w obydwu sklepach (w milionach). 

-- select sum(t.cena) / 1000000.0 as obroty , d.rok , s.miasto from transakcje as t
-- join daty as d on d.id_data = t.id_data
-- join sklepy as s on s.id_sklep = t.id_sklep
-- where s.miasto in('Rzeszow', 'Krakow')
-- group by rollup(s.miasto , d.rok);

-- 13. Podaj sumaryczne obroty sklepów w Rzeszowie i w Krakowie w poszczególnych
-- latach wraz z podaniem obrotów sumarycznych we wszystkich latach i za cały okres (w milionach). 

-- select sum(t.cena) / 1000000.0 as obroty , d.rok , s.miasto from transakcje as t
-- join daty as d on d.id_data = t.id_data
-- join sklepy as s on s.id_sklep = t.id_sklep
-- where s.miasto in('Rzeszow', 'Krakow')
-- GROUP BY GROUPING SETS (
--     (s.miasto, d.rok),  -- 1. obroty każdego sklepu w każdym roku
--     (d.rok),            -- 2. suma dla każdego roku łącznie
--     ()                  -- 3. suma całkowita (pusty nawias)
-- );

-- 14. Podaj sumaryczne obroty sklepów w Rzeszowie i w Krakowie w poszczególnych 
-- latach wraz z podaniem obrotów sumarycznych we wszystkich latach, za cały okres i
-- osobno w obydwu sklepach (w milionach).
select sum(t.cena) / 1000000.0 as obroty , d.rok , s.miasto from transakcje as t
join daty as d on d.id_data = t.id_data
join sklepy as s on s.id_sklep = t.id_sklep
where s.miasto in('Rzeszow', 'Krakow')
group by cube(s.miasto , d.rok);



