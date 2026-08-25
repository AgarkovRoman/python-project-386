# Frontend — Календарь звонков

Стек: TypeScript + Vite + React + Mantine.

Во время разработки бэкенд не нужен — API поднимается мок-сервером
[Prism](https://stoplight.io/open-source/prism) прямо по TypeSpec-контракту
из корня репозитория (`../main.tsp` → `../tsp-output/@typespec/openapi3/openapi.yaml`).

## Запуск

```bash
# из корня репозитория — собрать контракт в OpenAPI
npm run tsp:compile

cd frontend
npm install
npm run dev:full   # поднимет Prism (порт 4010) и Vite (порт 5173) вместе
```

Либо раздельно: `npm run mock` и `npm run dev` в двух терминалах.

API-клиент (`src/api/client.ts`) сам добавляет префикс `/api` к путям контракта —
`VITE_API_URL` задаёт только origin: по умолчанию `http://localhost:4010` (Prism).
В продакшен-образе (см. корневой `Dockerfile`) фронтенд собирается с
`VITE_API_URL=""` — запросы идут на тот же origin, что и страница, потому что
бэкенд там же отдаёт и API, и статику.

## Страницы

- `/` — виды брони (список типов событий)
- `/event-types/:id` — календарь на 14 дней, выбор слота и запись
- `/event-types/new` — создание типа события (владелец)
- `/bookings` — предстоящие встречи по всем типам событий (владелец)
