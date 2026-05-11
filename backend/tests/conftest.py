import os
import sys
from unittest.mock import AsyncMock
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://test:test@localhost:5432/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-testing-only")
os.environ.setdefault("ENABLE_SWAGGER", "false")
os.environ.setdefault("FRONTEND_ORIGIN", "")


@pytest_asyncio.fixture
async def client():
    from main import app
    from database import get_db

    mock_conn = AsyncMock()
    mock_conn.fetchrow.return_value = None
    mock_conn.fetch.return_value = []
    mock_conn.fetchval.return_value = 0
    mock_conn.execute.return_value = "DELETE 0"

    async def override_get_db():
        yield mock_conn

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        yield c
    app.dependency_overrides.clear()
