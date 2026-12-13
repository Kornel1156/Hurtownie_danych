
-- Zadania na grupowanie wierszy z trzech tabel

-- 15. Podaj liczbę sprzedanych samochodów dla marek w poszczególnych latach, ale tylko dla marek
-- niemieckich: VW,Opel, BMW, Audi.

-- select count(t.id_trans) as "liczba_sprzedanych" , p.marka , d.rok  from transakcje as t 
-- join produkty as p on t.id_produkt = p.id_produkt
-- join daty as d on d.id_data = t.id_data
-- where m.marka in ('VW', 'Opel', 'BMW', 'Audi')
-- group by rollup(p.marka , d.rok)
-- order by d.rok;

-- (m.marka, d.rok) – liczba sprzedanych aut danej marki w danym roku (np. Audi w 2023).
-- (m.marka) – podsumowanie dla marki ze wszystkich lat łącznie (np. wszystkie sprzedane Audi razem).
-- () – suma całkowita dla wszystkich czterech niemieckich marek ze wszystkich lat.


-- 16. Podaj liczbę sprzedanych samochodów marki VW w Rzeszowie, w Krakowie i w Warszawie dla
-- poszczególnych modeli.
-- select count(t.id_trans) , p.marka , p.model , s.miasto from transakcje as t
-- join produkty as p on p.id_produkt = t.id_produkt
-- join sklepy as s on s.id_sklep = t.id_sklep
-- where s.miasto in ('Krakow' , 'Warszawa' , 'Rzeszow') and p.marka = 'VW'
-- group by p.marka , cube(s.miasto , p.model);




-- Zadania na grupowanie wierszy z czterech tabel

-- 17. Podaj liczbę sprzedanych samochodów marki VW w Rzeszowie i w Krakowie dla poszczególnych
-- modeli w poszczególnych latach.
-- select count(t.id_trans) , d.rok , p.marka , p.model , s.miasto from transakcje as t
-- join produkty as p on p.id_produkt = t.id_produkt
-- join sklepy as s on s.id_sklep = t.id_sklep
-- join daty as d on d.id_data = t.id_data
-- where s.miasto in ('Krakow' , 'Rzeszow') and p.marka = 'VW'
-- group by p.marka , rollup(s.miasto, p.model, d.rok);

/*
group by p.marka - to bedzie stałe 
rollup(s.miasto, p.model, d.rok); - czesc hierarhiczna
Podaj liczbę sprzedanych samochodów 
marki VW (1) 
w Rzeszowie i w Krakowie (2) 
dla poszczególnych modeli (3) 
w poszczególnych latach (4)."
*/



-- 18. Podaj liczbę sprzedanych samochodów marki VW w Rzeszowie i w Krakowie dla poszczególnych
-- modeli w poszczególnych latach, wraz z podaniem sumarycznej liczby sprzedanych samochodów
-- dla poszczególnych miast.
-- select count(t.id_trans) , d.rok , p.marka , p.model , s.miasto from transakcje as t
-- join produkty as p on p.id_produkt = t.id_produkt
-- join sklepy as s on s.id_sklep = t.id_sklep
-- join daty as d on d.id_data = t.id_data
-- where s.miasto in ('Krakow' , 'Rzeszow') and p.marka = 'VW'
-- group by p.marka , GROUPING SETS (
-- (s.miasto, p.model, d.rok),
-- (s.miasto )
-- );


-- 19. Podaj liczbę sprzedanych samochodów marki VW w Rzeszowie i w Krakowie dla poszczególnych
-- modeli w poszczególnych latach, wraz z podaniem sumarycznej liczby dla miast, dla modeli i dla
-- lat.
select count(t.id_trans) , d.rok , p.marka , p.model , s.miasto from transakcje as t
join produkty as p on p.id_produkt = t.id_produkt
join sklepy as s on s.id_sklep = t.id_sklep
join daty as d on d.id_data = t.id_data
where s.miasto in ('Krakow' , 'Rzeszow') and p.marka = 'VW'
group by p.marka , GROUPING SETS (
(s.miasto, p.model, d.rok),
(s.miasto ),
(p.model ),
(d.rok )
)
order by s.miasto , p.model , d.rok;

