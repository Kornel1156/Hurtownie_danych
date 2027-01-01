# Hurtownia mikroklimatu

## uruchomienia po pobraniu

```bash
python start.py
```

Aplikacja działa pod http://localhost:5173, a osadzony pulpit pod http://localhost:5173/metabase. Metabase jest dostępny
na http://localhost:3000. Porty 5432, 5000, 5173 i 3000 muszą być wolne.

## Istniejąca instalacja

Zachowaj nazwę projektu Compose, katalog, swoje wolumeny i lokalny .env. Zmień ujawnione hasła w bazach i odpowiednio w
.env oraz w źródle danych Metabase. Samo edytowanie .env nie aktualizuje istniejących ról. Ustaw nowy, losowy klucz
osadzania METABASE_SECRET_KEY. Compose przekazuje go do Metabase oraz backendu. Zachowaj właściwe METABASE_DASHBOARD_ID.
Przy starej konfiguracji bez METABASE_ADMIN_PASSWORD instalator pozostawi istniejący panel w spokoju.

```bash
docker compose config -q
docker compose up -d --build
docker compose ps -a
docker compose logs --tail=40 etl ustaw-bi
```

Po pierwszym uruchomieniu używaj docker compose up -d i docker compose stop. Unikaj usuwania wolumenów. Kod 0 po
zakończeniu etl oraz ustaw-bi oznacza zakończenie zadania. Jeżeli źródła się zmieniły, użyj ponownie --build.

## Automatyzacja

- PostgreSQL wykonuje database/init/baza.sql na nowym wolumenie. ETL sprawdza strukturę i obecność danych w sześciu
  tabelach. Gdy wszystkie mają dane, pomija import. Przy częściowo zajętych tabelach zatrzymuje się. To sprawdzenie nie
  wykrywa brakujących wierszy wewnątrz niepustej tabeli.
- Przy pustej bazie ETL wykorzystuje kompletny zestaw sześciu CSV albo generuje go w data/csv. Częściowy zestaw należy
  przenieść do kopii przed ponowieniem. Import COPY w transakcji sprawdza liczebności demonstracyjne, w tym 1 052 640
  pomiarów, po czym aktualizuje sekwencje. Nie importuj tych samych CSV ręcznie drugi raz.
- Na świeżej instalacji ustaw-bi korzysta z API Metabase. Tworzy administratora, połączenie z hurtownią przez
  metabase_odczyt oraz dziewięć kart z czterema filtrami na podstawie metabase/1.sql do 9.sql. Stan zapisuje w wolumenie
  bi_state. Backend odczytuje numer utworzonego pulpitu. W razie błędu sprawdź logi i ponów docker compose up -d
  --build. Pulpit demonstracyjny odtwarza analizy, ręczne zmiany układu pozostają lokalne.
- Na pustej instalacji ze swoim .env zapewnij wszystkie pola z .env.example, w tym nowe unikalne hasła do kont odczytu i
  administracji. Przy istniejącej roli jej hasło musi odpowiadać METABASE_READ_PASSWORD.

## Opcjonalna prywatna kopia dokładnego dashboardu

Na działającym komputerze uruchom `python kopia_bi.py`. Powstanie prywatne/01-metabase.sql. Kopia zawiera całą bazę
aplikacji Metabase, w tym konta i poufne dane. Przechowuj ją zaszyfrowaną, poza repozytorium i poza paczką dla
prowadzącego. Używaj tylko własnej zaufanej kopii. PostgreSQL wykonuje skrypty z katalogu prywatne podczas
inicjalizacji.

Na drugim prywatnym komputerze przed pierwszym uruchomieniem przygotuj ten sam plik w katalogu prywatne. Przygotuj
lokalny .env z nowymi hasłami obu baz, nowym kluczem osadzania, faktycznym numerem dashboardu i METABASE_READ_PASSWORD
zgodnym z hasłem zapisanym w przenoszonym połączeniu. Pomiń METABASE_ADMIN_PASSWORD i METABASE_ADMIN_EMAIL. Zachowaj
nazwę hurtowni. Wykonaj docker compose up -d --build. Odtworzenie wymaga pustego wolumenu metabase_data i nowego
bi_state. Do logowania służy konto z kopii. Ta kopia nie przenosi zmian w danych hurtowni. Po potwierdzeniu przenieś
plik SQL w bezpieczne miejsce.

## Kontrola

Na pustej instalacji sprawdź liczbę wierszy i otwórz zakładkę Metabase. Po ponownym starcie liczba pomiarów i kart
powinna pozostać taka sama.

```bash
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT COUNT(*) FROM pomiar_srodowiskowy"'
```
