import json
from pathlib import Path
import os
import time

import jwt
from flask import Blueprint, jsonify, request
from flask_cors import cross_origin

metabase_bp = Blueprint("metabase", __name__)
frontend = "http://localhost:5173"


# wydaj token tylko dla lokalnego pulpitu z konfiguracji
@metabase_bp.post("/metabase/token")
@cross_origin(origins=[frontend], supports_credentials=True)
def pobierz_token():
    if request.headers.get("Origin") != frontend:
        return jsonify(blad="Niedozwolone źródło żądania"), 403

    klucz = os.getenv("METABASE_SECRET_KEY", "").strip()
    numer = os.getenv("METABASE_DASHBOARD_ID", "2")
    # pobierz rzeczywisty numer pulpitu po instalacji
    alias = numer
    plik = Path("/stan/pulpit.json")
    if plik.is_file():
        stan = json.loads(plik.read_text())
        if not stan.get("gotowe"):
            return jsonify(blad="Trwa konfiguracja Metabase"), 503
        numer = str(stan["pulpit"])
    if len(klucz) < 32 or not numer.isdecimal() or int(numer) < 1:
        return jsonify(blad="Sprawdź konfigurację Metabase w pliku .env"), 503

    # odrzuc zadanie dotyczace innego zasobu
    dane = request.get_json(silent=True)
    if not isinstance(dane, dict) or dane.get("entityType") != "dashboard" or str(dane.get("entityId")) not in (alias, numer):
        return jsonify(blad="Niedostępny pulpit"), 403

    # podpisz dostep na dziesiec minut
    token = jwt.encode({
        "resource": {"dashboard": int(numer)},
        "params": {},
        "exp": int(time.time()) + 600
    }, klucz, algorithm="HS256")

    odpowiedz = jsonify(jwt=token)
    odpowiedz.headers["Cache-Control"] = "no-store"
    return odpowiedz
