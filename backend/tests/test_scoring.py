from services.scoring import calculate_score


def test_hot_ceo_big_budget():
    data = {
        "budget": "1–3 млн ₽",
        "role": "Собственник / CEO",
        "company_size": "100–250",
        "deadline": "Нужно в течение месяца",
        "task": "Подробное описание " * 10,
    }
    result = calculate_score(data)
    assert result["lead_temperature"] == "hot"
    assert result["lead_score"] >= 75
    assert result["requires_personal_manager"] is True
    assert result["recommended_department"] == "enterprise sales"


def test_cold_assistant_small():
    data = {
        "budget": "до 300 тыс ₽",
        "role": "Ассистент",
        "company_size": "до 20",
        "deadline": "Не определён",
        "task": "Коротко",
    }
    result = calculate_score(data)
    assert result["lead_temperature"] == "cold"
    assert result["lead_score"] < 40
    assert result["requires_personal_manager"] is False
    assert result["recommended_department"] == "marketing / nurturing"


def test_warm_middle():
    data = {
        "budget": "300–700 тыс ₽",
        "role": "Маркетинг",
        "company_size": "20–100",
        "deadline": "1–3 месяца",
        "task": "Описание " * 15,
    }
    result = calculate_score(data)
    assert result["lead_temperature"] == "warm"
    assert 40 <= result["lead_score"] < 75


def test_score_breakdown_sum():
    data = {
        "budget": "1–3 млн ₽",
        "role": "Собственник / CEO",
        "company_size": "100–250",
        "deadline": "Нужно в течение месяца",
        "task": "X" * 200,
    }
    result = calculate_score(data)
    bd = result["score_breakdown"]
    assert bd["total"] == bd["budget"] + bd["role"] + bd["company_size"] + bd["deadline"] + bd["task"]
    assert result["lead_score"] == bd["total"]


def test_empty_fields_default():
    data = {}
    result = calculate_score(data)
    assert 0 <= result["lead_score"] <= 20
    assert result["lead_temperature"] == "cold"


def test_max_score_100():
    data = {
        "budget": "1–3 млн ₽",
        "role": "Собственник / CEO",
        "company_size": "100–250",
        "deadline": "Нужно в течение месяца",
        "task": "X" * 200,
    }
    result = calculate_score(data)
    assert result["lead_score"] <= 100
