from flask import Blueprint, jsonify, request
from ..baza import polacz_z_baza

# utworzenie grupy endpointow dotyczacych pomiarow
pomiary_bp = Blueprint("pomiary", __name__)


# przypisanie adresu url i metody get
@pomiary_bp.route("/pomiary", methods=["GET"])
def pobierz_pomiary():

    # pobranie parametrow stronicowania
    strona = request.args.get("strona", 1, type=int)
    limit = request.args.get("limit", 50, type=int)

    # sprawdzenie poprawnosci stronicowania
    if strona < 1 or limit < 1 or limit > 500:
        return jsonify({"blad": "Nieprawidlowe parametry stronicowania"}), 400

    # dopuszczamy tylko znane sposoby sortowania
    sortowanie = request.args.get("sortowanie", "id")
    kolejnosci = {
        "id": "p.ID_POMIARU ASC",
        "najnowsze": "c.PELNA_DATA DESC, c.GODZINA DESC, p.ID_POMIARU DESC"
    }
    if sortowanie not in kolejnosci:
        return jsonify({"blad": "Nieprawidłowy sposób sortowania"}), 400

    # przy tej samej dacie i godzinie identyfikator ustala stala kolejnosc
    kolejnosc = kolejnosci[sortowanie]

    # obliczenie liczby pomijanych rekordow
    offset = (strona - 1) * limit

    # lista warunkow filtrowania
    warunki = []

    # lista wartosci przekazywanych do zapytania sql
    parametry = []

    # powiazanie parametrow url z kolumnami bazy danych
    filtry = {
        "rok": ("c.ROK", int),
        "kwartal": ("c.KWARTAL", int),
        "miesiac": ("c.MIESIAC", int),
        "dzien": ("c.DZIEN", int),
        "godzina": ("c.GODZINA", int),
        "pora_dnia": ("c.PORA_DNIA", str),
        "id_czujnika": ("p.ID_CZUJNIKA", int),
        "id_strefy": ("p.ID_STREFY", int),
        "id_obiektu": ("s.ID_OBIEKTU", int),
        "id_rosliny": ("s.ID_ROSLINY", int),
        "typ_obiektu": ("o.TYP_OBIEKTU", str),
        "wojewodztwo": ("o.WOJEWODZTWO", str)
    }

    # przejscie przez wszystkie dostepne filtry
    for nazwa, (kolumna, typ) in filtry.items():

        # sprawdzenie czy filtr zostal przekazany
        if nazwa in request.args:

            # pobranie i konwersja wartosci filtra
            wartosc = request.args.get(nazwa, type=typ)

            # sprawdzenie poprawnosci typu wartosci
            if wartosc is None:
                return jsonify({"blad": f"Nieprawidlowy filtr: {nazwa}"}), 400

            # dodanie warunku do zapytania sql
            warunki.append(f"{kolumna} = %s")

            # dodanie wartosci parametru
            parametry.append(wartosc)

    # utworzenie klauzuli where
    where = ""

    # polaczenie warunkow operatorem and
    if warunki:
        where = "WHERE " + " AND ".join(warunki)

    # wspolna czesc zapytan laczaca tabele
    tabele = """
        FROM POMIAR_SRODOWISKOWY p
        JOIN CZAS c
            ON p.ID_CZASU = c.ID_CZASU
        JOIN CZUJNIK cz
            ON p.ID_CZUJNIKA = cz.ID_CZUJNIKA
        JOIN STREFA_UPRAWY s
            ON p.ID_STREFY = s.ID_STREFY
        JOIN OBIEKT_POMIAROWY o
            ON s.ID_OBIEKTU = o.ID_OBIEKTU
        JOIN ROSLINA r
            ON s.ID_ROSLINY = r.ID_ROSLINY
    """

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie przefiltrowanych pomiarow
            kursor.execute(f"""
                SELECT
                    p.*,
                    c.PELNA_DATA,
                    c.GODZINA,
                    c.PORA_DNIA,
                    cz.KOD_SERYJNY,
                    s.NUMER_NAWY,
                    o.NAZWA_KOMPLEKSU,
                    o.MIASTO,
                    o.WOJEWODZTWO,
                    o.TYP_OBIEKTU,
                    r.GATUNEK,
                    r.ODMIANA
                {tabele}
                {where}
                ORDER BY {kolejnosc}
                LIMIT %s OFFSET %s
            """, parametry + [limit, offset])

            # pobranie rekordow aktualnej strony
            pomiary = kursor.fetchall()

            # bez filtrowania wystarczy policzyc rekordy w tabeli faktow
            zrodlo = tabele if warunki else "FROM POMIAR_SRODOWISKOWY p"
            kursor.execute(f"""
                SELECT COUNT(*) AS liczba_rekordow
                {zrodlo}
                {where}
            """, parametry)

            # zapis liczby przefiltrowanych rekordow
            liczba_rekordow = kursor.fetchone()["liczba_rekordow"]

    # obliczenie liczby dostepnych stron
    liczba_stron = (liczba_rekordow + limit - 1) // limit

    # zwrocenie pomiarow i informacji o stronicowaniu
    return jsonify({
        "pomiary": pomiary,
        "strona": strona,
        "limit": limit,
        "liczba_rekordow": liczba_rekordow,
        "liczba_stron": liczba_stron
    })