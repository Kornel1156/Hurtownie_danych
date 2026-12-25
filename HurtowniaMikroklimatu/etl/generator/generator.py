import math
import random
from calendar import isleap
from datetime import datetime, timedelta
from pathlib import Path
from typing import NamedTuple

import pandas as pd
from faker import Faker


# dane syntetyczne do analiz a nie odtworzenie historycznej pogody
ZIARNO = 42
POCZATEK = datetime(2024, 1, 1)
KONIEC = datetime(2026, 1, 1)
OBIEKTY_NA_TYP = 4
TYPY_OBIEKTOW = ["SZKLARNIA", "GRUNT_ROLNY", "OBSZAR_LESNY"]
STREFY_NA_OBIEKT = 5
KATALOG_CSV = Path(__file__).resolve().parents[2] / "data" / "csv"

fake = Faker("pl_PL")


# przebieg roku i doby we wspolnym czasie umownym dla wszystkich obiektow
def cykle(data, godzina):
    dzien = data.timetuple().tm_yday
    dni_w_roku = 366 if isleap(data.year) else 365

    # najdluzszy dzien wypada w czerwcu a najcieplejszy okres w lipcu
    sezon = math.cos(math.tau * (dzien - 201) / dni_w_roku)
    lato = math.cos(math.tau * (dzien - 172) / dni_w_roku)
    dlugosc_dnia = 12.2 + 4.2 * lato
    poludnie = 12.25 + 0.45 * lato
    wschod = poludnie - dlugosc_dnia / 2

    # poza godzinami swiatla dziennego nie ma promieniowania slonecznego
    postep = (godzina - wschod) / dlugosc_dnia
    slonce = math.sin(math.pi * postep) if 0 < postep < 1 else 0

    # minimum nad ranem i maksimum kilka godzin po poludniu
    od_wschodu = (godzina - wschod) % 24
    do_maksimum = poludnie + 2.5 - wschod
    if od_wschodu < do_maksimum:
        doba = -math.cos(math.pi * od_wschodu / do_maksimum)
    else:
        doba = math.cos(math.pi * (od_wschodu - do_maksimum) / (24 - do_maksimum))

    return sezon, doba, slonce * (0.64 + 0.36 * lato)


# zapis tabel wymiarow zgodnie z kolejnoscia kolumn w bazie
def zapisz_tabele(nazwa, dane):
    tabela = pd.DataFrame(dane)
    tabela.to_csv(KATALOG_CSV / f"{nazwa}.csv", index=False, encoding="utf-8")
    print(f"{nazwa} - liczba rekordow: {len(tabela)}")
    return tabela


# jeden rekord na kazda godzine
def generuj_czas():
    dane = []
    data = POCZATEK
    while data < KONIEC:
        _, _, slonce = cykle(data.date(), data.hour)
        dane.append({
            "ID_CZASU": len(dane) + 1,
            "PELNA_DATA": data.date(),
            "ROK": data.year,
            "KWARTAL": (data.month - 1) // 3 + 1,
            "MIESIAC": data.month,
            "DZIEN": data.day,
            "GODZINA": data.hour,
            "PORA_DNIA": "DZIEŃ" if slonce > 0 else "NOC"
        })
        data += timedelta(hours=1)

    return zapisz_tabele("CZAS", dane)


# generowanie danych tabeli czujnik
def generuj_czujniki():
    dane = []

    # liczba czujnikow
    liczba_czujnikow = len(TYPY_OBIEKTOW) * OBIEKTY_NA_TYP * STREFY_NA_OBIEKT

    # generowanie kolejnych czujnikow
    for i in range(1, liczba_czujnikow + 1):
        dane.append({
            "ID_CZUJNIKA": i,
            "KOD_SERYJNY": fake.unique.bothify(text="SN-####-????"),
            "MODEL": fake.bothify(text="ENV-####"),
            "PRODUCENT": random.choice(["Bosch", "Sensirion", "Seeed Studio"]),
            "TYP_CZUJNIKA": "WIELOPARAMETROWY",
            "DATA_KALIBRACJI": fake.date_between(
                start_date=datetime(2023, 1, 1),
                end_date=datetime(2023, 12, 31)
            )
        })

    return zapisz_tabele("CZUJNIK", dane)


