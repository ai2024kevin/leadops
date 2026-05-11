from fastapi import APIRouter, Depends, HTTPException

from database import get_db
from models.service import ServiceCreate, ServiceResponse, ServiceUpdate
from routers.auth import get_current_admin
from db.queries import (
    create_service, get_active_services, get_all_services,
    get_service, update_service, delete_service,
)

router = APIRouter(prefix="/api/admin-settings", tags=["services"])


@router.get("/")
async def list_public(conn=Depends(get_db)):
    services = await get_active_services(conn)
    return {"services": services}


@router.get("/all")
async def list_all(admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    services = await get_all_services(conn)
    return {"services": services}


@router.post("/", response_model=ServiceResponse, status_code=201)
async def create(data: ServiceCreate, admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    svc = await create_service(conn, data.model_dump())
    return svc


@router.put("/{service_id}", response_model=ServiceResponse)
async def update(service_id: int, data: ServiceUpdate,
                 admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    svc = await get_service(conn, service_id)
    if svc is None:
        raise HTTPException(status_code=404, detail="Услуга не найдена")
    updated = await update_service(conn, service_id, data.model_dump(exclude_none=True))
    return updated


@router.delete("/{service_id}", status_code=204)
async def delete(service_id: int, admin: dict = Depends(get_current_admin), conn=Depends(get_db)):
    svc = await get_service(conn, service_id)
    if svc is None:
        raise HTTPException(status_code=404, detail="Услуга не найдена")
    await delete_service(conn, service_id)
    return None
