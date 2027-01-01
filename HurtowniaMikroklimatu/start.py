"""Lokalny start projektu z Docker Compose."""


from pathlib import Path
import secrets
import subprocess

root = Path(__file__).resolve().parent
env = root / ".env"


def compose(*args):
    subprocess.run(["docker", "compose", *args], cwd=root, check=True)


def konfiguracja():
    # istniejacego pliku uzytkownika nie nadpisujemy
    if env.exists():
        return
    if any((root / "prywatne").glob("*.sql")):
        raise SystemExit("Przywróć lokalny .env z kopii przed startem.")
    wartosci = {
        "POSTGRES_USER": "admin", "POSTGRES_DB": "hurtownia_mikroklimatu",
        "POSTGRES_PASSWORD": secrets.token_hex(24),
        "METABASE_DB_PASSWORD": secrets.token_hex(24),
        "METABASE_SECRET_KEY": secrets.token_hex(32),
        "METABASE_DASHBOARD_ID": "2",
        "METABASE_READ_PASSWORD": secrets.token_hex(24),
        "METABASE_ADMIN_EMAIL": "admin@example.org",
        "METABASE_ADMIN_PASSWORD": "Hd9!" + secrets.token_hex(20)
    }
    with env.open("x", encoding="utf-8") as plik:
        for nazwa, wartosc in wartosci.items():
            plik.write(f"{nazwa}={wartosc}\n")
    env.chmod(0o600)


if __name__ == "__main__":
    compose("version")
    konfiguracja()
    compose("config", "--quiet")
    compose("up", "-d", "--build")
    print("Aplikacja http://localhost:5173  |  Metabase http://localhost:3000")
