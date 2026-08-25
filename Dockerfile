# syntax=docker/dockerfile:1

# ---- Frontend: собираем статический бандл ----
FROM node:20-slim AS frontend-build
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
# Пусто = запросы идут на тот же origin, что и сама страница — именно так
# фронтенд и бэкенд и отдаются в этом образе (см. runtime-стадию ниже).
ARG VITE_API_URL=""
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

# ---- Backend + отдача собранного фронтенда ----
FROM python:3.12-slim AS runtime
WORKDIR /app

RUN pip install --no-cache-dir uv

COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev

COPY backend/app ./app
COPY backend/alembic ./alembic
COPY backend/alembic.ini ./alembic.ini

COPY --from=frontend-build /app/frontend/dist ./static

ENV DATABASE_URL=sqlite:///./calendar.db \
    PYTHONUNBUFFERED=1

EXPOSE 8000

# PORT приходит от платформы (Render/Railway) во время запуска контейнера,
# поэтому подставляется в shell-форме CMD, а не на этапе сборки образа.
CMD ["sh", "-c", "uv run --frozen --no-dev alembic upgrade head && exec uv run --frozen --no-dev uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
