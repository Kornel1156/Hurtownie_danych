import os
from pathlib import Path
from psycopg import sql
from generator import generator
from loader import loader

tabele = ("CZAS", "CZUJNIK", "OBIEKT_POMIAROWY", "ROSLINA", "STREFA_UPRAWY", "POMIAR_SRODOWISKOWY")
liczby = (17544, 60, 12, 15, 60, 1052640)


def inicjalizuj(k):
    # blokada obejmuje sprawdzenie danych i caly import
    k.execute("SELECT pg_advisory_xact_lock(57001)")
    plik = Path(__file__).resolve().parents[1] / "database/init/baza.sql"
    struktura = plik.read_text(encoding="utf-8-sig").strip()
    if not struktura.startswith("BEGIN;") or not struktura.endswith("COMMIT;"):
        raise ValueError("Sprawdź format pliku baza.sql")
    k.execute(struktura[6:-7])
    zajete = []
    for tabela in tabele:
        k.execute(f"SELECT EXISTS (SELECT 1 FROM {tabela})")
        if k.fetchone()[0]:
            zajete.append(tabela)
    if zajete and len(zajete) != len(tabele):
        raise RuntimeError("Częściowo wypełniona baza. Zachowano dane, sprawdź stan sześciu tabel.")
    if not zajete:
        pliki = [generator.KATALOG_CSV / (t + ".csv") for t in tabele]
        istnieja = [p.is_file() for p in pliki]
        if any(istnieja) and not all(istnieja):
            raise RuntimeError("Niepełny zestaw CSV. Zachowano pliki. Uzupełnij zestaw lub przenieś go do kopii.")
        if not any(istnieja):
            generator.main()
        for tabela, ile in zip(tabele, liczby):
            loader.zaladuj_tabele(k, tabela)
            k.execute(f"SELECT COUNT(*) FROM {tabela}")
            if k.fetchone()[0] != ile:
                raise ValueError(f"{tabela} wymaga {ile} wierszy w zestawie demonstracyjnym")
        loader.aktualizuj_sekwencje(k)
        k.execute("ANALYZE pomiar_srodowiskowy")
    else:
        print("Wszystkie tabele zawierają dane. Pomijam import.")

    # utworz konto do odczytu tylko dla nowej instalacji
    haslo = os.getenv("METABASE_READ_PASSWORD")
    if haslo:
        k.execute("SELECT EXISTS (SELECT FROM pg_roles WHERE rolname='metabase_odczyt')")
        if not k.fetchone()[0]:
            k.execute(sql.SQL("CREATE ROLE metabase_odczyt LOGIN PASSWORD {}").format(sql.Literal(haslo)))
        k.execute("GRANT USAGE ON SCHEMA public TO metabase_odczyt")
        k.execute("GRANT SELECT ON " + ", ".join(tabele) + " TO metabase_odczyt")


if __name__ == "__main__":
    with loader.polacz_z_baza() as baza, baza.cursor() as kursor:
        inicjalizuj(kursor)
    print("Hurtownia gotowa")
