import asyncio
from datetime import datetime
from typing import Annotated

import psutil
from fastapi import Depends, FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from .database import SessionLocal, get_db
from .models import Reading

CPU_WARNING_THRESHOLD = 75.0
app = FastAPI(title="Live Server Health Monitor")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_reading() -> float:
    return psutil.cpu_percent(interval=1)


def status_for_cpu(cpu_percent: float) -> str:
    return "warning" if cpu_percent >= CPU_WARNING_THRESHOLD else "healthy"


def serialize_reading(reading: Reading) -> dict:
    return {
        "id": reading.id,
        "cpu_percent": reading.cpu_percent,
        "status": reading.status,
        "recorded_at": reading.recorded_at.isoformat() + "Z",
    }


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/readings/recent")
def recent_readings(db: Annotated[Session, Depends(get_db)]) -> list[dict]:
    readings = db.scalars(select(Reading).order_by(desc(Reading.recorded_at)).limit(10)).all()
    return [serialize_reading(reading) for reading in readings]


@app.websocket("/ws/metrics")
async def metrics_socket(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        while True:
            cpu_percent = await asyncio.to_thread(get_reading)
            reading = Reading(
                cpu_percent=cpu_percent,
                status=status_for_cpu(cpu_percent),
                recorded_at=datetime.utcnow(),
            )
            with SessionLocal() as db:
                db.add(reading)
                db.commit()
                db.refresh(reading)
                payload = serialize_reading(reading)
            await websocket.send_json(payload)
            await asyncio.sleep(1)
    except (WebSocketDisconnect, asyncio.CancelledError):
        return
