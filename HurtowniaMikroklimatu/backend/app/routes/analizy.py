from flask import Blueprint, jsonify, request
from ..baza import polacz_z_baza

# utworzenie grupy endpointow analitycznych
analizy_bp = Blueprint("analizy", __name__)


# 1. operacja olap - grupowanie
# porownanie warunkow srodowiskowych w szklarniach na gruntach rolnych i obszarach lesnych
# przypisanie adresu url i metody get
@analizy_bp.route("/analizy/typy-obiektow", methods=["GET"])
def analiza_typow_obiektow():

    # pobranie opcjonalnego parametru roku
    rok = request.args.get("rok", type=int)

    # sprawdzenie poprawnosci parametru roku
    if "rok" in request.args and rok is None:
        return jsonify({"blad": "Nieprawidlowy rok"}), 400

    # przygotowanie warunkow filtrowania
    where = ""

    # przygotowanie listy parametrow
    parametry = []

    # dodanie filtrowania wedlug roku
    if rok is not None:
        where = "WHERE c.ROK = %s"
        parametry.append(rok)

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # agregacja pomiarow wedlug typu obiektu
            kursor.execute(f"""
                SELECT
                    o.TYP_OBIEKTU,
                    COUNT(*) AS liczba_pomiarow,

                    ROUND(AVG(p.WARTOSC_TEMPERATURA_POWIETRZA_C), 2)
                        AS srednia_temperatura,

                    MIN(p.WARTOSC_TEMPERATURA_POWIETRZA_C)
                        AS minimalna_temperatura,

                    MAX(p.WARTOSC_TEMPERATURA_POWIETRZA_C)
                        AS maksymalna_temperatura,

                    ROUND(AVG(p.WARTOSC_WILGOTNOSC_POWIETRZA), 2)
                        AS srednia_wilgotnosc_powietrza,

                    ROUND(AVG(p.WARTOSC_WILGOTNOSC_GRUNTU), 2)
                        AS srednia_wilgotnosc_gruntu,

                    ROUND(AVG(p.WARTOSC_CO2), 2)
                        AS srednie_co2,

                    ROUND(AVG(p.WARTOSC_PH), 2)
                        AS srednie_ph,

                    ROUND(AVG(p.WARTOSC_EC), 2)
                        AS srednie_ec

                FROM POMIAR_SRODOWISKOWY p

                JOIN CZAS c
                    ON p.ID_CZASU = c.ID_CZASU

                JOIN STREFA_UPRAWY s
                    ON p.ID_STREFY = s.ID_STREFY

                JOIN OBIEKT_POMIAROWY o
                    ON s.ID_OBIEKTU = o.ID_OBIEKTU

                {where}

                GROUP BY o.TYP_OBIEKTU
                ORDER BY o.TYP_OBIEKTU

            """, parametry)

            # pobranie wynikow analizy
            wyniki = kursor.fetchall()

    # zwrocenie wynikow w formacie json
    return jsonify(wyniki)







