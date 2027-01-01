import psycopg
import os
from pathlib import Path
from dotenv import load_dotenv

# sciezka do katalogu glownego projektu
KATALOG_PROJEKTU = Path(__file__).resolve().parents[2]

# sciezka do plikow csv
KATALOG_CSV = KATALOG_PROJEKTU / "data" / "csv"

# wczytanie konfiguracji z pliku env
load_dotenv(KATALOG_PROJEKTU / ".env")




# nawiazanie polaczenia z baza danych
def polacz_z_baza():
    return psycopg.connect(
        host=os.getenv("POSTGRES_HOST", "localhost"),
        port=5432,
        dbname=os.getenv("POSTGRES_DB"),
        user=os.getenv("POSTGRES_USER"),
        password=os.getenv("POSTGRES_PASSWORD")
    )



# sprawdzenie polaczenia z baza danych
def test_polaczenia():
    with polacz_z_baza() as polaczenie:
        with polaczenie.cursor() as kursor:
            kursor.execute("SELECT current_database(), current_user")

            wynik = kursor.fetchone()

            print("Polaczono z baza danych")
            print("Baza danych:", wynik[0])
            print("Uzytkownik:", wynik[1])




# import danych z pliku csv do tabeli
def zaladuj_tabele(kursor, tabela):
    plik = KATALOG_CSV / f"{tabela}.csv"

    with open(plik, "rb") as dane:
        with kursor.copy(
            f"COPY {tabela} FROM STDIN WITH (FORMAT CSV, HEADER TRUE)"
        ) as kopiowanie:

            while fragment := dane.read(8192):
                kopiowanie.write(fragment)

    print("Zaladowano tabele:", tabela)



# import danych do wszystkich tabel
def zaladuj_dane():
    tabele = [
        "CZAS",
        "CZUJNIK",
        "OBIEKT_POMIAROWY",
        "ROSLINA",
        "STREFA_UPRAWY",
        "POMIAR_SRODOWISKOWY"
    ]

    with polacz_z_baza() as polaczenie:
        with polaczenie.cursor() as kursor:
            for tabela in tabele:
                zaladuj_tabele(kursor, tabela)

            aktualizuj_sekwencje(kursor)

        polaczenie.commit()

    print("Zakonczono import wszystkich danych")




# aktualizacja sekwencji identyfikatorow
def aktualizuj_sekwencje(kursor):
    tabele = [
        ("CZAS", "ID_CZASU"),
        ("CZUJNIK", "ID_CZUJNIKA"),
        ("OBIEKT_POMIAROWY", "ID_OBIEKTU"),
        ("ROSLINA", "ID_ROSLINY"),
        ("STREFA_UPRAWY", "ID_STREFY"),
        ("POMIAR_SRODOWISKOWY", "ID_POMIARU")
    ]

    for tabela, kolumna in tabele:
        kursor.execute(f"""
            SELECT setval(
                pg_get_serial_sequence('{tabela.lower()}', '{kolumna.lower()}'),
                (SELECT MAX({kolumna}) FROM {tabela})
            )
        """)

        print("Zaktualizowano sekwencje:", tabela)






# uruchomienie loadera
if __name__ == "__main__":
    zaladuj_dane()