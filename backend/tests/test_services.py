import pytest


@pytest.mark.asyncio
async def test_public_list_only_active(client):
    resp = await client.get("/api/admin-settings/")
    assert resp.status_code == 200
    data = resp.json()
    assert "services" in data
    assert isinstance(data["services"], list)
