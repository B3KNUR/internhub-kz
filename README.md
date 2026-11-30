# InternHub KZ

InternHub KZ is a web app where university students in Kazakhstan find verified internships and entry-level jobs filtered by their major. Students register, browse vacancies and save the ones they like; an administrator adds, edits and deletes vacancies. It is a portfolio project built to run on your own machine.

## Tech stack

| Part     | Technology                                                                       |
| -------- | -------------------------------------------------------------------------------- |
| Backend  | Java 21, Spring Boot 3.5, Spring Web, Spring Data JPA, Spring Security (JWT), Maven |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, i18next (English and Russian) |
| Database | PostgreSQL 16 (H2 in tests)                                                      |
| Runtime  | Docker Compose, nginx                                                            |

## Features

**Students**

- Register with a major and log in
- Browse vacancies and filter them by major, "No experience" and "Verified only"
- Start with their own major selected
- Open a vacancy and apply on the employer's website
- Save vacancies and remove them from the saved list

**Admin**

- See all vacancies in a table
- Add, edit and delete vacancies, with a confirmation before deleting
- Mark vacancies as verified

Visitors can browse vacancies without an account. The interface is available in English and Russian.

## Run

You need Docker with Docker Compose.

```bash
cp .env.example .env
docker compose up --build
```

Open <http://localhost:3000>. The first build takes a few minutes.

To manage vacancies, log in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env` file.

On the first start the database receives eight sample vacancies. They are loaded again on a later start only if no vacancies are left.

**Stop**

```bash
docker compose down
```

**Reset all data**

```bash
docker compose down -v
```

## Configuration

All settings come from `.env`. The defaults in `.env.example` are meant for local use only.

| Variable              | Purpose                                                  |
| --------------------- | -------------------------------------------------------- |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Database credentials                        |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`     | Admin account, created on startup if missing |
| `JWT_SECRET`          | Token signing key, at least 32 characters                |
| `JWT_EXPIRATION`      | How long a login lasts, for example `24h`                |
| `FRONTEND_PORT`       | Web app port (default 3000)                              |
| `BACKEND_PORT`        | API port (default 8080)                                  |
| `CORS_ALLOWED_ORIGIN` | Origin allowed to call the API directly                  |
| `DB_HOST`, `DB_PORT`  | Database address for local development without Docker    |
| `FRONTEND_DEV_PORT`   | Vite dev server port (default 5173)                      |

Both ports are published on `127.0.0.1` only. The database port is not published.

Two settings are applied only once. Changing the database credentials needs a data reset (`docker compose down -v`). Changing `ADMIN_PASSWORD` does not update an existing admin account.

## Local dev without Docker

You need Java 21, Node.js 22.12 or newer and a local PostgreSQL server.

1. Create `.env` and the database (these commands use the default credentials):

   ```bash
   cp .env.example .env
   psql postgres -c "CREATE ROLE internhub LOGIN PASSWORD 'internhub_local_password';"
   createdb -O internhub internhub
   ```

2. Start the backend on <http://localhost:8080>:

   ```bash
   cd backend
   set -a; source ../.env; set +a
   ./mvnw spring-boot:run
   ```

3. In a second terminal, start the frontend on <http://localhost:5173>:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

The Vite dev server forwards `/api` requests to the backend.

**Checks**

```bash
cd backend && ./mvnw verify      # backend tests, using in-memory H2 (no database or Docker needed)
cd frontend && npm run build     # type check and production build
```

## API endpoints

Protected endpoints expect the header `Authorization: Bearer <token>`.

| Method | Path                           | Access  | Description                                   |
| ------ | ------------------------------ | ------- | --------------------------------------------- |
| POST   | `/api/auth/register`           | Public  | Create a student account and return a token   |
| POST   | `/api/auth/login`              | Public  | Log in and return a token, role and name      |
| GET    | `/api/vacancies`               | Public  | List vacancies, newest first                  |
| GET    | `/api/vacancies/{id}`          | Public  | Get one vacancy                               |
| GET    | `/api/me`                      | Student | Current student's profile                     |
| GET    | `/api/me/saved`                | Student | Saved vacancies                               |
| POST   | `/api/me/saved/{vacancyId}`    | Student | Save a vacancy                                |
| DELETE | `/api/me/saved/{vacancyId}`    | Student | Remove a saved vacancy                        |
| POST   | `/api/admin/vacancies`         | Admin   | Create a vacancy                              |
| PUT    | `/api/admin/vacancies/{id}`    | Admin   | Update a vacancy                              |
| DELETE | `/api/admin/vacancies/{id}`    | Admin   | Delete a vacancy                              |

`GET /api/vacancies` accepts the optional filters `major`, `noExperience=true` and `verifiedOnly=true`. Majors are `PHILOLOGY`, `LAW`, `INFORMATION_SYSTEMS`, `ECONOMICS` and `JOURNALISM`.

Errors use one format:

```json
{ "error": "Validation failed", "details": ["email: must be a well-formed email address"] }
```

## Project structure

```
.
├── backend/
│   ├── src/main/java/kz/internhub/
│   │   ├── config/        security, JWT, settings, startup data
│   │   ├── controller/    REST endpoints
│   │   ├── service/       business logic
│   │   ├── repository/    database access
│   │   ├── model/         entities and enums
│   │   ├── dto/           request and response objects
│   │   └── exception/     errors and the global handler
│   ├── src/main/resources/    application.yml, seed/vacancies.json
│   ├── src/test/              integration tests
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/           API client
│   │   ├── auth/          auth context and protected routes
│   │   ├── components/    shared UI
│   │   ├── hooks/         shared state logic
│   │   ├── i18n/          en.json, ru.json
│   │   ├── pages/         one file per page
│   │   └── utils/         formatting and validation
│   ├── nginx.conf.template
│   ├── tailwind.config.ts
│   └── Dockerfile
├── docs/screenshots/
├── docker-compose.yml
└── .env.example
```

## Screenshots

![Home page](docs/screenshots/home.png)
![Vacancy list](docs/screenshots/vacancies.png)
![Vacancy details](docs/screenshots/vacancy-details.png)
![Admin panel](docs/screenshots/admin.png)
