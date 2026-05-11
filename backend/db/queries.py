from asyncpg import Connection


# ─── admin_settings ────────────────────────────────────────────────

async def create_service(conn: Connection, data: dict) -> dict:
    row = await conn.fetchrow(
        """INSERT INTO admin_settings (name, description, status, sort_order, budget_label)
           VALUES ($1, $2, $3, $4, $5) RETURNING *""",
        data["name"], data.get("description", ""), data.get("status", "draft"),
        data.get("sort_order", 0), data.get("budget_label", ""),
    )
    return dict(row)


async def get_active_services(conn: Connection) -> list[dict]:
    rows = await conn.fetch(
        "SELECT * FROM admin_settings WHERE status = 'active' ORDER BY sort_order"
    )
    return [dict(r) for r in rows]


async def get_all_services(conn: Connection) -> list[dict]:
    rows = await conn.fetch(
        "SELECT * FROM admin_settings ORDER BY sort_order, id"
    )
    return [dict(r) for r in rows]


async def get_service(conn: Connection, service_id: int) -> dict | None:
    row = await conn.fetchrow("SELECT * FROM admin_settings WHERE id = $1", service_id)
    return dict(row) if row else None


async def update_service(conn: Connection, service_id: int, data: dict) -> dict | None:
    fields = []
    values = []
    idx = 1
    for key in ("name", "description", "status", "sort_order", "budget_label"):
        if key in data and data[key] is not None:
            fields.append(f"{key} = ${idx}")
            values.append(data[key])
            idx += 1
    if not fields:
        return await get_service(conn, service_id)
    fields.append(f"updated_at = NOW()")
    values.append(service_id)
    row = await conn.fetchrow(
        f"UPDATE admin_settings SET {', '.join(fields)} WHERE id = ${idx} RETURNING *",
        *values,
    )
    return dict(row) if row else None


async def delete_service(conn: Connection, service_id: int) -> bool:
    result = await conn.execute(
        "UPDATE applications SET service_id = NULL WHERE service_id = $1", service_id
    )
    result = await conn.execute(
        "DELETE FROM admin_settings WHERE id = $1", service_id
    )
    return result == "DELETE 1"


# ─── applications ──────────────────────────────────────────────────

async def create_application(conn: Connection, data: dict) -> dict:
    row = await conn.fetchrow(
        """INSERT INTO applications
           (service_id, name, phone, email, company, company_size, role, budget, deadline, source, task,
            lead_score, lead_temperature, priority_label, recommended_department,
            requires_personal_manager, score_breakdown)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
           RETURNING *""",
        data.get("service_id"),
        data["name"],
        data.get("phone", ""),
        data.get("email", ""),
        data.get("company", ""),
        data.get("company_size", ""),
        data.get("role", ""),
        data.get("budget", ""),
        data.get("deadline", ""),
        data.get("source", ""),
        data.get("task", ""),
        data["lead_score"],
        data["lead_temperature"],
        data["priority_label"],
        data["recommended_department"],
        data["requires_personal_manager"],
        data.get("score_breakdown", "{}"),
    )
    return dict(row)


async def list_applications(
    conn: Connection,
    sort_by: str = "created_at",
    order: str = "desc",
    temperature: str | None = None,
    search: str | None = None,
    limit: int = 50,
    offset: int = 0,
    include_archived: bool = False,
) -> tuple[list[dict], int]:
    conditions = []
    params = []
    idx = 1

    if not include_archived:
        conditions.append("is_archived = FALSE")

    if temperature and temperature in ("hot", "warm", "cold"):
        conditions.append(f"lead_temperature = ${idx}")
        params.append(temperature)
        idx += 1

    if search:
        conditions.append(
            f"(name ILIKE ${idx} OR email ILIKE ${idx} OR company ILIKE ${idx} OR task ILIKE ${idx})"
        )
        like = f"%{search}%"
        params.append(like)
        idx += 1

    where = " AND ".join(conditions) if conditions else "TRUE"
    valid_sort = {"created_at", "lead_score", "lead_temperature", "name", "company"}
    if sort_by not in valid_sort:
        sort_by = "created_at"
    direction = "DESC" if order.upper() == "DESC" else "ASC"

    total = await conn.fetchval(f"SELECT COUNT(*) FROM applications WHERE {where}", *params)
    rows = await conn.fetch(
        f"SELECT * FROM applications WHERE {where} ORDER BY {sort_by} {direction} LIMIT ${idx} OFFSET ${idx + 1}",
        *params, limit, offset,
    )
    return [dict(r) for r in rows], total


