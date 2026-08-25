# Backend — Календарь звонков

Стек: Python + FastAPI + Pydantic + SQLAlchemy + Alembic (SQLite).

Реализация — по TypeSpec-контракту из корня репозитория
(`../main.tsp` и соседние `*.tsp` файлы).

## Запуск

```bash
cd backend
uv sync
uv run alembic upgrade head   # создаёт calendar.db по миграциям
uv run uvicorn app.main:app --reload --port 8000
```

API смонтирован под `/api` (см. `@route("/api")` в `../main.tsp`) — в продакшен-образе
(см. корневой `Dockerfile`) бэкенд на этом же порту отдаёт ещё и собранный фронтенд,
поэтому у API свой префикс, а остальные пути уходят на SPA. Документация API
(Swagger UI) — `http://localhost:8000/docs`.

## Тесты

```bash
uv run pytest
```

## Структура

- `app/models.py` — таблицы `event_types`, `bookings` (SQLAlchemy).
- `app/schemas.py` — Pydantic-модели запросов/ответов по контракту.
- `app/booking_service.py` — генерация свободных слотов на 14 дней и
  правило занятости: бронирования не могут пересекаться по времени,
  даже если это разные типы событий.
- `app/routers/` — `/api/event-types`, `/api/event-types/{id}/slots`, `/api/bookings`.
- `app/errors.py` + обработчики в `app/main.py` — единый формат ошибок
  `{"code": ..., "message": ...}` (`404 not_found`, `400 validation_error`,
  `409 slot_unavailable`).
- `alembic/` — миграции схемы БД.

## Переменные окружения

- `DATABASE_URL` — по умолчанию `sqlite:///./calendar.db`.
