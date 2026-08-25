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

Адрес API берётся из `VITE_API_URL` (см. `.env.example`), по умолчанию —
`http://localhost:4010`.

## Страницы

- `/` — виды брони (список типов событий)
- `/event-types/:id` — календарь на 14 дней, выбор слота и запись
- `/event-types/new` — создание типа события (владелец)
- `/bookings` — предстоящие встречи по всем типам событий (владелец)