# generowanie danych tabeli obiekt pomiarowy
def generuj_obiekty():
    dane = []

    # dostepne typy obiektow
    typy = TYPY_OBIEKTOW * OBIEKTY_NA_TYP

    # losowe rozmieszczenie typow przy zachowaniu rownego podzialu
    random.shuffle(typy)

    # miasta i odpowiadajace im wojewodztwa
    lokalizacje = [
        ("Rzeszów", "podkarpackie"),
        ("Kraków", "małopolskie"),
        ("Lublin", "lubelskie"),
        ("Warszawa", "mazowieckie"),
        ("Kielce", "świętokrzyskie"),
        ("Poznań", "wielkopolskie"),
        ("Wrocław", "dolnośląskie")
    ]

    # generowanie kolejnych obiektow
    for i, typ in enumerate(typy, start=1):
        miasto, wojewodztwo = random.choice(lokalizacje)

        dane.append({
            "ID_OBIEKTU": i,
            "NAZWA_KOMPLEKSU": fake.company(),
            "MIASTO": miasto,
            "WOJEWODZTWO": wojewodztwo,
            "TYP_OBIEKTU": typ
        })

    return zapisz_tabele("OBIEKT_POMIAROWY", dane)


# generowanie danych tabeli roslina
def generuj_rosliny():

    # gatunki odmiany i optymalne warunki
    rosliny = [
        ("Pomidor", "Malinowy", 24, 800, 6.0, 2500, 65),
        ("Pomidor", "Roma", 23, 800, 6.2, 2300, 65),
        ("Ogórek", "Śremski", 25, 800, 6.0, 2200, 80),
        ("Papryka", "California Wonder", 24, 800, 6.5, 2000, 70),
        ("Sałata", "Królowa Majowych", 18, 600, 6.0, 1400, 70),
        ("Truskawka", "Honeoye", 21, 600, 5.8, 1500, 65),
        ("Ziemniak", "Irga", 18, 420, 5.5, 1800, 65),
        ("Pszenica", "Arkadia", 20, 420, 6.5, 1500, 60),
        ("Kukurydza", "Ambrosini", 25, 420, 6.5, 1800, 65),
        ("Marchew", "Nantes", 19, 420, 6.5, 1500, 65),
        ("Sosna", "Zwyczajna", 18, 420, 5.0, 500, 60),
        ("Świerk", "Pospolity", 16, 420, 5.5, 600, 70),
        ("Dąb", "Szypułkowy", 20, 420, 6.0, 800, 65),
        ("Brzoza", "Brodawkowata", 18, 420, 5.5, 700, 60),
        ("Buk", "Zwyczajny", 18, 420, 6.0, 800, 70)
    ]

    dane = []

    # generowanie kolejnych rekordow
    for i, roslina in enumerate(rosliny, start=1):
        dane.append({
            "ID_ROSLINY": i,
            "GATUNEK": roslina[0],
            "ODMIANA": roslina[1],
            "OPTYMALNA_TEMPERATURA_C": roslina[2],
            "OPTYMALNE_CO2": roslina[3],
            "OPTYMALNE_PH": roslina[4],
            "OPTYMALNE_EC": roslina[5],
            "OPTYMALNA_WILGOTNOSC": roslina[6]
        })

    return zapisz_tabele("ROSLINA", dane)


