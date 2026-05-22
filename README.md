# LeadOps

LeadOps — веб-сервис для приёма, обработки и приоритизации заявок от потенциальных клиентов.

Проект включает публичную страницу с формой заявки, backend API, PostgreSQL-хранилище, админ-панель, CRUD услуг, сбор поведенческих метрик и ранжирование лидов по температуре.

## Возможности

### Публичная часть

- Премиальная клиентская страница в светлом стиле.
- Динамический список услуг из базы данных.
- Форма заявки с полями:
  - услуга;
  - имя;
  - телефон;
  - email;
  - компания;
  - размер компании;
  - роль;
  - бюджет;
  - срок;
  - источник;
  - описание задачи.
- Проверка: для заявки нужен телефон или email.
- Отправка заявки через API.
- Сообщение об успешной отправке.
- Сохранение черновика формы в `sessionStorage`.
- Сбор поведенческих метрик посетителя.

### Админ-панель

- Первичная регистрация администратора, если в базе ещё нет админов.
- Авторизация по email и паролю.
- JWT-аутентификация.
- CRUD услуг:
  - создание;
  - редактирование;
  - удаление;
  - статусы `draft`, `active`, `archived`;
  - сортировка;
  - бюджетный лейбл.
- Дашборд заявок.
- Просмотр деталей заявки.
- Автоматический расчёт приоритета лида.
- Рекомендация отдела обработки.
- Флаг необходимости персонального менеджера.
- Статистика поведения пользователей.
- Heatmap координат курсора.

### Backend

- REST API на FastAPI.
- PostgreSQL через asyncpg.
- Pydantic-модели для валидации.
- JWT через `python-jose`.
- bcrypt-хеширование паролей.
- Rate limit через `slowapi`.
- Health endpoint.
- Swagger включается только для разработки через `ENABLE_SWAGGER=true`.

## Архитектура

```text
Internet / HTTPS
      │
      ▼
   Traefik
      │
      ├── /        → frontend container
      └── /api/*   → backend container
                       │
                       ▼
                  PostgreSQL
```

Production-стек рассчитан на VPS, где уже установлены:

- Docker;
- Dokploy;
- Traefik;
- PostgreSQL.

Управление сервером в проектном сценарии выполняется через MCP `ssh_germany`.

## Технологии

### Backend

- Python 3.12;
- FastAPI;
- Uvicorn;
- asyncpg;
- Pydantic v2;
- pydantic-settings;
- python-jose;
- bcrypt;
- slowapi;
- pytest / pytest-asyncio / httpx для тестов.

### Frontend

- Vite;
- Vanilla JS;
- чистый CSS;
- CSS custom properties;
- OKLCH colors;
- Vitest;
- nginx:alpine для раздачи production-сборки.

### Инфраструктура

- Docker;
- Docker Compose;
- Dokploy;
- Traefik;
- PostgreSQL.

## Структура проекта

```text
.
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── db/
│   │   ├── init.sql
│   │   └── queries.py
│   ├── models/
│   ├── routers/
│   ├── services/
│   └── tests/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── src/
│   │   ├── js/
│   │   └── styles/
│   └── tests/
├── docker-compose.yml
├── docker-compose.local.yml
├── .env.example
```

## Переменные окружения

Пример находится в `.env.example`.

Основные переменные:

```env
DATABASE_URL=postgresql+asyncpg://user:password@host:5432/dbname
SECRET_KEY=change-me-to-a-random-hex-string
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
FRONTEND_ORIGIN=https://leadops.digitai.icu
ENABLE_SWAGGER=false
```

Для генерации `SECRET_KEY`:

```bash
openssl rand -hex 32
```

Не храните реальные секреты в репозитории.

## Локальный запуск

Локальный запуск удобнее выполнять через `docker-compose.local.yml`, потому что он поднимает PostgreSQL вместе с backend и frontend.

```bash
docker compose -f docker-compose.local.yml up --build
```

После запуска:

- frontend: `http://localhost:4173`;
- backend: `http://localhost:8000`;
- Swagger при локальной конфигурации: `http://localhost:8000/docs`.

Остановить локальный стек:

```bash
docker compose -f docker-compose.local.yml down
```

Удалить локальные данные PostgreSQL:

```bash
docker compose -f docker-compose.local.yml down -v
```

## Запуск backend без Docker

Нужен Python 3.12.

```bash
cd backend
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Перед запуском должен быть доступен PostgreSQL и настроен `DATABASE_URL`.

## Запуск frontend без Docker

```bash
cd frontend
npm install
npm run dev
```

Vite dev-server проксирует `/api` на `http://localhost:8000`.

## Production-сборка frontend

