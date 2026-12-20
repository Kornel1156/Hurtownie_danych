import psycopg
import os
from pathlib import Path
from dotenv import load_dotenv
from psycopg.rows import dict_row

# sciezka do katalogu glownego projektu
KATALOG_PROJEKTU = Path(__file__).resolve().parents[2]

# wczytanie konfiguracji z pliku env
load_dotenv(KATALOG_PROJEKTU / ".env")


# nawiazanie polaczenia z baza danych
def polacz_z_baza():
    return psycopg.connect(
        host=os.getenv("POSTGRES_HOST", "localhost"),
        port=5432,
        dbname=os.getenv("POSTGRES_DB"),
        user=os.getenv("POSTGRES_USER"),
        password=os.getenv("POSTGRES_PASSWORD"),
        row_factory=dict_row # to narzuca oterzymanie danych w postaci json co ułatwi zwracanie daych do reacta
    )