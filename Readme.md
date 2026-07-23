# Eventim Backend Test

Welcome to the Eventim backend test for new hires (Mid Level). The purpose of this test is to evaluate how you work with an existing codebase and extend it with new functionality.

## Tech Stack

- Node 22
- Express JS
- PostgreSQL
- MongoDB
- Docker

This API uses two data sources: Events and Tickets are stored in PostgreSQL, and settings should be stored as documents in MongoDB.

## Requirements

- Docker with Docker Compose (to run the databases)
- NVM (to switch to the Node version used in the project)

## Setup

1. Fork this repository into your own GitHub account
2. Clone the fork to your machine
3. Run `nvm use` to switch to the correct Node version
4. Run `yarn install` to install dependencies (we use Yarn, not npm)
5. Copy `.env.example` to `.env` — the defaults match the Docker Compose config and work out of the box
6. Run `docker compose up -d` to start the databases

### Database setup

```bash
yarn migrations:latest   # run PostgreSQL migrations
yarn db:seed             # seed the database — run this multiple times to populate more data
```

> Note: each seed run inserts 100 events × 500 tickets (50,000 rows) using batch inserts with progress logs. Wait until the shell prompt returns before starting the API.

### Start the API

```bash
yarn start   # starts the server with nodemon on port 3000
yarn test    # run Jest unit tests
```

Verify it's running: `GET http://localhost:3000/health` should return `{ "status": "ok" }`.

## Tasks

### 1. Settings feature

Implement a settings feature backed by MongoDB (the Mongo instance is already running via Docker Compose):

- `GET /settings` — return the current settings document
- `POST /settings` — create or update the settings document

You decide the shape of the settings document. Look at the existing code structure to understand how the project is organized and follow the same patterns.

### 2. Tests

All new code you produce must be unit tested. Jest and ts-jest are already configured.

## Solution notes

Settings follow the existing factory / DAL / controller pattern:

- `GET /settings` / `POST /settings` backed by a MongoDB singleton document (`_id: app-settings`)
- Domain model + runtime validation in `src/entity/settings.ts` (`isSettings`)
- Defaults returned when no document exists (`structuredClone` to avoid shared nested refs)
- Unit tests for entity, DAL, and controllers (`yarn test`)

Existing endpoints:

- `GET /health`
- `GET /events` (PostgreSQL events + available tickets)

## Improvements branch (`feature/interview-improvements`)

Practical hardening for interview follow-ups:

- `GET /events?page=1&limit=12&q=madrid`
  - Offset pagination with `page`, `limit` (max 50), and optional search `q`
  - Response shape: `{ items, page, limit, total, totalPages, q }`
  - Tickets loaded in one batch (`WHERE event_id IN (...)`) to avoid N+1 queries
- Async controller wrapper + Express error middleware returning `{ error: 'Internal server error' }`
- Unit coverage for the paginated events controller
- Faster seed: batched event inserts + `knex.batchInsert` for tickets (chunks of 1000) with progress logs
- Postgres indexes: `events(date)` and composite `tickets(event_id, status)` for list/order and available-ticket lookups

### Interview talking points (oral)

1. **N+1 on `GET /events` (master):** one `getEvents` + one `getTicketsByEvent` per event inside a loop; filter `available` in JS.
2. **Fix:** `WHERE event_id IN (...) AND status = 'available'`, then group by `event_id` in memory (or aggregate counts in SQL).
3. **Architecture:** move orchestration out of the controller into a service (SRP); DAL stays SQL-only.
4. **Indexes:** `(event_id, status)` supports the batch query; `events(date)` supports `ORDER BY date`.
5. **Docker:** compose only runs DBs (Postgres/Mongo + Adminer/mongo-express); API runs via `yarn start`. Prod improvement would be an `api` service + multi-stage Dockerfile, healthchecks, and not exposing DB ports.
