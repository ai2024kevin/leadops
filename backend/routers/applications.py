from fastapi import APIRouter, Depends, HTTPException, Query, Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from database import get_db
from models.application import ApplicationCreate, ApplicationList, ApplicationResponse
from routers.auth import get_current_admin
from services.scoring import calculate_score
from db.queries import (
    create_application, list_applications, get_application,
    update_application, delete_application, archive_application, insert_metrics,
)

router = APIRouter(prefix="/api/applications", tags=["applications"])
limiter = Limiter(key_func=get_remote_address)


@router.post("/", status_code=201)
@limiter.limit("10/minute")
async def create(request: Request, data: ApplicationCreate, conn=Depends(get_db)):
    if not data.phone and not data.email:
        raise HTTPException(status_code=422, detail="Телефон или email обязателен")
    d = data.model_dump()
    scores = calculate_score(d)
    d.update(scores)
    d["score_breakdown"] = str(scores["score_breakdown"]).replace("'", '"')
    import json
    d["score_breakdown"] = json.dumps(scores["score_breakdown"])
    row = await create_application(conn, d)
    if data.session_id:
        await insert_metrics(conn, {
            "application_id": row["id"],
            "session_id": data.session_id,
            "time_on_page_s": 0,
            "page_depth_pct": 0,
        })
    return {"id": row["id"], "message": "Заявка отправлена"}


@router.get("/", response_model=ApplicationList)
async def list_apps(
    sort_by: str = Query("created_at"),
    order: str = Query("desc"),
    temperature: str | None = Query(None),
    search: str | None = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    admin: dict = Depends(get_current_admin),
    conn=Depends(get_db),
):
    items, total = await list_applications(conn, sort_by, order, temperature, search, limit, offset)
    return {"items": items, "total": total}


@router.get("/{app_id}", response_model=ApplicationResponse)
async def detail(app_id: int, admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    app = await get_application(conn, app_id)
    if app is None:
        raise HTTPException(status_code=404, detail="Заявка не найдена")
    return app


@router.put("/{app_id}", response_model=ApplicationResponse)
async def update(app_id: int, data: ApplicationCreate,
                 admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    app = await get_application(conn, app_id)
    if app is None:
        raise HTTPException(status_code=404, detail="Заявка не найдена")
    d = data.model_dump(exclude_none=True)
    updated = await update_application(conn, app_id, d)
    return updated


@router.patch("/{app_id}/archive")
async def archive(app_id: int, admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    app = await get_application(conn, app_id)
    if app is None:
        raise HTTPException(status_code=404, detail="Заявка не найдена")
    updated = await archive_application(conn, app_id)
    return updated


@router.delete("/{app_id}", status_code=204)
async def delete(app_id: int, admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    app = await get_application(conn, app_id)
    if app is None:
        raise HTTPException(status_code=404, detail="Заявка не найдена")
    await delete_application(conn, app_id)
    return None
