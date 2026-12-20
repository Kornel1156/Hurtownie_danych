from flask import Blueprint, jsonify
from ..baza import polacz_z_baza

# utworzenie grupy endpointow obiektow pomiarowych
obiekty_bp = Blueprint("obiekty", __name__)


# przypisanie adresu url i metody get
@obiekty_bp.route("/obiekty", methods=["GET"])
def pobierz_obiekty():

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie wszystkich obiektow pomiarowych
            kursor.execute("""
                SELECT *
                FROM OBIEKT_POMIAROWY
                ORDER BY ID_OBIEKTU
            """)

            # pobranie wszystkich rekordow
            obiekty = kursor.fetchall()

    # zwrocenie danych w formacie json
    return jsonify(obiekty)


# przypisanie adresu url z identyfikatorem obiektu
@obiekty_bp.route("/obiekty/<int:id_obiektu>", methods=["GET"])
def pobierz_obiekt(id_obiektu):

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie obiektu o podanym identyfikatorze
            kursor.execute("""
                SELECT *
                FROM OBIEKT_POMIAROWY
                WHERE ID_OBIEKTU = %s
            """, (id_obiektu,))

            # pobranie pojedynczego rekordu
            obiekt = kursor.fetchone()

    # sprawdzenie czy obiekt istnieje
    if obiekt is None:
        return jsonify({"blad": "Nie znaleziono obiektu"}), 404

    # zwrocenie danych obiektu w formacie json
    return jsonify(obiekt)