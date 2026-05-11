import pytest


@pytest.mark.asyncio
async def test_create_no_phone_or_email(client):
    resp = await client.post("/api/applications/", json={
        "name": "Test", "phone": "", "email": "",
    })
    assert resp.status_code == 422
