# Live Server Health Monitor

A live CPU dashboard built with FastAPI, React, SQLAlchemy, and WebSockets. The backend samples local CPU utilization, saves each reading, labels values at or above 75% as `warning`, and streams readings to the browser.

## Quick start

### Backend

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn backend.main:app --reload
```

The API is available at `http://localhost:8000/docs`. SQLite is used by default. For PostgreSQL, set `DATABASE_URL`, for example `postgresql+psycopg2://user:password@localhost/health_monitor`, before running the migration.

### Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## Endpoints

- `GET /api/health` checks the service.
- `GET /api/readings/recent` returns the latest ten readings.
- `WS /ws/metrics` samples and streams a reading every two seconds.

Run the focused backend test with `pytest`.
# live-health
