"""Prywatna kopia bazy aplikacji Metabase."""
import os
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parent
katalog = root / "prywatne"
katalog.mkdir(mode=0o700, exist_ok=True)
plik = katalog / "01-metabase.sql"
tmp = katalog / "kopia.tmp"
if plik.exists() or tmp.exists():
    raise SystemExit("Przenieś wcześniejszą kopię w bezpieczne miejsce")
try:
    with os.fdopen(os.open(tmp, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), "wb") as wyjscie:
        subprocess.run(["docker", "compose", "exec", "-T", "metabase-db", "pg_dump",
                        "-U", "metabase_app", "-d", "metabase", "--no-owner", "--no-acl"],
                       cwd=root, stdout=wyjscie, check=True)
    if tmp.stat().st_size == 0:
        raise SystemExit("Brak danych")
    tmp.rename(plik)
    print("Zapisano prywatne/01-metabase.sql. Nie wysyłaj kopii do Git.")
finally:
    tmp.unlink(missing_ok=True)
