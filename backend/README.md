# EuroHat backend

FastAPI service for product requests, landed quotes, orders, and consolidated EU–BD shipments.

## Layout

```text
backend/
  app/
    main.py              # FastAPI app factory surface
    api/                 # HTTP layer
      deps.py
      v1/endpoints/      # route modules
    core/                # settings and security
    db/                  # SQLAlchemy engine and session
    models/              # ORM models
    schemas/             # Pydantic request/response models
    services/            # business logic
  alembic/               # migrations
  tests/
```

## Run

```bash
cp .env.example .env
poetry install
poetry run alembic upgrade head
poetry run python -m app.services.seed
poetry run uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs
