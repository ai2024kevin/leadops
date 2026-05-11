from datetime import datetime
from pydantic import BaseModel


class ServiceCreate(BaseModel):
    name: str
    description: str = ""
    status: str = "draft"
    sort_order: int = 0
    budget_label: str = ""


class ServiceUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    status: str | None = None
    sort_order: int | None = None
    budget_label: str | None = None


class ServiceResponse(BaseModel):
    id: int
    name: str
    description: str
    status: str
    sort_order: int
    budget_label: str
    created_at: datetime
    updated_at: datetime