async def get_application(conn: Connection, app_id: int) -> dict | None:
    row = await conn.fetchrow("SELECT * FROM applications WHERE id = $1", app_id)
    return dict(row) if row else None


async def update_application(conn: Connection, app_id: int, data: dict) -> dict | None:
    fields = []
    values = []
    idx = 1
    for key in ("name", "phone", "email", "company", "company_size", "role",
                "budget", "deadline", "source", "task", "service_id"):
        if key in data and data[key] is not None:
            fields.append(f"{key} = ${idx}")
            values.append(data[key])
            idx += 1
    if not fields:
        return await get_application(conn, app_id)
    fields.append("updated_at = NOW()")
    values.append(app_id)
    row = await conn.fetchrow(
        f"UPDATE applications SET {', '.join(fields)} WHERE id = ${idx} RETURNING *",
        *values,
    )
    return dict(row) if row else None


async def archive_application(conn: Connection, app_id: int) -> dict | None:
    row = await conn.fetchrow(
        "UPDATE applications SET is_archived = TRUE, updated_at = NOW() WHERE id = $1 RETURNING *",
        app_id,
    )
    return dict(row) if row else None


async def delete_application(conn: Connection, app_id: int) -> bool:
    result = await conn.execute("DELETE FROM applications WHERE id = $1", app_id)
    return result == "DELETE 1"


# ─── behavior_metrics ──────────────────────────────────────────────

async def insert_metrics(conn: Connection, data: dict) -> int:
    row = await conn.fetchrow(
        """INSERT INTO behavior_metrics (application_id, session_id, time_on_page_s,
           buttons_clicked, cursor_positions, page_depth_pct)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id""",
        data.get("application_id"),
        data["session_id"],
        data.get("time_on_page_s", 0),
        data.get("buttons_clicked", "[]"),
        data.get("cursor_positions", "[]"),
        data.get("page_depth_pct", 0),
    )
    return row["id"]


async def get_stats(conn: Connection) -> dict:
    row = await conn.fetchrow(
        """SELECT
             COALESCE(AVG(time_on_page_s) FILTER (WHERE created_at >= NOW() - INTERVAL '1 day'), 0) AS avg_time_today_s,
             COALESCE(AVG(time_on_page_s) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days'), 0) AS avg_time_week_s,
             COALESCE(AVG(time_on_page_s) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days'), 0) AS avg_time_month_s,
             COUNT(DISTINCT session_id) AS total_sessions,
             CASE WHEN COUNT(DISTINCT session_id) > 0 THEN
               ROUND(100.0 * COUNT(DISTINCT session_id) FILTER (WHERE application_id IS NOT NULL) / COUNT(DISTINCT session_id), 1)
             ELSE 0 END AS conversion_rate,
             COALESCE(AVG(page_depth_pct), 0)::int AS depth_pct
           FROM behavior_metrics"""
    )
    return dict(row)


async def get_heatmap(conn: Connection, hours: int = 24) -> list[dict]:
    rows = await conn.fetch(
        f"SELECT cursor_positions FROM behavior_metrics WHERE created_at >= NOW() - INTERVAL '{hours} hours'",
    )
    points: list[dict] = []
    import json
    for r in rows:
        positions = r["cursor_positions"]
        if isinstance(positions, str):
            try:
                positions = json.loads(positions)
            except (json.JSONDecodeError, TypeError):
                continue
        if isinstance(positions, list):
            for p in positions:
                if isinstance(p, dict) and "x" in p and "y" in p:
                    points.append({
                        "x": float(p["x"]),
                        "y": float(p["y"]),
                        "weight": 1.0,
                    })
    return points