# 2. operacja olap - grupowanie
# agregowaniu danych z nizszego poziomu szczegolowosci do wyzszego na podstawie hierarchii wymiaru czasu
# przypisanie adresu url i metody get
@analizy_bp.route("/analizy/rollup", methods=["GET"])
def analiza_rollup():

    # pobranie opcjonalnych parametrow filtrowania
    rok = request.args.get("rok", type=int)
    typ_obiektu = request.args.get("typ_obiektu")

    # sprawdzenie poprawnosci parametru roku
    if "rok" in request.args and rok is None:
        return jsonify({"blad": "Nieprawidlowy rok"}), 400

    # lista dopuszczalnych typow obiektow
    typy_obiektow = [
        "SZKLARNIA",
        "GRUNT_ROLNY",
        "OBSZAR_LESNY"
    ]

    # sprawdzenie poprawnosci typu obiektu
    if typ_obiektu is not None and typ_obiektu not in typy_obiektow:
        return jsonify({"blad": "Nieprawidlowy typ obiektu"}), 400

    # przygotowanie listy warunkow i parametrow
    warunki = []
    parametry = []

    # dodanie filtrowania wedlug roku
    if rok is not None:
        warunki.append("c.ROK = %s")
        parametry.append(rok)

    # dodanie filtrowania wedlug typu obiektu
    if typ_obiektu is not None:
        warunki.append("o.TYP_OBIEKTU = %s")
        parametry.append(typ_obiektu)

    # przygotowanie klauzuli where
    where = ""

    # polaczenie warunkow operatorem and
    if warunki:
        where = "WHERE " + " AND ".join(warunki)

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # agregacja pomiarow na kolejnych poziomach czasu
            kursor.execute(f"""
                SELECT
                    c.ROK,
                    c.KWARTAL,
                    c.MIESIAC,

                    GROUPING(c.ROK, c.KWARTAL, c.MIESIAC)
                        AS poziom_agregacji,

                    COUNT(*) AS liczba_pomiarow,

                    ROUND(AVG(p.WARTOSC_TEMPERATURA_POWIETRZA_C), 2)
                        AS srednia_temperatura,

                    ROUND(AVG(p.WARTOSC_WILGOTNOSC_POWIETRZA), 2)
                        AS srednia_wilgotnosc,

                    ROUND(AVG(p.WARTOSC_CO2), 2)
                        AS srednie_co2

                FROM POMIAR_SRODOWISKOWY p

                JOIN CZAS c
                    ON p.ID_CZASU = c.ID_CZASU

                JOIN STREFA_UPRAWY s
                    ON p.ID_STREFY = s.ID_STREFY

                JOIN OBIEKT_POMIAROWY o
                    ON s.ID_OBIEKTU = o.ID_OBIEKTU

                {where}

                GROUP BY ROLLUP (
                    c.ROK,
                    c.KWARTAL,
                    c.MIESIAC
                )

                ORDER BY
                    c.ROK NULLS LAST,
                    c.KWARTAL NULLS LAST,
                    c.MIESIAC NULLS LAST

            """, parametry)

            # pobranie wynikow analizy
            wyniki = kursor.fetchall()

    # zwrocenie wynikow w formacie json
    return jsonify(wyniki)



# 3 operacja olap - rozwijanie drill down
# przechodzimy od danych zagregowanych do danych o coraz wiekszym poziomie szczegolowosci
# od roku do godziny

# przypisanie adresu url i metody get
@analizy_bp.route("/analizy/drilldown", methods=["GET"])
def analiza_drilldown():

    # pobranie poziomu szczegolowosci analizy
    poziom = request.args.get("poziom", "rok")

    # powiazanie poziomow szczegolowosci z kolumnami sql
    poziomy = {
        "rok": "c.ROK",
        "kwartal": "c.ROK, c.KWARTAL",
        "miesiac": "c.ROK, c.KWARTAL, c.MIESIAC",
        "dzien": "c.ROK, c.KWARTAL, c.MIESIAC, c.DZIEN",
        "godzina": "c.ROK, c.KWARTAL, c.MIESIAC, c.DZIEN, c.GODZINA"
    }

    # sprawdzenie poprawnosci poziomu szczegolowosci
    if poziom not in poziomy:
        return jsonify({"blad": "Nieprawidlowy poziom szczegolowosci"}), 400

    # pobranie kolumn dla wybranego poziomu
    kolumny = poziomy[poziom]

    # przygotowanie listy warunkow i parametrow
    warunki = []
    parametry = []

    # powiazanie filtrow z kolumnami bazy danych
    filtry = {
        "rok": ("c.ROK", int),
        "kwartal": ("c.KWARTAL", int),
        "miesiac": ("c.MIESIAC", int),
        "dzien": ("c.DZIEN", int),
        "typ_obiektu": ("o.TYP_OBIEKTU", str),
        "id_obiektu": ("s.ID_OBIEKTU", int),
        "id_strefy": ("p.ID_STREFY", int)
    }

    # przejscie przez wszystkie dostepne filtry
    for nazwa, (kolumna, typ) in filtry.items():

        # sprawdzenie czy filtr zostal przekazany
        if nazwa in request.args:

            # pobranie wartosci filtra
            wartosc = request.args.get(nazwa, type=typ)

            # sprawdzenie poprawnosci typu wartosci
            if wartosc is None:
                return jsonify({"blad": f"Nieprawidlowy filtr: {nazwa}"}), 400

            # dodanie warunku filtrowania
            warunki.append(f"{kolumna} = %s")

            # dodanie wartosci parametru
            parametry.append(wartosc)

    # przygotowanie klauzuli where
    where = ""

    # polaczenie warunkow operatorem and
    if warunki:
        where = "WHERE " + " AND ".join(warunki)

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # agregacja pomiarow wedlug wybranego poziomu czasu
            kursor.execute(f"""
                SELECT
                    {kolumny},

                    COUNT(*) AS liczba_pomiarow,

                    ROUND(AVG(p.WARTOSC_TEMPERATURA_POWIETRZA_C), 2)
                        AS srednia_temperatura,

                    ROUND(AVG(p.WARTOSC_WILGOTNOSC_POWIETRZA), 2)
                        AS srednia_wilgotnosc,

                    ROUND(AVG(p.WARTOSC_CO2), 2)
                        AS srednie_co2

                FROM POMIAR_SRODOWISKOWY p

                JOIN CZAS c
                    ON p.ID_CZASU = c.ID_CZASU

                JOIN STREFA_UPRAWY s
                    ON p.ID_STREFY = s.ID_STREFY

                JOIN OBIEKT_POMIAROWY o
                    ON s.ID_OBIEKTU = o.ID_OBIEKTU

                {where}

                GROUP BY {kolumny}
                ORDER BY {kolumny}

            """, parametry)

            # pobranie wynikow analizy
            wyniki = kursor.fetchall()

    # zwrocenie poziomu szczegolowosci i wynikow
    return jsonify({
        "poziom": poziom,
        "wyniki": wyniki
    })


