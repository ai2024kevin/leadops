import pytest


@pytest.mark.asyncio
async def test_check_no_admin(client):
    resp = await client.get("/api/auth/check")
    assert resp.status_code == 200
    assert resp.json()["has_admin"] is False
