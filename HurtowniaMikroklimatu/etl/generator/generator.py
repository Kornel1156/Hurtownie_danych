from faker import Faker
import pandas as pd
import random
import math
from datetime import datetime, timedelta
from pathlib import Path

fake = Faker("pl_PL")

Faker.seed(42)
random.seed(42)
# sciezka do katalogu z plikami csv
KATALOG_CSV = Path(__file__).resolve().parents[2] / "data" / "csv"

# utworzenie katalogu jezeli nie istnieje
KATALOG_CSV.mkdir(parents=True, exist_ok=True)


# generowanie danych tabeli czasu
def generuj_czas():
    dane = []

    # zakres czasowy danych
    poczatek = datetime(2024, 1, 1)
    koniec = datetime(2026, 1, 1)

    aktualna_data = poczatek
    id_czasu = 1

    # generowanie rekordu dla kazdej godziny
    while aktualna_data < koniec:

        dane.append({
            "ID_CZASU": id_czasu,
            "PELNA_DATA": aktualna_data.date(),
            "ROK": aktualna_data.year,
            "KWARTAL": (aktualna_data.month - 1) // 3 + 1,
            "MIESIAC": aktualna_data.month,
            "DZIEN": aktualna_data.day,
            "GODZINA": aktualna_data.hour,
            "PORA_DNIA": "DZIEŃ" if 6 <= aktualna_data.hour < 18 else "NOC"
        })

        # przejscie do kolejnej godziny
        aktualna_data += timedelta(hours=1)
        id_czasu += 1

    # zapis danych do pliku csv
    df = pd.DataFrame(dane)
    df.to_csv(KATALOG_CSV / "CZAS.csv", index=False, encoding="utf-8")

    print("CZAS - liczba rekordow:", len(df))

    return df


# generowanie danych tabeli czujnik
def generuj_czujniki():
    dane = []

    # liczba czujnikow
    liczba_czujnikow = 100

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

    # zapis danych do pliku csv
    df = pd.DataFrame(dane)
    df.to_csv(KATALOG_CSV / "CZUJNIK.csv", index=False, encoding="utf-8")

    print("CZUJNIK - liczba rekordow:", len(df))

    return df


# generowanie danych tabeli obiekt pomiarowy
def generuj_obiekty():
    dane = []

    # liczba obiektow
    liczba_obiektow = 20

    # dostepne typy obiektow
    typy = ["SZKLARNIA", "GRUNT_ROLNY", "OBSZAR_LESNY"]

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
    for i in range(1, liczba_obiektow + 1):
        miasto, wojewodztwo = random.choice(lokalizacje)

        dane.append({
            "ID_OBIEKTU": i,
            "NAZWA_KOMPLEKSU": fake.company(),
            "MIASTO": miasto,
            "WOJEWODZTWO": wojewodztwo,
            "TYP_OBIEKTU": random.choice(typy)
        })

    # zapis danych do pliku csv
    df = pd.DataFrame(dane)
    df.to_csv(KATALOG_CSV / "OBIEKT_POMIAROWY.csv", index=False, encoding="utf-8")

    print("OBIEKT_POMIAROWY - liczba rekordow:", len(df))

    return df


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

    # zapis danych do pliku csv
    df = pd.DataFrame(dane)
    df.to_csv(KATALOG_CSV / "ROSLINA.csv", index=False, encoding="utf-8")

    print("ROSLINA - liczba rekordow:", len(df))

    return df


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

        # generowanie pieciu stref w obiekcie
        for i in range(1, 6):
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

    # zapis danych do pliku csv
    df = pd.DataFrame(dane)
    df.to_csv(KATALOG_CSV / "STREFA_UPRAWY.csv", index=False, encoding="utf-8")

    print("STREFA_UPRAWY - liczba rekordow:", len(df))

    return df




# ograniczenie wartosci do podanego zakresu
def ogranicz(wartosc, minimum, maksimum):
    return round(max(minimum, min(maksimum, wartosc)), 2)