# 4. operacja olap - slice
# ustalamy jedna wartosc wybranego wymiaru hurtowni danych przy zachowaniu pozostalych wymiarow


# przypisanie adresu url i metody get
@analizy_bp.route("/analizy/slice", methods=["GET"])
def analiza_slice():

    # pobranie gatunku rosliny
    gatunek = request.args.get("gatunek")

    # sprawdzenie czy podano gatunek rosliny
    if not gatunek or not gatunek.strip():
        return jsonify({"blad": "Nie podano gatunku rosliny"}), 400

    # usuniecie zbednych spacji
    gatunek = gatunek.strip()

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # analiza pomiarow dla wybranego gatunku rosliny
            kursor.execute("""
                SELECT
                    r.GATUNEK,
                    c.ROK,
                    c.MIESIAC,
                    o.TYP_OBIEKTU,

                    COUNT(*) AS liczba_pomiarow,

                    ROUND(AVG(p.WARTOSC_TEMPERATURA_POWIETRZA_C), 2)
                        AS srednia_temperatura,

                    ROUND(AVG(p.WARTOSC_WILGOTNOSC_POWIETRZA), 2)
                        AS srednia_wilgotnosc_powietrza,

                    ROUND(AVG(p.WARTOSC_WILGOTNOSC_GRUNTU), 2)
                        AS srednia_wilgotnosc_gruntu,

                    ROUND(AVG(p.WARTOSC_PH), 2)
                        AS srednie_ph,

                    ROUND(AVG(p.WARTOSC_CO2), 2)
                        AS srednie_co2,

                    ROUND(AVG(p.WARTOSC_AZOTU), 2)
                        AS sredni_azot,

                    ROUND(AVG(p.WARTOSC_FOSFORU), 2)
                        AS sredni_fosfor,

                    ROUND(AVG(p.WARTOSC_POTASU), 2)
                        AS sredni_potas

                FROM POMIAR_SRODOWISKOWY p

                JOIN CZAS c
                    ON p.ID_CZASU = c.ID_CZASU

                JOIN STREFA_UPRAWY s
                    ON p.ID_STREFY = s.ID_STREFY

                JOIN ROSLINA r
                    ON s.ID_ROSLINY = r.ID_ROSLINY

                JOIN OBIEKT_POMIAROWY o
                    ON s.ID_OBIEKTU = o.ID_OBIEKTU

                WHERE LOWER(r.GATUNEK) = LOWER(%s)

                GROUP BY
                    r.GATUNEK,
                    c.ROK,
                    c.MIESIAC,
                    o.TYP_OBIEKTU

                ORDER BY
                    c.ROK,
                    c.MIESIAC,
                    o.TYP_OBIEKTU

            """, (gatunek,))

            # pobranie wynikow analizy
            wyniki = kursor.fetchall()

    # zwrocenie wybranego gatunku i wynikow analizy
    return jsonify({
        "gatunek": gatunek,
        "wyniki": wyniki
    })

# 5. operacja olap - Dice (zawezenie) inaczej podzbiór wymiarów
# polega na wybraniu podzbioru danych poprzez jednoczesne ograniczenie kilku wymiarow hurtowni

