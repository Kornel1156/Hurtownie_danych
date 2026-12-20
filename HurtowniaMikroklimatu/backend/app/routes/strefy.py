from flask import Blueprint, jsonify
from ..baza import polacz_z_baza

# utworzenie grupy endpointow dotyczacych stref uprawy
strefy_bp = Blueprint("strefy", __name__)


# przypisanie adresu url i metody get
@strefy_bp.route("/strefy", methods=["GET"])
def pobierz_strefy():

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie stref wraz z danymi obiektow i roslin
            kursor.execute("""
                SELECT
                    s.ID_STREFY,
                    s.ID_OBIEKTU,
                    s.ID_ROSLINY,
                    s.NUMER_NAWY,
                    s.POWIERZCHNIA_M2,
                    o.NAZWA_KOMPLEKSU,
                    o.MIASTO,
                    o.WOJEWODZTWO,
                    o.TYP_OBIEKTU,
                    r.GATUNEK,
                    r.ODMIANA
                FROM STREFA_UPRAWY s
                JOIN OBIEKT_POMIAROWY o
                    ON s.ID_OBIEKTU = o.ID_OBIEKTU
                JOIN ROSLINA r
                    ON s.ID_ROSLINY = r.ID_ROSLINY
                ORDER BY s.ID_STREFY
            """)

            # pobranie wszystkich rekordow
            strefy = kursor.fetchall()

    # zwrocenie listy stref w formacie json
    return jsonify(strefy)