# generowanie danych tabeli strefa uprawy
def generuj_strefy(obiekty, rosliny):
    dane = []
    id_strefy = 1

    # generowanie stref dla kazdego obiektu
    for _, obiekt in obiekty.iterrows():

        # dopasowanie roslin do typu obiektu
        if obiekt["TYP_OBIEKTU"] == "SZKLARNIA":
            dostepne_rosliny = rosliny.iloc[0:6]
            powierzchnia = (50, 500)

        elif obiekt["TYP_OBIEKTU"] == "GRUNT_ROLNY":
            dostepne_rosliny = rosliny.iloc[6:10]
            powierzchnia = (1000, 10000)

        else:
            dostepne_rosliny = rosliny.iloc[10:15]
            powierzchnia = (5000, 50000)

        # generowanie stref w obiekcie
        for i in range(1, STREFY_NA_OBIEKT + 1):
            dane.append({
                "ID_STREFY": id_strefy,
                "ID_OBIEKTU": obiekt["ID_OBIEKTU"],
                "ID_ROSLINY": random.choice(
                    dostepne_rosliny["ID_ROSLINY"].tolist()
                ),
                "NUMER_NAWY": f"STREFA-{i}",
                "POWIERZCHNIA_M2": round(
                    random.uniform(*powierzchnia), 2
                )
            })

            id_strefy += 1

    return zapisz_tabele("STREFA_UPRAWY", dane)


# ograniczenie wyniku do wskazanego przedzialu
def ogranicz(wartosc, minimum, maksimum):
    return max(minimum, min(maksimum, wartosc))


# dane pomocnicze dla jednej godziny bez dodatkowej tabeli w bazie
class Pogoda(NamedTuple):
    id_czasu: int
    sezon: float
    doba: float
    tlo: float
    zmiana_dobowa: float
    slonce: float
    wilgotnosc: float
    opad: float


# wspolne ocieplenia i ochlodzenia trwajace po kilka dni
def generuj_fronty(czas):
    los = random.Random(ZIARNO + 100)
    fronty = []
    odchylenie = 0.0
    for t in czas.itertuples(index=False):
        sezon, doba, slonce = cykle(t.PELNA_DATA, t.GODZINA)
        odchylenie = 0.99 * odchylenie + los.gauss(0, 0.44)
        fronty.append((t.ID_CZASU, sezon, doba, slonce, odchylenie))
    return fronty


# obiekty w tym samym miescie dostaja taka sama pogode zewnetrzna
def generuj_pogode(miasto, fronty):
    los = random.Random(f"{ZIARNO}-{miasto}")
    lokalna_roznica = los.uniform(-0.6, 0.6)
    zmiana = 0.0
    chmury = 0.5
    godziny_opadu = 0
    wilgotnosc = None
    pogoda = []

    for id_czasu, sezon, doba, slonce, front in fronty:
        # temperatura i zachmurzenie zmieniaja sie stopniowo
        zmiana = 0.98 * zmiana + los.gauss(0, 0.28)
        chmury += 0.06 * (0.54 - 0.10 * sezon - chmury) + los.gauss(0, 0.10)
        chmury = ogranicz(chmury, 0, 1)

        # opad w milimetrach na godzine
        if godziny_opadu == 0 and chmury > 0.72 and los.random() < 0.06:
            godziny_opadu = los.randint(1, 5)
        opad = 0.0
        if godziny_opadu > 0:
            opad = los.uniform(0.3, 2.8) * (1 + 0.35 * sezon)
            chmury = max(chmury, 0.80)
            godziny_opadu -= 1

        # na otwartym polu sloneczny dzien daje wieksza amplitude temperatury
        tlo = 9.4 + 10.6 * sezon + front + zmiana + lokalna_roznica
        amplituda = (5.3 + 1.65 * sezon) * (1 - 0.60 * chmury)
        promienie = slonce * (1 - 0.88 * chmury)
        cel_wilgotnosci = (
            75 - 8 * sezon + 17 * (chmury - 0.5)
            - 2.8 * amplituda * doba - 0.9 * (front + zmiana)
        )
        if opad > 0:
            cel_wilgotnosci = max(cel_wilgotnosci, 88 + los.uniform(0, 9))

        # po deszczu wilgotnosc powoli wraca do typowego poziomu
        if wilgotnosc is None:
            wilgotnosc = cel_wilgotnosci
        wilgotnosc += 0.48 * (cel_wilgotnosci - wilgotnosc)
        wilgotnosc = ogranicz(wilgotnosc, 0, 100)

        pogoda.append(Pogoda(
            id_czasu, sezon, doba, tlo, amplituda * doba,
            promienie, wilgotnosc, opad
        ))

    return pogoda