# przypisanie adresu url i metody get
@analizy_bp.route("/analizy/dice", methods=["GET"])
def analiza_dice():

    # przygotowanie listy warunkow filtrowania
    warunki = []

    # przygotowanie listy parametrow sql
    parametry = []

    # powiazanie filtrow z warunkami sql i typami danych
    filtry = {
        "rok": ("c.ROK = %s", int),
        "miesiac_od": ("c.MIESIAC >= %s", int),
        "miesiac_do": ("c.MIESIAC <= %s", int),
        "typ_obiektu": ("o.TYP_OBIEKTU = %s", str),
        "wojewodztwo": ("o.WOJEWODZTWO = %s", str),
        "gatunek": ("LOWER(r.GATUNEK) = LOWER(%s)", str),
        "id_czujnika": ("p.ID_CZUJNIKA = %s", int),
        "temperatura_od": ("p.WARTOSC_TEMPERATURA_POWIETRZA_C >= %s", float),
        "temperatura_do": ("p.WARTOSC_TEMPERATURA_POWIETRZA_C <= %s", float)
    }

    # przejscie przez wszystkie dostepne filtry
    for nazwa, (warunek, typ) in filtry.items():

        # sprawdzenie czy filtr zostal przekazany
        if nazwa in request.args:

            # pobranie i konwersja wartosci filtra
            wartosc = request.args.get(nazwa, type=typ)

            # sprawdzenie poprawnosci wartosci
            if wartosc is None:
                return jsonify({"blad": f"Nieprawidlowy filtr: {nazwa}"}), 400

            # dodanie warunku filtrowania
            warunki.append(warunek)

            # dodanie wartosci parametru
            parametry.append(wartosc)

    # przygotowanie klauzuli where
    where = ""

    # polaczenie warunkow operatorem and
    if warunki:
        where = "WHERE " + " AND ".join(warunki)

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # agregacja pomiarow spelniajacych warunki
            kursor.execute(f"""
                SELECT
                    c.ROK,
                    c.MIESIAC,
                    o.TYP_OBIEKTU,
                    o.WOJEWODZTWO,
                    r.GATUNEK,

                    COUNT(*) AS liczba_pomiarow,

                    ROUND(AVG(p.WARTOSC_TEMPERATURA_POWIETRZA_C), 2)
                        AS srednia_temperatura,

                    ROUND(AVG(p.WARTOSC_WILGOTNOSC_POWIETRZA), 2)
                        AS srednia_wilgotnosc_powietrza,

                    ROUND(AVG(p.WARTOSC_WILGOTNOSC_GRUNTU), 2)
                        AS srednia_wilgotnosc_gruntu,

                    ROUND(AVG(p.WARTOSC_CO2), 2)
                        AS srednie_co2,

                    ROUND(AVG(p.WARTOSC_PH), 2)
                        AS srednie_ph,

                    ROUND(AVG(p.WARTOSC_EC), 2)
                        AS srednie_ec,

                    ROUND(AVG(p.WARTOSC_NATEZENIA_SWIATLA_LUX), 2)
                        AS srednie_natezenie_swiatla

                FROM POMIAR_SRODOWISKOWY p

                JOIN CZAS c
                    ON p.ID_CZASU = c.ID_CZASU

                JOIN STREFA_UPRAWY s
                    ON p.ID_STREFY = s.ID_STREFY

                JOIN OBIEKT_POMIAROWY o
                    ON s.ID_OBIEKTU = o.ID_OBIEKTU

                JOIN ROSLINA r
                    ON s.ID_ROSLINY = r.ID_ROSLINY

                {where}

                GROUP BY
                    c.ROK,
                    c.MIESIAC,
                    o.TYP_OBIEKTU,
                    o.WOJEWODZTWO,
                    r.GATUNEK

                ORDER BY
                    c.ROK,
                    c.MIESIAC,
                    o.TYP_OBIEKTU,
                    o.WOJEWODZTWO,
                    r.GATUNEK

            """, parametry)

            # pobranie wynikow analizy
            wyniki = kursor.fetchall()

    # zwrocenie zastosowanych filtrow i wynikow
    return jsonify({
        "filtry": request.args.to_dict(),
        "wyniki": wyniki
    })


# 6. operajca olap - pivot (obracanie)
# polega na zmianie sposobu prezentowania danych wielowymiarowych poprzez przeksztalcenie wartosci jednego wymiaru z wierszy w kolumny

