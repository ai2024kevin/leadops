from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440
    frontend_origin: str = "https://leadops.digitai.icu"
    enable_swagger: bool = False

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