# model temperatury powietrza w stopniach celsjusza i wilgotnosci w procentach
# swiatlo wyrazamy w luksach a stezenie dwutlenku wegla w ppm
def mikroklimat(strefa, p, przepuszczalnosc):
    na_polu = p.tlo + p.zmiana_dobowa
    swiatlo = 95000 * p.slonce * przepuszczalnosc
    aktywnosc = min(1.0, p.slonce * 3)
    okres_wzrostu = (1 + p.sezon) / 2

    if strefa.TYP_OBIEKTU == "SZKLARNIA":
        # ogrzewanie i wentylacja utrzymuja temperature blisko potrzeb rosliny
        cel = strefa.OPTYMALNA_TEMPERATURA_C
        temperatura = cel - 2 + 2.3 * p.doba + 0.10 * (na_polu - 10) + 2 * p.slonce
        wilgotnosc = strefa.OPTYMALNA_WILGOTNOSC + 2 - 1.9 * (temperatura - cel + 2)

        # dodatkowy dwutlenek wegla w dzien czesciowo uchodzi przy wietrzeniu
        wentylacja = ogranicz((temperatura - cel - 1) / 8, 0, 0.8)
        co2 = 455 + (strefa.OPTYMALNE_CO2 - 455) * aktywnosc * (1 - wentylacja)

    elif strefa.TYP_OBIEKTU == "OBSZAR_LESNY":
        # korony drzew ograniczaja nagrzewanie w dzien i wychladzanie w nocy
        cien = 1.8 * okres_wzrostu + 0.7 * p.slonce
        temperatura = p.tlo + 0.52 * p.zmiana_dobowa + 0.55 - cien
        wilgotnosc = p.wilgotnosc + 4 + 2.0 * (na_polu - temperatura)
        co2 = 435 + okres_wzrostu * (48 - 57 * aktywnosc)

        # drzewa lisciaste przepuszczaja zima wiecej swiatla
        if strefa.GATUNEK not in ("Sosna", "Świerk"):
            swiatlo += 95000 * p.slonce * 0.32 * (1 - okres_wzrostu)

    else:
        # otwarte pole jest wystawione na bezposrednie dzialanie pogody
        temperatura = na_polu
        wilgotnosc = p.wilgotnosc
        co2 = 429 + okres_wzrostu * (20 - 29 * aktywnosc)

    return temperatura, wilgotnosc, swiatlo, co2


# parametry przykladowych stref i podlozy
class Profil(NamedTuple):
    przepuszczalnosc: float
    czas_reakcji_gruntu: float
    pojemnosc_wodna: float
    azot: float
    fosfor: float
    potas: float


# kolejnosc pol zgodna z definicja profilu
PROFILE = {
    "SZKLARNIA": Profil(0.72, 12, 50, 105, 46, 195),
    "GRUNT_ROLNY": Profil(1.00, 16, 31, 62, 27, 135),
    "OBSZAR_LESNY": Profil(0.12, 28, 38, 27, 12, 72)
}