# przypisanie adresu url i metody get
@analizy_bp.route("/analizy/pivot", methods=["GET"])
def analiza_pivot():

    # pobranie parametrow analizy
    rok = request.args.get("rok", type=int)
    miara = request.args.get("miara", "temperatura_powietrza")

    # powiazanie nazw miar z kolumnami bazy danych
    miary = {
        "temperatura_powietrza": "p.WARTOSC_TEMPERATURA_POWIETRZA_C",
        "temperatura_gruntu": "p.WARTOSC_TEMPERATURA_GRUNTU_C",
        "wilgotnosc_powietrza": "p.WARTOSC_WILGOTNOSC_POWIETRZA",
        "wilgotnosc_gruntu": "p.WARTOSC_WILGOTNOSC_GRUNTU",
        "co2": "p.WARTOSC_CO2",
        "ph": "p.WARTOSC_PH",
        "ec": "p.WARTOSC_EC",
        "swiatlo": "p.WARTOSC_NATEZENIA_SWIATLA_LUX",
        "azot": "p.WARTOSC_AZOTU",
        "fosfor": "p.WARTOSC_FOSFORU",
        "potas": "p.WARTOSC_POTASU"
    }

    # sprawdzenie poprawnosci parametru roku
    if "rok" in request.args and rok is None:
        return jsonify({"blad": "Nieprawidlowy rok"}), 400

    # sprawdzenie poprawnosci wybranej miary
    if miara not in miary:
        return jsonify({"blad": "Nieprawidlowa miara"}), 400

    # pobranie kolumny odpowiadajacej wybranej mierze
    kolumna = miary[miara]

    # przygotowanie klauzuli where
    where = ""

    # przygotowanie listy parametrow sql
    parametry = []

    # dodanie filtrowania wedlug roku
    if rok is not None:
        where = "WHERE c.ROK = %s"
        parametry.append(rok)

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # przeksztalcenie typow obiektow w kolumny
            kursor.execute(f"""
                SELECT
                    c.ROK,
                    c.MIESIAC,

                    ROUND(
                        AVG({kolumna}) FILTER (
                            WHERE o.TYP_OBIEKTU = 'SZKLARNIA'
                        ), 2
                    ) AS szklarnia,

                    ROUND(
                        AVG({kolumna}) FILTER (
                            WHERE o.TYP_OBIEKTU = 'GRUNT_ROLNY'
                        ), 2
                    ) AS grunt_rolny,

                    ROUND(
                        AVG({kolumna}) FILTER (
                            WHERE o.TYP_OBIEKTU = 'OBSZAR_LESNY'
                        ), 2
                    ) AS obszar_lesny

                FROM POMIAR_SRODOWISKOWY p

                JOIN CZAS c
                    ON p.ID_CZASU = c.ID_CZASU

                JOIN STREFA_UPRAWY s
                    ON p.ID_STREFY = s.ID_STREFY

                JOIN OBIEKT_POMIAROWY o
                    ON s.ID_OBIEKTU = o.ID_OBIEKTU

                {where}

                GROUP BY
                    c.ROK,
                    c.MIESIAC

                ORDER BY
                    c.ROK,
                    c.MIESIAC

            """, parametry)

            # pobranie wynikow analizy
            wyniki = kursor.fetchall()

    # zwrocenie wybranej miary i wynikow analizy
    return jsonify({
        "miara": miara,
        "wyniki": wyniki
    })

# 7. operacja olap , zapytanie analityczne - porownanie z optymalnymi warunkami roslin