# generowanie danych tabeli pomiar srodowiskowy
def generuj_pomiary(czas, czujniki, obiekty, rosliny, strefy):
    id_pomiaru = 1

    # polaczenie stref z obiektami i roslinami
    strefy = strefy.merge(obiekty, on="ID_OBIEKTU")
    strefy = strefy.merge(rosliny, on="ID_ROSLINY")

    # przygotowanie pliku csv
    plik = KATALOG_CSV / "POMIAR_SRODOWISKOWY.csv"

    # generowanie pomiarow dla kazdej strefy
    for i, strefa in strefy.iterrows():
        dane = []

        id_czujnika = czujniki.iloc[i]["ID_CZUJNIKA"]

        for t in czas.itertuples(index=False):

            # cykl dobowy i sezonowy
            cykl_dobowy = math.cos(
                2 * math.pi * (t.GODZINA - 14) / 24
            )

            cykl_sezonowy = math.cos(
                2 * math.pi * (t.MIESIAC - 7) / 12
            )

            # temperatura zalezna od typu obiektu
            if strefa["TYP_OBIEKTU"] == "SZKLARNIA":
                temperatura = (
                    strefa["OPTYMALNA_TEMPERATURA_C"]
                    + 4 * cykl_dobowy
                    + 3 * cykl_sezonowy
                )
            else:
                temperatura = (
                    10
                    + 5 * cykl_dobowy
                    + 12 * cykl_sezonowy
                )

            # losowe odchylenie temperatury
            temperatura += random.uniform(-2, 2)

            # natezenie swiatla
            swiatlo = max(
                0,
                math.sin(math.pi * (t.GODZINA - 6) / 12)
            ) * 60000

            swiatlo *= random.uniform(0.6, 1.0)

            # utworzenie rekordu pomiarowego
            dane.append({
                "ID_POMIARU": id_pomiaru,
                "ID_CZASU": t.ID_CZASU,
                "ID_STREFY": strefa["ID_STREFY"],
                "ID_CZUJNIKA": id_czujnika,

                "WARTOSC_CO2": ogranicz(
                    strefa["OPTYMALNE_CO2"]
                    + random.uniform(-100, 100), 0, 5000
                ),

                "WARTOSC_PH": ogranicz(
                    strefa["OPTYMALNE_PH"]
                    + random.uniform(-0.5, 0.5), 0, 14
                ),

                "WARTOSC_EC": ogranicz(
                    strefa["OPTYMALNE_EC"]
                    + random.uniform(-300, 300), 0, 10000
                ),

                "WARTOSC_WILGOTNOSC_POWIETRZA": ogranicz(
                    strefa["OPTYMALNA_WILGOTNOSC"]
                    - 10 * cykl_dobowy
                    + random.uniform(-5, 5), 0, 100
                ),

                "WARTOSC_WILGOTNOSC_GRUNTU": ogranicz(
                    55 - 5 * cykl_dobowy
                    + random.uniform(-10, 10), 0, 100
                ),

                "WARTOSC_TEMPERATURA_GRUNTU_C": ogranicz(
                    temperatura - 2
                    + random.uniform(-1, 1), -50, 80
                ),

                "WARTOSC_TEMPERATURA_POWIETRZA_C": ogranicz(
                    temperatura, -50, 80
                ),

                "WARTOSC_NATEZENIA_SWIATLA_LUX": round(
                    swiatlo, 2
                ),

                "WARTOSC_AZOTU": round(
                    random.uniform(20, 150), 2
                ),

                "WARTOSC_FOSFORU": round(
                    random.uniform(10, 80), 2
                ),

                "WARTOSC_POTASU": round(
                    random.uniform(50, 250), 2
                )
            })

            id_pomiaru += 1

        # zapis pomiarow jednej strefy do pliku csv
        df = pd.DataFrame(dane)

        df.to_csv(
            plik,
            mode="w" if i == 0 else "a",
            header=(i == 0),
            index=False,
            encoding="utf-8"
        )

        print("Wygenerowano strefe:", strefa["ID_STREFY"])

    print("POMIAR_SRODOWISKOWY - liczba rekordow:", id_pomiaru - 1)


# uruchomienie generatora
if __name__ == "__main__":
    czas = generuj_czas()
    czujniki = generuj_czujniki()
    obiekty = generuj_obiekty()
    rosliny = generuj_rosliny()
    strefy = generuj_strefy(obiekty, rosliny)

    generuj_pomiary(czas, czujniki, obiekty, rosliny, strefy)