# zmiany wilgotnosci objetosciowej gruntu w warstwie o grubosci dwudziestu cm
def bilans_wody(p, typ, temperatura, wilgoc, pojemnosc, snieg):
    if typ == "SZKLARNIA":
        # podlewanie suchego podloza w ciagu dnia
        woda = 5.0 if p.slonce > 0 and wilgoc < pojemnosc - 6 else 0.0
    else:
        # opad podczas mrozu trafia do gruntu dopiero po odwilzy
        if temperatura <= 0:
            snieg += p.opad
            woda = 0.0
        else:
            topnienie = min(snieg, 0.14 * temperatura)
            snieg -= topnienie
            woda = p.opad + topnienie
        if typ == "OBSZAR_LESNY":
            woda *= 0.82

    # cieplo i swiatlo zwiekszaja ubytek wody a nadmiar odplywa
    cieplo = ogranicz(temperatura / 25, 0, 1.5)
    ubytek = 0.015 + 0.03 * cieplo + (0.08 + 0.35 * cieplo) * p.slonce
    if typ == "OBSZAR_LESNY":
        ubytek *= 0.68
    ubytek *= ogranicz((wilgoc - 7) / 12, 0, 1)
    odplyw = max(0, wilgoc - pojemnosc) * 0.16

    # jeden milimetr wody w tej warstwie to pol punktu procentowego
    wilgoc += 0.5 * (woda - ubytek) - odplyw
    return ogranicz(wilgoc, 0, pojemnosc + 12), snieg


# symulacja kolejnych godzin w jednej strefie
def pomiary_strefy(strefa, pogoda):
    los = random.Random(ZIARNO + 1000 + strefa.ID_STREFY)
    typ = strefa.TYP_OBIEKTU
    profil = PROFILE[typ]

    # stale roznice miedzy stanowiskami w obrebie obiektu
    przesuniecie = los.uniform(-0.7, 0.7)
    przepuszczalnosc = profil.przepuszczalnosc * los.uniform(0.87, 1.0)
    pojemnosc = profil.pojemnosc_wodna + los.uniform(-3, 3)
    wilgoc = pojemnosc - los.uniform(1, 4)
    snieg = 0.0
    grunt = None
    co2 = None

    # przykladowe poziomy skladnikow w mg/kg i przewodnosc w mikrosimensach na cm
    ph_bazowe = strefa.OPTYMALNE_PH + los.uniform(-0.35, 0.35)
    ec_bazowe = strefa.OPTYMALNE_EC * los.uniform(0.84, 1.12)
    azot = profil.azot * los.uniform(0.75, 1.25)
    fosfor = profil.fosfor * los.uniform(0.75, 1.25)
    potas = profil.potas * los.uniform(0.75, 1.25)
    zmiana_ph = 0.0
    zasobnosc = 1.0

    for p in pogoda:
        temperatura, wilgotnosc, swiatlo, cel_co2 = mikroklimat(strefa, p, przepuszczalnosc)
        temperatura += przesuniecie
        wilgotnosc -= 1.8 * przesuniecie

        # stezenie dwutlenku wegla zmienia sie stopniowo po zmianie oswietlenia
        if co2 is None:
            co2 = cel_co2
        co2 += 0.54 * (cel_co2 - co2)

        # grunt reaguje na zmiany powietrza z opoznieniem
        cel_gruntu = temperatura + swiatlo / 30000
        if typ != "SZKLARNIA" and cel_gruntu < 0:
            cel_gruntu *= 0.45
        if grunt is None:
            grunt = cel_gruntu
        grunt += (cel_gruntu - grunt) / profil.czas_reakcji_gruntu
        wilgoc, snieg = bilans_wody(p, typ, temperatura, wilgoc, pojemnosc, snieg)

        # odczyn i zasobnosc zmieniaja sie powoli wokol poziomu danej strefy
        zmiana_ph = 0.998 * zmiana_ph + los.gauss(0, 0.004)
        zasobnosc += 0.002 * (1 - zasobnosc) + los.gauss(0, 0.003)
        korekta_sezonowa = 0.04 * p.sezon if typ != "SZKLARNIA" else 0
        skladniki = zasobnosc - korekta_sezonowa

        # przewodnosc zalezy od uwilgotnienia i zawartosci skladnikow
        ec = ec_bazowe * skladniki * (0.75 + 0.25 * wilgoc / pojemnosc)

        # niewielki szum czujnika dodajemy tylko do odczytu
        yield {
            "ID_CZASU": p.id_czasu,
            "WARTOSC_CO2": co2 + los.uniform(-6, 6),
            "WARTOSC_PH": ogranicz(ph_bazowe + zmiana_ph + los.uniform(-0.015, 0.015), 0, 14),
            "WARTOSC_EC": max(0, ec * los.uniform(0.995, 1.005)),
            "WARTOSC_WILGOTNOSC_POWIETRZA": ogranicz(wilgotnosc + los.uniform(-1, 1), 0, 100),
            "WARTOSC_WILGOTNOSC_GRUNTU": ogranicz(wilgoc + los.uniform(-0.2, 0.2), 0, 100),
            "WARTOSC_TEMPERATURA_GRUNTU_C": ogranicz(grunt + los.uniform(-0.07, 0.07), -50, 80),
            "WARTOSC_TEMPERATURA_POWIETRZA_C": ogranicz(temperatura + los.uniform(-0.2, 0.2), -50, 80),
            "WARTOSC_NATEZENIA_SWIATLA_LUX": swiatlo * los.uniform(0.98, 1.02),
            "WARTOSC_AZOTU": max(0, azot * skladniki + los.uniform(-0.6, 0.6)),
            "WARTOSC_FOSFORU": max(0, fosfor * (0.6 + 0.4 * skladniki) + los.uniform(-0.2, 0.2)),
            "WARTOSC_POTASU": max(0, potas * (0.3 + 0.7 * skladniki) + los.uniform(-0.9, 0.9))
        }


