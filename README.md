# API Campaign

API REST para gestión y envío masivo de campañas de mensajes con control de rate limit por minuto y procesamiento en background.

---

## Stack

- **Node.js + Express** — servidor y rutas
- **PostgreSQL** — base de datos relacional
- **Docker** — contenedorización para DB, pgAdmin y App
- **Job con setInterval** — procesamiento en background respetando rate limit

---

## Cómo correrlo (con Docker)

La forma más rápida de iniciar el proyecto es usando Docker Compose. Esto levantará la base de datos, pgAdmin y la API automáticamente, incluyendo migraciones y seeders.

### 1. Requisitos
- Docker y Docker Compose instalados.

### 2. Clonar e iniciar
```bash
git clone <repo_url>
cd api-campaign
docker-compose up --build
```

- **API**: `http://localhost:3000`
- **pgAdmin**: `http://localhost:5050`
  - **Usuario**: `admin@admin.com`
  - **Contraseña**: `admin`

---

## Desarrollo Local (sin Docker)

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus credenciales de Postgres local
```

### 3. Migraciones y Seeds
```bash
npm run migrate
npm run seed
```

### 4. Iniciar servidor
```bash
npm run dev
```

---

## Endpoints

| Método | Endpoint                  | Descripción       |
| ------ | ------------------------- | ----------------- |
| `POST` | `/campaigns`              | Crear campaña     |
| `POST` | `/campaigns/:id/contacts` | Agregar contactos |
| `POST` | `/campaigns/:id/start`    | Iniciar campaña   |
| `POST` | `/campaigns/:id/pause`    | Pausar campaña    |
| `POST` | `/campaigns/:id/resume`   | Reanudar campaña  |
| `GET`  | `/campaigns/:id/progress` | Ver progreso      |

> **Nota**: El prefijo `/api` depende de cómo se carguen las rutas en `app.js`. (Ver sección de Postman para ejemplos detallados).

---

## Postman

1. Importa el archivo `postman_collection.json` en Postman.
2. Asegúrate de que la variable `base_url` en la colección apunte a `http://localhost:3000`.

### Ejemplos de uso:

#### Crear Campaña
**POST** `/campaigns`
```json
{
    "name": "Campaña de Verano",
    "rate_limit_per_minute": 10
}
```

#### Agregar Contactos
**POST** `/campaigns/1/contacts`
```json
{
    "contacts": [
        { "name": "Juan Perez", "phone": "+573001234567" },
        { "name": "Maria Garcia", "phone": "+573009876543" }
    ]
}
```
