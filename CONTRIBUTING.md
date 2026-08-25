# Формат коммитов

Коммиты оформляются по [Conventional Commits](https://www.conventionalcommits.org/ru/):

```
<тип>(<область>): <краткое описание>
```

Типы: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Область — необязательна, но полезна в этом монорепозитории: `frontend`, `backend`, `e2e`, `spec` (TypeSpec-контракт), `ci`.

Примеры:

```
feat(backend): добавить проверку пересечения бронирований по времени
fix(frontend): показывать ошибку конфликта слота в модалке записи
docs(spec): описать доменные сущности в README
ci: добавить запуск Playwright-тестов
```

От формата зависит автоматика:

- [release-please](.github/workflows/release-please.yml) читает историю коммитов после мёрджа в `main`
  и по `feat`/`fix`/`!` (breaking change) формирует changelog и версию релиза (SemVer).
- Коммит без Conventional Commits формата не пройдёт локальную проверку — она настроена
  через [commitlint](https://commitlint.js.org/) и git-хук `commit-msg` (husky).

Это касается и коммитов от ИИ-агента: просите его оформлять сообщения в этом формате
(инструкция закреплена в [`CLAUDE.md`](CLAUDE.md)).