```bash
cd frontend
npm install
npm run build
```

Результат появится в `frontend/dist`.

Проверено: production-сборка Vite выполняется успешно.

## Тесты

### Frontend

```bash
cd frontend
npm test
```

Проверено: frontend-тесты проходят успешно.

Покрываются:

- добавление JWT-заголовка в API-запросы;
- очистка токена при `401`;
- проверка формы на наличие телефона или email;
- регистрация обработчиков сбора метрик.

### Backend

```bash
cd backend
pytest
```

Backend-тесты в проекте присутствуют и покрывают:

- scoring;
- auth check;
- создание заявки без телефона/email;
- публичный список услуг.

Если `pytest` не найден, установите зависимости из `backend/requirements.txt` в активное venv.

## API

### Публичные endpoints

```text
GET  /api/admin-settings/
POST /api/applications/
POST /api/behavior-metrics/
GET  /api/auth/check
POST /api/auth/register
POST /api/auth/login
```

### Защищённые endpoints

Требуют заголовок:

```text
Authorization: Bearer <token>
```

```text
GET    /api/auth/me
GET    /api/admin-settings/all
POST   /api/admin-settings/
PUT    /api/admin-settings/{id}
DELETE /api/admin-settings/{id}
GET    /api/applications/
GET    /api/applications/{id}
PUT    /api/applications/{id}
PATCH  /api/applications/{id}/archive
DELETE /api/applications/{id}
GET    /api/behavior-metrics/stats
GET    /api/behavior-metrics/heatmap
```

## Деплой через Dokploy + Traefik

Production `docker-compose.yml` рассчитан на существующую сеть Dokploy:

```yaml
networks:
  dokploy-network:
    external: true
```

Сервисы:

- `leadops-backend`;
- `leadops-frontend`.

Traefik labels настраивают маршруты:

```text
https://leadops.digitai.icu/      → frontend:3000
https://leadops.digitai.icu/api/* → backend:8000
```

Backend не публикует порт `8000` наружу напрямую. Доступ к API должен идти через Traefik route `/api/*`.

Перед деплоем задайте production-переменные окружения в Dokploy:

- `DATABASE_URL`;
- `SECRET_KEY`;
- `JWT_ALGORITHM`;
- `ACCESS_TOKEN_EXPIRE_MINUTES`;
- `FRONTEND_ORIGIN`;
- `ENABLE_SWAGGER=false`.

## Проверка после деплоя

1. Открыть публичный сайт.
2. Убедиться, что услуги загружаются.
3. Заполнить форму заявки.
4. Проверить сообщение об успешной отправке.
5. Открыть `/admin`.
6. Зарегистрировать первого администратора, если база пустая.
7. Создать несколько услуг со статусом `active`.
8. Проверить, что услуги появились на главной странице.
9. Проверить дашборд заявок.
10. Проверить раздел метрик.
11. Проверить, что Swagger выключен при `ENABLE_SWAGGER=false`.
12. Проверить, что backend-порт и PostgreSQL не доступны напрямую из интернета.

## Особенности реализации

### Почему Traefik вместо Nginx как внешнего proxy

На VPS уже используется Dokploy с Traefik. Поэтому внешний Nginx не нужен. Traefik выполняет ту же задачу: принимает HTTPS-трафик и маршрутизирует запросы к контейнерам.

Во frontend-контейнере используется nginx:alpine только как лёгкий static server для `dist`, а не как внешний reverse proxy.

### Почему без React/Vue/Next

Приложение состоит из публичной страницы и админ-панели. Для этого достаточно Vanilla JS. Это уменьшает bundle, зависимости и сложность поддержки.

### Почему asyncpg без ORM

В проекте небольшая схема и простые CRUD-запросы. Прямой SQL через asyncpg проще контролировать, легче отлаживать и быстрее исполнять.

### Как работает scoring

При создании заявки backend считает баллы по пяти признакам:

- бюджет;
- роль;
- размер компании;
- срок;
- подробность задачи.

Результат:

- `hot` — горячая заявка;
- `warm` — тёплая заявка;
- `cold` — холодная заявка.

Для горячих заявок система рекомендует enterprise sales и персонального менеджера.

## Документация

Дополнительные документы:

- `TZ.md` — техническое задание под текущий стек.
- `PRD.md` — продуктовые требования.
- `SPEC.md` — техническая спецификация.
- `TECH-STACK.md` — описание выбранного стека.
- `PLAN.md` — план реализации.
- `HOMEWORK-ANSWERS.md` — готовые ответы на домашние задания VPh05 и VPh06.
- `docs/decisions/` — архитектурные решения.

## 📄 Лицензия

MIT