# zapis po jednej strefie aby nie trzymac miliona pomiarow w pamieci
def generuj_pomiary(czas, czujniki, obiekty, rosliny, strefy):
    if len(czujniki) != len(strefy):
        raise ValueError("Kazda strefa musi miec jeden czujnik")

    strefy = strefy.merge(obiekty, on="ID_OBIEKTU", validate="many_to_one")
    strefy = strefy.merge(rosliny, on="ID_ROSLINY", validate="many_to_one")
    strefy = strefy.sort_values("ID_STREFY")

    fronty = generuj_fronty(czas)
    pogoda = {miasto: generuj_pogode(miasto, fronty) for miasto in obiekty["MIASTO"].unique()}
    plik = KATALOG_CSV / "POMIAR_SRODOWISKOWY.csv"
    tymczasowy = plik.with_suffix(".csv.tmp")
    liczba = 0

    for i, strefa in enumerate(strefy.itertuples(index=False)):
        dane = pd.DataFrame(pomiary_strefy(strefa, pogoda[strefa.MIASTO])).round(2)

        # kolejnosc kolumn musi pasowac do importu przez copy
        dane.insert(0, "ID_POMIARU", range(liczba + 1, liczba + len(dane) + 1))
        dane.insert(2, "ID_STREFY", strefa.ID_STREFY)
        dane.insert(3, "ID_CZUJNIKA", czujniki.iloc[i]["ID_CZUJNIKA"])
        dane.to_csv(
            tymczasowy, mode="w" if i == 0 else "a", header=(i == 0),
            index=False, encoding="utf-8"
        )
        liczba += len(dane)
        print(f"Wygenerowano strefe {i + 1}/{len(strefy)}")

    # podmiana glownego pliku dopiero po zapisaniu wszystkich stref
    tymczasowy.replace(plik)
    print("POMIAR_SRODOWISKOWY - liczba rekordow:", liczba)


def main():
    # stale ziarno pozwala odtworzyc symulacje
    random.seed(ZIARNO)
    fake.seed_instance(ZIARNO)
    fake.unique.clear()
    KATALOG_CSV.mkdir(parents=True, exist_ok=True)

    czas = generuj_czas()
    czujniki = generuj_czujniki()
    obiekty = generuj_obiekty()
    rosliny = generuj_rosliny()
    strefy = generuj_strefy(obiekty, rosliny)
    generuj_pomiary(czas, czujniki, obiekty, rosliny, strefy)


if __name__ == "__main__":
    main()
