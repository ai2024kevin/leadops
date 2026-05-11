from fastapi import APIRouter, Depends, Query

from database import get_db
from models.behavior import BehaviorCreate, MetricsStats
from routers.auth import get_current_admin
from db.queries import insert_metrics, get_stats, get_heatmap

router = APIRouter(prefix="/api/behavior-metrics", tags=["metrics"])


@router.post("/", status_code=201)
async def collect(data: BehaviorCreate, conn=Depends(get_db)):
    mid = await insert_metrics(conn, data.model_dump())
    return {"id": mid}


@router.get("/stats")
async def stats(admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    row = await get_stats(conn)
    return row


@router.get("/heatmap")
async def heatmap(hours: int = Query(24, ge=1, le=168),
                  admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    points = await get_heatmap(conn, hours)
    return {"points": points}
