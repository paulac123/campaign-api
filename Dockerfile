FROM node:20-alpine

# Instalar dependencias necesarias para migraciones y espera
RUN apk add --no-cache bash postgresql-client

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Exponer el puerto
EXPOSE 3000

# Script para esperar a la DB, correr migraciones, seeders y luego la app
CMD until pg_isready -h db -p 5432 -U postgres; do echo "Waiting for database..."; sleep 2; done && \
    npm run migrate && \
    npm run seed && \
    npm start
