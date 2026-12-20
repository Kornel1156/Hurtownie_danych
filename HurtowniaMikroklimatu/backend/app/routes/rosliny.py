from flask import Blueprint, jsonify
from ..baza import polacz_z_baza

# utworzenie grupy endpointow dotyczacych roslin
rosliny_bp = Blueprint("rosliny", __name__)


# przypisanie adresu url i metody get
@rosliny_bp.route("/rosliny", methods=["GET"])
def pobierz_rosliny():

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie wszystkich roslin i ich optymalnych parametrow
            kursor.execute("""
                SELECT *
                FROM ROSLINA
                ORDER BY ID_ROSLINY
            """)

            # pobranie wszystkich rekordow
            rosliny = kursor.fetchall()

    # zwrocenie listy roslin w formacie json
    return jsonify(rosliny)