import json
from datetime import datetime
from pydantic import BaseModel, field_validator


class ApplicationCreate(BaseModel):
    service_id: int | None = None
    session_id: str | None = None
    name: str
    phone: str = ""
    email: str = ""
    company: str = ""
    company_size: str = ""
    role: str = ""
    budget: str = ""
    deadline: str = ""
    source: str = ""
    task: str = ""


class ApplicationResponse(BaseModel):
    id: int
    service_id: int | None
    name: str
    phone: str
    email: str
    company: str
    company_size: str
    role: str
    budget: str
    deadline: str
    source: str
    task: str
    lead_score: int
    lead_temperature: str
    priority_label: str
    recommended_department: str
    requires_personal_manager: bool
    is_archived: bool = False
    score_breakdown: dict

    @field_validator('score_breakdown', mode='before')
    @classmethod
    def parse_json(cls, v):
        if isinstance(v, str):
            return json.loads(v)
        return v

    created_at: datetime
    updated_at: datetime


class ApplicationList(BaseModel):
    items: list[ApplicationResponse]
    total: int
