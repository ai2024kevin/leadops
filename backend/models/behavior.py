from pydantic import BaseModel


class BehaviorCreate(BaseModel):
    application_id: int | None = None
    session_id: str
    time_on_page_s: int = 0
    buttons_clicked: str = "[]"
    cursor_positions: str = "[]"
    page_depth_pct: int = 0


class MetricsStats(BaseModel):
    avg_time_today_s: float = 0
    avg_time_week_s: float = 0
    avg_time_month_s: float = 0
    total_sessions: int = 0
    conversion_rate: float = 0
    depth_pct: int = 0


class HeatmapPoint(BaseModel):
    x: float
    y: float
    weight: float = 1.0
