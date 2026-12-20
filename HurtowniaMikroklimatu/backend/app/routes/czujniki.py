from flask import Blueprint, jsonify, request

# import wyjatkow zwiazanych z ograniczeniami bazy danych
from psycopg.errors import UniqueViolation, DataError, CheckViolation, ForeignKeyViolation

from ..baza import polacz_z_baza

# utworzenie grupy endpointow dotyczacych czujnikow
czujniki_bp = Blueprint("czujniki", __name__)


# przypisanie adresu url i metody http do funkcji
@czujniki_bp.route("/czujniki", methods=["GET"])
def pobierz_czujniki():

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie wszystkich czujnikow posortowanych wedlug id
            kursor.execute("""
                SELECT *
                FROM CZUJNIK
                ORDER BY ID_CZUJNIKA
            """)

            # zapis wszystkich pobranych rekordow do zmiennej
            czujniki = kursor.fetchall()

    # zwrocenie listy czujnikow w formacie json
    return jsonify(czujniki)




# przypisanie adresu url z identyfikatorem czujnika
@czujniki_bp.route("/czujniki/<int:id_czujnika>", methods=["GET"])
def pobierz_czujnik(id_czujnika):

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie czujnika o podanym identyfikatorze
            kursor.execute("""
                SELECT *
                FROM CZUJNIK
                WHERE ID_CZUJNIKA = %s
            """, (id_czujnika,))

            # pobranie pojedynczego rekordu
            czujnik = kursor.fetchone()

    # sprawdzenie czy czujnik istnieje
    if czujnik is None:

        # zwrocenie komunikatu bledu i kodu http 404
        return jsonify({"blad": "Nie znaleziono czujnika"}), 404

    # zwrocenie danych czujnika w formacie json
    return jsonify(czujnik)


# przypisanie adresu url i metody post
@czujniki_bp.route("/czujniki", methods=["POST"])
def dodaj_czujnik():

    # pobranie danych json z zadania http
    dane = request.get_json(silent=True)

    # sprawdzenie poprawnosci formatu danych
    if not isinstance(dane, dict):
        return jsonify({"blad": "Nieprawidlowe dane JSON"}), 400

    # lista wymaganych pol
    wymagane_pola = [
        "kod_seryjny",
        "model",
        "producent",
        "typ_czujnika"
    ]

    # sprawdzenie czy wymagane pola zawieraja tekst
    for pole in wymagane_pola:
        if not isinstance(dane.get(pole), str) or not dane[pole].strip():
            return jsonify({"blad": f"Nieprawidlowe pole: {pole}"}), 400

    try:

        # nawiazanie polaczenia z baza danych
        with polacz_z_baza() as polaczenie:

            # utworzenie kursora
            with polaczenie.cursor() as kursor:

                # dodanie nowego czujnika do bazy danych
                kursor.execute("""
                    INSERT INTO CZUJNIK (
                        KOD_SERYJNY,
                        MODEL,
                        PRODUCENT,
                        TYP_CZUJNIKA,
                        DATA_KALIBRACJI
                    )
                    VALUES (%s, %s, %s, %s, %s)
                    RETURNING *
                """, (
                    dane["kod_seryjny"],
                    dane["model"],
                    dane["producent"],
                    dane["typ_czujnika"],
                    dane.get("data_kalibracji")
                ))

                # pobranie dodanego rekordu
                czujnik = kursor.fetchone()

            # zatwierdzenie transakcji
            polaczenie.commit()

        # zwrocenie dodanego czujnika i kodu http 201
        return jsonify(czujnik), 201

    # obsluga powtorzonego kodu seryjnego
    except UniqueViolation:
        return jsonify({"blad": "Czujnik o takim kodzie juz istnieje"}), 409

    # obsluga nieprawidlowych danych
    except (DataError, CheckViolation):
        return jsonify({"blad": "Nieprawidlowe dane czujnika"}), 400






# przypisanie adresu url i metody put
@czujniki_bp.route("/czujniki/<int:id_czujnika>", methods=["PUT"])
def aktualizuj_czujnik(id_czujnika):

    # pobranie danych json z zadania http
    dane = request.get_json(silent=True)

    # sprawdzenie poprawnosci formatu danych
    if not isinstance(dane, dict):
        return jsonify({"blad": "Nieprawidlowe dane JSON"}), 400

    # lista wymaganych pol
    wymagane_pola = [
        "kod_seryjny",
        "model",
        "producent",
        "typ_czujnika"
    ]

    # sprawdzenie poprawnosci wymaganych pol
    for pole in wymagane_pola:
        if not isinstance(dane.get(pole), str) or not dane[pole].strip():
            return jsonify({"blad": f"Nieprawidlowe pole: {pole}"}), 400

    try:

        # nawiazanie polaczenia z baza danych
        with polacz_z_baza() as polaczenie:

            # utworzenie kursora do wykonywania zapytan sql
            with polaczenie.cursor() as kursor:

                # aktualizacja czujnika o podanym identyfikatorze
                kursor.execute("""
                    UPDATE CZUJNIK
                    SET KOD_SERYJNY = %s,
                        MODEL = %s,
                        PRODUCENT = %s,
                        TYP_CZUJNIKA = %s,
                        DATA_KALIBRACJI = %s
                    WHERE ID_CZUJNIKA = %s
                    RETURNING *
                """, (
                    dane["kod_seryjny"],
                    dane["model"],
                    dane["producent"],
                    dane["typ_czujnika"],
                    dane.get("data_kalibracji"),
                    id_czujnika
                ))

                # pobranie zaktualizowanego rekordu
                czujnik = kursor.fetchone()

                # sprawdzenie czy czujnik istnieje
                if czujnik is None:
                    return jsonify({"blad": "Nie znaleziono czujnika"}), 404

            # zatwierdzenie transakcji
            polaczenie.commit()

        # zwrocenie zaktualizowanego czujnika
        return jsonify(czujnik), 200

    # obsluga powtorzonego kodu seryjnego
    except UniqueViolation:
        return jsonify({"blad": "Czujnik o takim kodzie juz istnieje"}), 409

    # obsluga nieprawidlowych danych
    except (DataError, CheckViolation):
        return jsonify({"blad": "Nieprawidlowe dane czujnika"}), 400




# przypisanie adresu url i metody delete
@czujniki_bp.route("/czujniki/<int:id_czujnika>", methods=["DELETE"])
def usun_czujnik(id_czujnika):

    try:

        # nawiazanie polaczenia z baza danych
        with polacz_z_baza() as polaczenie:

            # utworzenie kursora do wykonywania zapytan sql
            with polaczenie.cursor() as kursor:

                # usuniecie czujnika o podanym identyfikatorze
                kursor.execute("""
                    DELETE FROM CZUJNIK
                    WHERE ID_CZUJNIKA = %s
                    RETURNING ID_CZUJNIKA
                """, (id_czujnika,))

                # pobranie identyfikatora usunietego czujnika
                czujnik = kursor.fetchone()

                # sprawdzenie czy czujnik istnial
                if czujnik is None:
                    return jsonify({"blad": "Nie znaleziono czujnika"}), 404

            # zatwierdzenie transakcji
            polaczenie.commit()

        # zwrocenie komunikatu o usunieciu czujnika
        return jsonify({"status": "Usunieto czujnik"}), 200

    # obsluga czujnika powiazanego z pomiarami
    except ForeignKeyViolation:
        return jsonify({
            "blad": "Nie mozna usunac czujnika powiazanego z pomiarami"
        }), 409