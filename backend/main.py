import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from config import settings
from database import init_db, close_db
from routers.auth import router as auth_router
from routers.admin_settings import router as services_router
from routers.applications import router as applications_router
from routers.behavior_metrics import router as metrics_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("leadops")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting LeadOps backend")
    await init_db()
    yield
    logger.info("Shutting down LeadOps backend")
    await close_db()


app = FastAPI(
    title="LeadOps API",
    redirect_slashes=False,
    docs_url="/docs" if settings.enable_swagger else None,
    redoc_url=None,
    openapi_url="/openapi.json" if settings.enable_swagger else None,
    lifespan=lifespan,
)

if settings.frontend_origin:
    from fastapi.middleware.cors import CORSMiddleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_origin],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


app.include_router(auth_router)
app.include_router(services_router)
app.include_router(applications_router)
app.include_router(metrics_router)

from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


@app.get("/health")
async def health():
    from database import pool
    if pool is None:
        return {"status": "error", "db": "disconnected"}
    try:
        async with pool.acquire() as conn:
            await conn.execute("SELECT 1")
        return {"status": "ok", "db": "connected"}
    except Exception:
        return {"status": "error", "db": "disconnected"}
