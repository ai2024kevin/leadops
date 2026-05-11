def calculate_score(data: dict) -> dict:
    budget = data.get("budget", "")
    role = data.get("role", "")
    company_size = data.get("company_size", "")
    deadline = data.get("deadline", "")
    task = data.get("task", "")

    score_budget = 0
    budget_lower = budget.lower()
    if "1–3 млн" in budget_lower or "1-3 млн" in budget_lower or "до 3 млн" in budget_lower:
        score_budget = 28
    elif "700 тыс" in budget_lower or "до 1 млн" in budget_lower:
        score_budget = 22
    elif "300 тыс" in budget_lower:
        score_budget = 15
    elif "до 300 тыс" in budget_lower:
        score_budget = 8
    elif budget_lower:
        score_budget = 15  # default mid if unknown format

    score_role = 0
    role_lower = role.lower()
    if "ceo" in role_lower or "собственник" in role_lower or "директор" in role_lower:
        score_role = 22
    elif "операционный" in role_lower:
        score_role = 18
    elif "маркетинг" in role_lower or "marketing" in role_lower:
        score_role = 12
    elif "ассистент" in role_lower:
        score_role = 6
    elif role_lower:
        score_role = 12

    score_size = 0
    size_lower = company_size.lower()
    if "100" in size_lower and "250" in size_lower:
        score_size = 18
    elif "20" in size_lower or "50" in size_lower:
        score_size = 12
    elif "до 20" in size_lower:
        score_size = 6
    elif size_lower:
        score_size = 12

    score_deadline = 0
    deadline_lower = deadline.lower()
    if "в течение месяца" in deadline_lower or "месяц" in deadline_lower or "срочно" in deadline_lower:
        score_deadline = 14
    elif "1–3 месяца" in deadline_lower or "1-3 месяца" in deadline_lower or "квартал" in deadline_lower:
        score_deadline = 10
    elif "не определён" in deadline_lower or "не определен" in deadline_lower:
        score_deadline = 4
    elif deadline_lower:
        score_deadline = 10

    score_task = 0
    task_len = len(task) if task else 0
    if task_len >= 200:
        score_task = 8
    elif task_len >= 100:
        score_task = 5
    elif task_len > 0:
        score_task = 2

    total = score_budget + score_role + score_size + score_deadline + score_task

    if total >= 75:
        temperature = "hot"
        department = "enterprise sales"
        personal = True
    elif total >= 40:
        temperature = "warm"
        department = "inbound sales"
        personal = False
    else:
        temperature = "cold"
        department = "marketing / nurturing"
        personal = False

    temp_labels = {"hot": "Горячая", "warm": "Средняя", "cold": "Холодная"}
    priority_label = f"{temp_labels[temperature]} · {total}°"

    return {
        "lead_score": total,
        "lead_temperature": temperature,
        "priority_label": priority_label,
        "recommended_department": department,
        "requires_personal_manager": personal,
        "score_breakdown": {
            "budget": score_budget,
            "role": score_role,
            "company_size": score_size,
            "deadline": score_deadline,
            "task": score_task,
            "total": total,
        },
    }
