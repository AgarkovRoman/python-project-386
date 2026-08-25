# Календарь звонков


[![hexlet-check](https://github.com/AgarkovRoman/python-project-386/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/AgarkovRoman/python-project-386/actions)

Разработайте совместно с ИИ сервис для бронирования календаря

Учебный проект Хекслета: https://ru.hexlet.io/programs/python
Как это должно работать: https://files.hexlet.app/a/2ipc5m

## Стек

- API-контракт: TypeSpec → OpenAPI 3
- Frontend: TypeScript + Vite + Mantine ([`frontend/`](frontend))
- Backend: Python + FastAPI + Pydantic + SQLAlchemy + Alembic (SQLite) ([`backend/`](backend))
- Интеграционные тесты: Playwright ([`e2e/`](e2e))

## API-контракт (Design First)

API-контракт зафиксирован в TypeSpec ([`main.tsp`](main.tsp) и соседние `*.tsp` файлы) и компилируется в OpenAPI 3:

```bash
npm install
npx tsp compile .
```

Результат — `tsp-output/@typespec/openapi3/openapi.yaml`.

### Доменные сущности

- **Владелец календаря** — единственный предустановленный профиль, без регистрации и входа. В API отдельно не описан: доступ к «админским» операциям (создание типов событий, просмотр всех бронирований) в контракте не разделяется правами — авторизация вне рамок проекта.
- **Тип события** (`EventType`) — шаблон встречи: `id`, `title`, `description`, `durationMinutes`. Создаётся владельцем, виден гостю на странице видов брони.
- **Слот** (`Slot`) — свободный интервал (`start`, `end`) в календаре конкретного типа события. Не хранится как отдельная сущность: вычисляется на 14 дней вперёд от текущей даты и отдаётся только в виде свободных интервалов.
- **Бронирование** (`Booking`) — запись гостя на слот: `id`, `eventTypeId`, `start`, `end`, `guestName`, `guestEmail`, `createdAt`. Два бронирования не могут пересекаться по времени, даже если у них разные типы событий.

API смонтирован под `/api` (см. `@route("/api")` в `main.tsp`) — рядом с ним на том же
порту в продакшене отдаётся собранный фронтенд (см. раздел «Docker и деплой» ниже).

### Сценарий гостя

1. `GET /api/event-types` — посмотреть список видов брони (название, описание, длительность).
2. `GET /api/event-types/{id}/slots` — выбрать тип события и увидеть свободные слоты на ближайшие 14 дней.
3. `POST /api/bookings` — создать бронирование на выбранный слот; при занятом времени сервер вернёт `409`.

### Сценарий владельца

1. `POST /api/event-types` — создать тип события.
2. `GET /api/bookings` — посмотреть предстоящие встречи по всем типам событий в одном списке.

## Установка

```bash
git clone https://github.com/AgarkovRoman/python-project-386.git
cd python-project-386
```

## Использование

Backend (FastAPI + SQLite):

```bash
cd backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload --port 8000
```

Frontend (Vite + Mantine), в отдельном терминале:

```bash
cd frontend
npm install
VITE_API_URL=http://localhost:8000 npm run dev
```

Подробности — в README каждой директории ([`backend/README.md`](backend/README.md), [`frontend/README.md`](frontend/README.md)).

Интеграционный (e2e) прогон основного сценария бронирования — в [`e2e/README.md`](e2e/README.md).

## Docker и деплой

Один образ (`Dockerfile` в корне) — фронтенд собирается статикой и отдаётся тем же
FastAPI-процессом, что и API (`/api/...`), на одном порту. Так удобно деплоить одним
сервисом на Render/Railway.

```bash
docker build -t call-calendar .
docker run -p 8000:8000 -e PORT=8000 call-calendar
```

Приложение слушает порт из переменной окружения `PORT` — её выставляет платформа
при запуске контейнера (без неё, для локального запуска, используется 8000 по
умолчанию). Хранилище — SQLite внутри контейнера: при каждом перезапуске/редеплое
данные сбрасываются, персистентная БД для этого шага не нужна.

Деплой: подключить репозиторий к Render или Railway, выбрать запуск из Dockerfile —
платформа сама собирает образ и передаёт `PORT` контейнеру.

**Публичная ссылка:** _добавить после деплоя_.

## CI и релизы

- `.github/workflows/e2e.yml` — на каждый push/PR поднимает backend и frontend и
  прогоняет Playwright-тесты.
- `.github/workflows/release-please.yml` — после мёрджа в `main` анализирует историю
  коммитов и поддерживает release-PR с changelog и версией по [SemVer](https://semver.org/).
- Коммиты — по [Conventional Commits](https://www.conventionalcommits.org/ru/), см.
  [CONTRIBUTING.md](CONTRIBUTING.md) (это относится и к коммитам от ИИ-агента).

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
