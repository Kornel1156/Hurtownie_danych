FROM python:3.13-slim

# ustawienie katalogu roboczego
WORKDIR /app

# skopiowanie pliku z zaleznosciami
COPY requirements.txt .

# instalacja zaleznosci
RUN pip install --no-cache-dir -r requirements.txt

# skopiowanie kodu backendu
COPY . .

# udostepnienie portu backendu
EXPOSE 5000

# uruchomienie aplikacji flask
CMD ["python", "run.py"]