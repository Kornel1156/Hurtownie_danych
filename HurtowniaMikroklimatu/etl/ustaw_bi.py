import os
import json
import time
from pathlib import Path
from urllib.request import Request, ProxyHandler, build_opener
from urllib.error import HTTPError, URLError

root = Path("/projekt")
stan = Path("/stan/pulpit.json")
http = build_opener(ProxyHandler({}))


def zapisz(dane):
    tmp = stan.with_suffix(".tmp.json")
    tmp.write_text(json.dumps(dane), encoding="utf-8")
    tmp.replace(stan)


def api(sciezka, dane=None, sesja=None, metoda=None):
    naglowki = {"Content-Type": "application/json"}
    if sesja:
        naglowki["X-Metabase-Session"] = sesja
    tresc = json.dumps(dane).encode() if dane is not None else None
    req = Request("http://metabase:3000/api/" + sciezka, tresc, naglowki, method=metoda)
    with http.open(req, timeout=90) as odp:
        return json.loads(odp.read() or b"{}")


def czekaj():
    for _ in range(240):
        try:
            if api("health").get("status") == "ok":
                return
        except (URLError, OSError, ValueError):
            pass
        time.sleep(2)
    raise RuntimeError("Metabase nie wystartował. Sprawdź docker compose logs --tail=30 metabase")


def przygotuj_bi():
    cfg = os.environ
    czekaj()
    start = api("session/properties").get("setup-token")
    if start and not all(cfg.get(k) for k in ("METABASE_ADMIN_PASSWORD", "METABASE_ADMIN_EMAIL", "METABASE_READ_PASSWORD")):
        raise SystemExit("Nowa instalacja wymaga zmiennych METABASE_ADMIN_EMAIL, METABASE_ADMIN_PASSWORD i METABASE_READ_PASSWORD. Sprawdź README.")
    if not cfg.get("METABASE_ADMIN_PASSWORD"):
        print("Zachowuję ręczną konfigurację Metabase")
        return
    if start:
        zapisz({"karty": {}})
    elif not stan.exists():
        print("Metabase jest już skonfigurowany. Pomijam instalację.")
        return
    s = json.loads(stan.read_text())
    if s.get("gotowe"):
        print("Dashboard już skonfigurowany")
        return
    email, haslo = cfg["METABASE_ADMIN_EMAIL"], cfg["METABASE_ADMIN_PASSWORD"]
    if start:
        api("setup", {"token": start, "user": {"email": email, "password": haslo,
            "first_name": "Administrator", "last_name": "Hurtowni", "site_name": "Mikroklimat"},
            "prefs": {"site_name": "Mikroklimat", "allow_tracking": False},
            "database": None})
    sesja = api("session", {"username": email, "password": haslo})["id"]
    try:
        buduj(s, cfg, sesja)
    finally:
        try:
            api("session", sesja=sesja, metoda="DELETE")
        except OSError:
            pass


def buduj(s, cfg, sesja):
    # zapamietaj identyfikatory aby wznowic przerwany import
    def post(url, dane):
        return api(url, dane, sesja)["id"]

    if "baza" not in s:
        s["baza"] = post("database", {"name": "Hurtownia Mikroklimatu", "engine": "postgres",
            "details": {"host": "postgres", "port": 5432, "dbname": cfg["POSTGRES_DB"],
                        "user": "metabase_odczyt", "password": cfg["METABASE_READ_PASSWORD"],
                        "ssl": False, "tunnel-enabled": False}})
        zapisz(s)
    if "pulpit" not in s:
        s["pulpit"] = post("dashboard", {"name": "Analiza mikroklimatu"})
        zapisz(s)

    filtry = {"rok": "Rok", "miesiac": "Miesiąc", "typ_obiektu": "Typ obiektu", "wojewodztwo": "Województwo"}
    liczby = {"rok", "miesiac"}
    parametry = [{"id": n, "slug": n, "name": opis, "type": "number/=" if n in liczby else "string/=",
                  "sectionId": "number" if n in liczby else "string", "isMultiSelect": False}
                 for n, opis in filtry.items()]
    nazwy = ["Liczba pomiarów", "Temperatura powietrza (°C)", "Wilgotność powietrza (%)",
             "Stężenie CO₂ (ppm)", "Miesięczna temperatura powietrza (°C)",
             "Miesięczna wilgotność powietrza (%)", "CO₂ według typu obiektu (ppm)",
             "Średnie parametry gleby", "Zawartość NPK według gatunku"]
    karty = []
    for i, nazwa in enumerate(nazwy, 1):
        rodzaj = ["scalar"] * 4 + ["line", "line", "bar", "table", "bar"]
        if str(i) not in s["karty"]:
            tagi = {n: {"id": n, "name": n, "display-name": opis,
                         "type": "number" if n in liczby else "text"}
                    for n, opis in filtry.items()}
            pytanie = (root / "metabase" / f"{i}.sql").read_text(encoding="utf-8")
            wykres = {
                5: ("okres", ["Szklarnia", "Grunt rolny", "Obszar leśny"]),
                6: ("okres", ["Szklarnia", "Grunt rolny", "Obszar leśny"]),
                7: ("obiekt", ["CO₂ (ppm)"]),
                9: ("gatunek", ["Azot", "Fosfor", "Potas"])
            }.get(i)
            opcje = {"graph.dimensions": [wykres[0]], "graph.metrics": wykres[1]} if wykres else {}
            s["karty"][str(i)] = post("card", {"name": nazwa, "display": rodzaj[i-1],
                "visualization_settings": opcje, "dataset_query": {"database": s["baza"],
                "type": "native", "native": {"query": pytanie, "template-tags": tagi}}})
            zapisz(s)
        ident = s["karty"][str(i)]
        x, y, szer, wys = ((i-1)*6, 0, 6, 3) if i <= 4 else (
            ((i-5)%2)*12, 3+((i-5)//2)*6, 12, 6) if i <= 8 else (0, 15, 24, 7)
        karty.append({"id": -i, "card_id": ident, "row": y, "col": x, "size_x": szer, "size_y": wys,
            "visualization_settings": {}, "series": [], "parameter_mappings": [
                {"parameter_id": n, "card_id": ident, "target": ["variable", ["template-tag", n]]}
                for n in filtry]})
    url = "dashboard/" + str(s["pulpit"])
    if not s.get("uklad"):
        api(url, {"parameters": parametry, "dashcards": karty}, sesja, "PUT")
        if len(api(url, sesja=sesja).get("dashcards", [])) != 9:
            raise RuntimeError("Sprawdź układ pulpitu w Metabase.")
        s["uklad"] = True
        zapisz(s)
    api(url, {"enable_embedding": True, "embedding_params": {n: "enabled" for n in filtry}}, sesja, "PUT")
    pulpit = api(url, sesja=sesja)
    if not pulpit.get("enable_embedding") or len(pulpit.get("parameters", [])) != 4:
        raise RuntimeError("Sprawdź osadzanie i filtry pulpitu")
    s["gotowe"] = True
    zapisz(s)
    print("Gotowy dashboard", s["pulpit"])


if __name__ == "__main__":
    try:
        przygotuj_bi()
    except HTTPError as blad:
        raise SystemExit(f"Metabase HTTP {blad.code} dla {blad.url}")
