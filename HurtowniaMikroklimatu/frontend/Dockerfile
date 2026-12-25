# Pobierasz lekki obraz Linux Alpine z Node.js 24
FROM node:24-alpine

# ustawienie katalogu roboczego
WORKDIR /app

# skopiowanie plikow zaleznosci
COPY package*.json ./

# instalacja zaleznosci
RUN npm ci

# skopiowanie kodu aplikacji frontendu do obrazu
COPY . .

# udostepnienie portu vite
EXPOSE 5173

# Określenie polecenia uruchamiajacego podczas startu kontenera
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
# adres 0.0.0.0 pozwala serwerowi vite przyjmowac połaczenia spoza kontenera