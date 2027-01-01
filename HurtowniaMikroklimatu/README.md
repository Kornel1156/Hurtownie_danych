# Hurtownia mikroklimatu

Aplikacja do analizy danych mikroklimatycznych szklarni, gruntów rolnych i obszarów leśnych.

## Wymagania

- Docker Desktop
- Python 3.10+

## Pierwsze uruchomienie

Uruchom Docker Desktop i wykonaj w katalogu projektu:

```bash
python start.py
```

Skrypt automatycznie przygotowuje środowisko, generuje dane i konfiguruje Metabase.

## Adresy

- Aplikacja – http://localhost:5173
- Backend – http://localhost:5000/api/pomiary
- Metabase – http://localhost:3000

## Ponowne uruchomienie

```bash
docker compose up -d
```

## Zatrzymanie

```bash
docker compose stop
```