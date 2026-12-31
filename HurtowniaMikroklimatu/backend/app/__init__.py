from flask import Flask
from flask_cors import CORS
from .baza import polacz_z_baza
# import grupy endpointow analitycznych
from .routes.analizy import analizy_bp
# import grupy endpointow dotyczacych czasu
from .routes.czas import czas_bp
# import grupy endpointow dotyczacych czujnikow
from .routes.czujniki import czujniki_bp
from .routes.metabase import metabase_bp
# import grupy endpointow obiektow pomiarowych
from .routes.obiekty import obiekty_bp
# import grupy endpointow dotyczacych pomiarow
from .routes.pomiary import pomiary_bp
# import grupy endpointow dotyczacych roslin
from .routes.rosliny import rosliny_bp
# import grupy endpointow dotyczacych stref uprawy
from .routes.strefy import strefy_bp


# utworzenie aplikacji flask
def utworz_aplikacje():
    app = Flask(__name__)

    # konfiguracja komunikacji z frontendem
    CORS(app)
    # rejestracja endpointow czujnikow z prefiksem api
    app.register_blueprint(czujniki_bp, url_prefix="/api")
    # rejestracja endpointow obiektow pomiarowych
    app.register_blueprint(obiekty_bp, url_prefix="/api")
    # rejestracja endpointow dotyczacych roslin
    app.register_blueprint(rosliny_bp, url_prefix="/api")
    # rejestracja endpointow dotyczacych stref uprawy
    app.register_blueprint(strefy_bp, url_prefix="/api")
    # rejestracja endpointow dotyczacych czasu
    app.register_blueprint(czas_bp, url_prefix="/api")
    # rejestracja endpointow dotyczacych pomiarow
    app.register_blueprint(pomiary_bp, url_prefix="/api")
    # rejestracja endpointow analitycznych
    app.register_blueprint(analizy_bp, url_prefix="/api")

    # dostep do osadzonego pulpitu
    app.register_blueprint(metabase_bp, url_prefix="/api")

    # testowy endpoint
    @app.route("/", methods=["GET"])
    def index():
        return {"status": "Backend dziala poprawnie"}

    # sprawdzenie polaczenia z baza danych
    @app.route("/api/test", methods=["GET"])
    def test_bazy():
        with polacz_z_baza() as polaczenie:
            with polaczenie.cursor() as kursor:
                kursor.execute("""
                    SELECT current_database() AS baza,
                           current_user AS uzytkownik
                """)

                return kursor.fetchone()

    return app