# przypisanie adresu url i metody get
@analizy_bp.route("/analizy/optimum", methods=["GET"])
def analiza_optimum():

    # pobranie parametrow analizy
    rok = request.args.get("rok", type=int)
    miara = request.args.get("miara", "temperatura")
    wymiary = request.args.get("wymiary", "gatunek")
    tolerancja = request.args.get("tolerancja", 2.0, type=float)

    # powiazanie miar z wartosciami pomiarowymi i optymalnymi
    miary = {
        "temperatura": (
            "p.WARTOSC_TEMPERATURA_POWIETRZA_C",
            "r.OPTYMALNA_TEMPERATURA_C"
        ),
        "wilgotnosc": (
            "p.WARTOSC_WILGOTNOSC_POWIETRZA",
            "r.OPTYMALNA_WILGOTNOSC"
        ),
        "co2": (
            "p.WARTOSC_CO2",
            "r.OPTYMALNE_CO2"
        ),
        "ph": (
            "p.WARTOSC_PH",
            "r.OPTYMALNE_PH"
        ),
        "ec": (
            "p.WARTOSC_EC",
            "r.OPTYMALNE_EC"
        )
    }

    # powiazanie wymiarow z kolumnami bazy danych
    dostepne_wymiary = {
        "rok": "c.ROK",
        "kwartal": "c.KWARTAL",
        "miesiac": "c.MIESIAC",
        "pora_dnia": "c.PORA_DNIA",
        "gatunek": "r.GATUNEK",
        "odmiana": "r.ODMIANA",
        "typ_obiektu": "o.TYP_OBIEKTU",
        "wojewodztwo": "o.WOJEWODZTWO",
        "obiekt": "o.ID_OBIEKTU",
        "strefa": "s.ID_STREFY",
        "czujnik": "p.ID_CZUJNIKA"
    }

    # sprawdzenie poprawnosci roku
    if "rok" in request.args and rok is None:
        return jsonify({"blad": "Nieprawidlowy rok"}), 400

    # sprawdzenie poprawnosci miary
    if miara not in miary:
        return jsonify({"blad": "Nieprawidlowa miara"}), 400

    # sprawdzenie poprawnosci tolerancji
    if not 0 <= tolerancja < float("inf"):
        return jsonify({"blad": "Nieprawidlowa tolerancja"}), 400

    # sprawdzenie czy tolerancja jest liczba
    if "tolerancja" in request.args:
        if request.args.get("tolerancja", type=float) is None:
            return jsonify({"blad": "Nieprawidlowa tolerancja"}), 400

    # rozdzielenie wymiarow przekazanych w adresie url
    wybrane_wymiary = [
        wymiar.strip() for wymiar in wymiary.split(",")
    ]

    # sprawdzenie poprawnosci wybranych wymiarow
    for wymiar in wybrane_wymiary:
        if wymiar not in dostepne_wymiary:
            return jsonify({"blad": f"Nieprawidlowy wymiar: {wymiar}"}), 400

    # usuniecie powtarzajacych sie wymiarow
    wybrane_wymiary = list(dict.fromkeys(wybrane_wymiary))

    # przygotowanie kolumn grupowania
    kolumny = ", ".join(
        dostepne_wymiary[wymiar]
        for wymiar in wybrane_wymiary
    )

    # pobranie kolumny pomiarowej i optymalnej
    pomiar, optimum = miary[miara]

    # przygotowanie klauzuli where
    where = ""

    # dodanie tolerancji do listy parametrow sql
    parametry = [tolerancja, tolerancja]

    # dodanie filtrowania wedlug roku
    if rok is not None:
        where = "WHERE c.ROK = %s"
        parametry.append(rok)

    # nawiazanie polaczenia z baza danych
    with polacz_z_baza() as polaczenie:

        # utworzenie kursora do wykonywania zapytan sql
        with polaczenie.cursor() as kursor:

            # porownanie pomiarow z wartosciami optymalnymi
            kursor.execute(f"""
                SELECT
                    {kolumny},

                    COUNT(*) AS liczba_pomiarow,

                    ROUND(AVG({pomiar}), 2)
                        AS sredni_pomiar,

                    ROUND(AVG({optimum}), 2)
                        AS srednie_optimum,

                    ROUND(AVG({pomiar} - {optimum}), 2)
                        AS srednie_odchylenie,

                    ROUND(AVG(ABS({pomiar} - {optimum})), 2)
                        AS srednie_odchylenie_bezwzgledne,

                    COUNT(*) FILTER (
                        WHERE ABS({pomiar} - {optimum}) <= %s
                    ) AS pomiary_w_normie,

                    COUNT(*) FILTER (
                        WHERE ABS({pomiar} - {optimum}) > %s
                    ) AS pomiary_poza_norma

                FROM POMIAR_SRODOWISKOWY p

                JOIN CZAS c
                    ON p.ID_CZASU = c.ID_CZASU

                JOIN STREFA_UPRAWY s
                    ON p.ID_STREFY = s.ID_STREFY

                JOIN ROSLINA r
                    ON s.ID_ROSLINY = r.ID_ROSLINY

                JOIN OBIEKT_POMIAROWY o
                    ON s.ID_OBIEKTU = o.ID_OBIEKTU

                {where}

                GROUP BY {kolumny}
                ORDER BY {kolumny}

            """, parametry)

            # pobranie wynikow analizy
            wyniki = kursor.fetchall()

    # zwrocenie konfiguracji i wynikow analizy
    return jsonify({
        "miara": miara,
        "wymiary": wybrane_wymiary,
        "tolerancja": tolerancja,
        "wyniki": wyniki
    })

