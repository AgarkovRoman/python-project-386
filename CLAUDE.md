# Календарь звонков

Учебный проект Хекслета: сервис бронирования звонков по мотивам Cal.com,
разработка ведётся в подходе Design First.

## Структура репозитория

- `main.tsp`, `models.tsp`, `event-types.tsp`, `slots.tsp`, `bookings.tsp` — TypeSpec-контракт API.
- `frontend/` — TypeScript + Vite + Mantine.
- `backend/` — FastAPI + Pydantic + SQLAlchemy + Alembic (SQLite).
- `e2e/` — интеграционные тесты на Playwright, гоняют реальный фронтенд и бэкенд вместе.

## Формат коммитов

Все коммиты — по [Conventional Commits](https://www.conventionalcommits.org/ru/)
(`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `ci:`, `chore:` и т.д.), см. [CONTRIBUTING.md](CONTRIBUTING.md).
Это обязательно и для коммитов, которые делает агент: от формата зависят
локальный commit-msg хук (commitlint) и автоматические релизы (release-please).
