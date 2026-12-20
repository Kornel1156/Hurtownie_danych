from flask import Blueprint, jsonify
from ..baza import polacz_z_baza

# utworzenie grupy endpointow dotyczacych czasu
czas_bp = Blueprint("czas", __name__)


# przypisanie adresu url i metody get
@czas_bp.route("/czas", methods=["GET"])
def pobierz_czas():

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # pobranie unikalnych wartosci wymiaru czasu
            kursor.execute("""
                SELECT
                    ARRAY_AGG(DISTINCT ROK ORDER BY ROK) AS lata,
                    ARRAY_AGG(DISTINCT KWARTAL ORDER BY KWARTAL) AS kwartaly,
                    ARRAY_AGG(DISTINCT MIESIAC ORDER BY MIESIAC) AS miesiace,
                    ARRAY_AGG(DISTINCT DZIEN ORDER BY DZIEN) AS dni,
                    ARRAY_AGG(DISTINCT GODZINA ORDER BY GODZINA) AS godziny,
                    ARRAY_AGG(DISTINCT PORA_DNIA ORDER BY PORA_DNIA) AS pory_dnia,
                    MIN(PELNA_DATA) AS pierwsza_data,
                    MAX(PELNA_DATA) AS ostatnia_data
                FROM CZAS
            """)

            # pobranie wyniku zapytania
            czas = kursor.fetchone()

    # zwrocenie danych w formacie json
    return jsonify(czas)