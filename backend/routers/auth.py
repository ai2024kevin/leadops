from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from slowapi import Limiter
from slowapi.util import get_remote_address

from database import get_db
from models.auth import AdminCreate, AdminLogin, AdminResponse, CheckResponse, TokenResponse
from services.auth_service import create_token, decode_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])
limiter = Limiter(key_func=get_remote_address)
security = HTTPBearer()


async def get_current_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    conn=Depends(get_db),
) -> dict:
    payload = decode_token(credentials.credentials)
    if payload is None:
        raise HTTPException(status_code=401, detail="Недействительный или просроченный токен")
    admin_id = int(payload.get("sub", 0))
    row = await conn.fetchrow("SELECT id, name, email FROM admins WHERE id = $1 AND is_active = TRUE", admin_id)
    if row is None:
        raise HTTPException(status_code=401, detail="Администратор не найден")
    return {"id": row["id"], "name": row["name"], "email": row["email"]}


@router.get("/check", response_model=CheckResponse)
async def check_admin(conn=Depends(get_db)):
    count = await conn.fetchval("SELECT COUNT(*) FROM admins")
    return {"has_admin": count > 0}


@router.post("/register", response_model=TokenResponse, status_code=201)
@limiter.limit("3/minute")
async def register(request: Request, data: AdminCreate, conn=Depends(get_db)):
    count = await conn.fetchval("SELECT COUNT(*) FROM admins")
    if count > 0:
        raise HTTPException(status_code=403, detail="Администратор уже существует")
    password_hash = hash_password(data.password)
    row = await conn.fetchrow(
        "INSERT INTO admins (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
        data.name, data.email, password_hash,
    )
    token = create_token(row["id"], row["email"])
    return {"access_token": token, "token_type": "bearer"}


@router.post("/login", response_model=TokenResponse)
@limiter.limit("5/minute")
async def login(request: Request, data: AdminLogin, conn=Depends(get_db)):
    row = await conn.fetchrow(
        "SELECT id, name, email, password_hash FROM admins WHERE email = $1 AND is_active = TRUE",
        data.email,
    )
    if row is None or not verify_password(data.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    await conn.execute("UPDATE admins SET last_login_at = NOW() WHERE id = $1", row["id"])
    token = create_token(row["id"], row["email"])
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me", response_model=AdminResponse)
async def me(admin: dict = Depends(get_current_admin)):
    return admin
