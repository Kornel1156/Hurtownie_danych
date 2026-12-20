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

    # sprawdzenie poprawnosci parametrow
    if strona < 1 or limit < 1 or limit > 500:
        return jsonify({"blad": "Nieprawidlowe parametry stronicowania"}), 400

    # obliczenie liczby pomijanych rekordow
    offset = (strona - 1) * limit

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie pomiarow wraz z danymi tabel wymiarow
            kursor.execute("""
                SELECT
                    p.*,
                    c.PELNA_DATA,
                    c.GODZINA,
                    c.PORA_DNIA,
                    cz.KOD_SERYJNY,
                    s.NUMER_NAWY,
                    o.NAZWA_KOMPLEKSU,
                    o.MIASTO,
                    o.TYP_OBIEKTU,
                    r.GATUNEK,
                    r.ODMIANA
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
                ORDER BY p.ID_POMIARU
                LIMIT %s OFFSET %s
            """, (limit, offset))

            # pobranie rekordow aktualnej strony
            pomiary = kursor.fetchall()

            # pobranie calkowitej liczby pomiarow
            kursor.execute("""
                SELECT COUNT(*) AS liczba_rekordow
                FROM POMIAR_SRODOWISKOWY
            """)

            # zapis liczby wszystkich rekordow
            liczba_rekordow = kursor.fetchone()["liczba_rekordow"]

    # obliczenie calkowitej liczby stron
    liczba_stron = (liczba_rekordow + limit - 1) // limit

    # zwrocenie pomiarow i informacji o stronicowaniu
    return jsonify({
        "pomiary": pomiary,
        "strona": strona,
        "limit": limit,
        "liczba_rekordow": liczba_rekordow,
        "liczba_stron": liczba_stron
    })