-- 20. Podaj liczbę sprzedanych samochodów marki VW w Rzeszowie i w Krakowie dla poszczególnych
-- modeli w poszczególnych latach, a dokładnie: liczba sprzedanych samochodów w latach, liczba
-- sprzedanych samochodów w miastach, liczba sprzedanych modeli oraz liczbę sprzedanych
-- modeli w poszczególnych latach

select count(t.id_trans) , d.rok , p.marka , p.model , s.miasto from transakcje as t
join produkty as p on p.id_produkt = t.id_produkt
join sklepy as s on s.id_sklep = t.id_sklep
join daty as d on d.id_data = t.id_data
where s.miasto in ('Krakow' , 'Rzeszow') and p.marka = 'VW'
group by p.marka , GROUPING SETS (
(s.miasto, p.model, d.rok),
(d.rok),
(s.miasto ),
(p.model ),
(p.model , d.rok )
)
order by s.miasto , p.model , d.rok;


-- Zadania na zwijanie (przejście od szczegółowych danych do bardziej ogólnych, np.
-- kwartał - >rok, sklep->region)
-- Przykład: Liczbę sprzedanych samochodów w poszczególnych kwartałach zamienić na liczbę
-- sprzedanych samochodów w poszczególnych latach.

-- SELECT ROK, KWARTAL, COUNT(*) "LICZBA SAMOCHODOW"
-- FROM DATY, TRANSAKCJE
-- WHERE DATY.ID_DATA=TRANSAKCJE.ID_DATA
-- GROUP BY ROK, KWARTAL
-- ORDER BY ROK, KWARTAL;


-- SELECT ROK, COUNT(*) "LICZBA SAMOCHODOW"
-- FROM DATY, TRANSAKCJE
-- WHERE DATY.ID_DATA=TRANSAKCJE.ID_DATA
-- GROUP BY ROK;


-- 21. Liczbę sprzedanych samochodów w poszczególnych dniach zamienić na liczbę sprzedanych
-- samochodów w poszczególnych miesiącach.

-- przed zwinieciem
-- select count(t.id_trans) as "sprzedane_samochody" , d.rok , d.miesiac , d.dzien from transakcje as t
-- join daty as d on d.id_data = t.id_data
-- group by d.rok, d.miesiac, d.dzien;

-- po zwinieciu
-- select count(t.id_trans) , d.miesiac , d.rok from transakcje as t
-- join daty as d on d.id_data = t.id_data
-- group by d.rok, d.miesiac;



-- 22. Liczbę sprzedanych samochodów w poszczególnych sklepy zamienić na liczbę sprzedanych
-- samochodów w poszczególnych regionach.

-- przed zwinieciem
-- select count(t.id_trans) as "sprzedane_samochody" , s.id_sklep ,s.region from transakcje as t
-- join sklepy as s on  s.id_sklep = t.id_sklep
-- group by s.region , s.id_sklep;

-- po zwinieciu 
-- select count(t.id_trans) as "sprzedane_samochody" ,s.region from transakcje as t
-- join sklepy as s on  s.id_sklep = t.id_sklep
-- group by s.region;


-- 23. Wysokość sprzedaży w milionach w poszczególnych sklepach zamienić na wysokość sprzedaży w
-- poszczególnych regionach.

-- przed zwinieciem
-- select round(sum(t.cena)/1000000.0 ,2) as "sprzedarz w milionach" , s.id_sklep ,s.region from transakcje as t
-- join sklepy as s on  s.id_sklep = t.id_sklep
-- group by s.region , s.id_sklep;

-- po zwinieciu 
-- select round(sum(t.cena)/1000000.0 ,2) as "sprzedarz w milionach"  ,s.region from transakcje as t
-- join sklepy as s on  s.id_sklep = t.id_sklep
-- group by s.region ;



-- 24. Liczbę klientów w poszczególnych sklepach zamienić na liczbę klientów w poszczególnych
-- regionach.

-- przed zwijka
select count(distinct t.id_klient) as "liczba_klientow_w_poszczegolnych_sklepach" , s.id_sklep ,s.region from transakcje as t
join sklepy as s on  s.id_sklep = t.id_sklep
group by s.region , s.id_sklep;

-- po zwijce
select count(distinct t.id_klient) as "liczba_klientow_w_poszczegolnych_sklepach" , s.region from transakcje as t
join sklepy as s on  s.id_sklep = t.id_sklep
group by s.region ;
