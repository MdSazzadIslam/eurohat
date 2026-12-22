# EuroHat

EuroHat is a personal-shopping platform for Bangladeshi customers who want products from European stores.

Customers paste a product link, receive a full landed price in BDT, confirm the order, and EuroHat purchases and ships multiple orders together. Revenue comes from a sourcing fee and a product markup.

## Repository layout

```text
eurohat/
  backend/                 FastAPI, Poetry, PostgreSQL, Alembic
  frontend/                Next.js customer and ops apps
  docker/postgres/         Database bootstrap scripts
  docker-compose.yml       Local Postgres, optional full app stack
  .github/workflows/ci.yml GitHub Actions pipeline
```

## Stack

- Backend: Python 3.15, Poetry, FastAPI, SQLAlchemy, Alembic, PostgreSQL
- Frontend: Next.js, TypeScript, Tailwind CSS
- Local infrastructure: Docker Compose

## Local setup

Copy the example env files before starting:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

### Database with Docker

Start PostgreSQL only, then keep using Poetry and Next.js on the host:

```bash
docker compose up -d db
```

Point `backend/.env` at:

```bash
DATABASE_URL=postgresql+psycopg://eurohat:eurohat@127.0.0.1:5433/eurohat
```

Compose also creates `eurohat_test` on first boot.

If you prefer a local PostgreSQL install instead:

```bash
createdb eurohat
createdb eurohat_test
```

### Full stack with Docker

```bash
docker compose --profile app up -d --build
```

- App: http://localhost:3000
- API docs: http://localhost:8000/docs

Stop the stack with `docker compose --profile app down`. Add `-v` only when you want to delete the database volume.

### Backend

```bash
cd backend
poetry install
poetry run alembic upgrade head
poetry run python -m app.services.seed
poetry run uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Demo accounts

- Sazzad: `sazzad@example.com` / `Demo1234!`
- Shakil: `shakil@example.com` / `Demo1234!`
- Sumon: `sumon@example.com` / `Demo1234!`
- Ops: `tina.r@example.net` / `Admin123!`

## Quote formula

Landed total in BDT includes:

1. European product cost
2. Product markup
3. Sourcing fee
4. Consolidated international freight
5. Estimated Bangladesh import duty
6. VAT
7. Local delivery

EuroHat revenue is the markup plus the sourcing fee. Freight, duty, and VAT are pass-through estimates.

## Tests and CI

```bash
cd backend
poetry run ruff check .
poetry run pytest
```

```bash
cd frontend
npm run lint
npx tsc --noEmit
npm run build
```

GitHub Actions runs the same backend lint/tests, frontend lint/typecheck/build, and a Compose image build on pushes and pull requests.
