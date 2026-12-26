# RISE 2027

React, Vite, and Tailwind CSS site for the IIIT-Bangalore RISE 2027 open house, featuring a built-in participant registration & payment confirmation flow (`/register`), a user-scoped profile & pass portal (`/register?tab=pass`), an Admin Mode dashboard with jQuery search & CSV/JSON export (`/admin`), and a PostgreSQL-ready Node.js API.

## Local Development

Run the registration API and Vite frontend together in two terminals:

```bash
npm install
npm run dev:api
npm run dev
```

Or check linting and production build:

```bash
npm run lint
npm run build
```

## PostgreSQL Readiness

- [db/schema.sql](db/schema.sql): PostgreSQL DDL for the `registrations` table (including `payment_confirmed`).
- [server/repository.js](server/repository.js): Repository abstraction with `fromDbRow`/`toDbRow` mappers ready to connect to your external PostgreSQL server via `DATABASE_URL` (see `.env.example`).

## Key API Endpoints

- `POST /api/registrations` — Create registration (always starts as payment pending) & issue user token
- `POST /api/user/login` — Authenticate returning participant & issue user token
- `GET /api/user/profile` — Fetch only the authenticated user's own profile & payment status
- `POST /api/admin/login` — Authenticate Admin Mode (set `ADMIN_PASSCODE` in the environment before going public)
- `GET /api/admin/registrations` — Pull all participants & payment/designation summary stats
- `PATCH /api/admin/registrations/:id/payment` — Toggle `paymentConfirmed` status
- `GET /api/admin/export` — Download all participants as CSV

## Docker (Frontend + API)

```bash
docker compose up --build -d
```

Before the site goes public, create a `.env` file next to `docker-compose.yml` containing
`ADMIN_PASSCODE=your-own-passcode` and run the command again.

- Website: [http://localhost:8080](http://localhost:8080)
- Registration & User Profile: [http://localhost:8080/register](http://localhost:8080/register)
- Admin Mode Dashboard: [http://localhost:8080/admin](http://localhost:8080/admin)
