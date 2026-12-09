# Версионирование Vanya Arc / UI

Пакет исходников — `@vanya/ui`; [ui.vanya-arc.dev](https://ui.vanya-arc.dev/) — обновляемая документация. **Деплой сайта из main не равен релизу пакета.** Релиз считается опубликованным только при наличии проверенного коммита и тега `vX.Y.Z`. GitHub Release может дополнительно оформлять опубликованный тег. npm-публикация пока не настроена.

## SemVer

- `MAJOR.MINOR.PATCH`. Пока API имеет версию `0.x`, несовместимые изменения поднимают MINOR; совместимые исправления — PATCH. Совместимые новые возможности могут повышать MINOR. После 1.0 несовместимость означает MAJOR.
- Каждый содержательный change set поставляемого пакета получает новый SemVer в том же коммите согласно [политике workspace](https://github.com/VanDalkvist/projects-home/blob/main/.agents/policy/development/AGENTS.md): исправления UI, поведения, токенов и опубликованных гайдов повышают PATCH; совместимые новые публичные возможности и параметры — MINOR; несовместимые изменения после 1.0 — MAJOR. При нескольких типах изменений выбирайте наибольший уровень.
- Деплой сайта можно группировать по осмысленным checkpoint. Повтор сборки неизменённого исходника сохраняет номер. Внутренние тестовые и ledger-only правки без изменения поставляемого поведения не требуют повышения. Не переиспользуйте опубликованный номер для другого содержимого.
- Номер меняется вместе с [CHANGELOG](../CHANGELOG.md): датированная запись включает все содержательные изменения с предыдущего опубликованного номера. VersionLabel в шапке получает фактический номер из package.json. Сверяйте активный Cloudflare deployment и SHA. Тег указывает только на проверенный коммит; не передвигайте опубликованные теги.
- `0.2.0` включает совместимый параметр `WorkspaceContextHeader.breadcrumbSize="large"`. Исходное значение `default` сохранено. У проекта нет обязательной миграции на новые размеры.
- `@vanya/brand` живёт отдельно: её версия и права на фирменный рисунок имеют собственного владельца. Декларация управляемой зависимости следует DEP-001; фактический SHA сохраняется в lockfile и receipts.

## Постоянная сборка сайта и ручная приёмка

Решение владельца от 30.11.2026: постоянная сборка сайта выполняет `bun run verify:build` (быстрые тесты, TypeScript, SemVer, проверка публикации и фактическая сборка). Playwright, consumer-smoke, установленный design lint и harness E2E запускаются явно, отдельно от обычной сборки. Публикация сайта допустима при открытых ручных проверках; фактические статусы фиксируются отдельно. Выпуск Git SemVer-тега следует DEP-001/AUTO-001; результаты отдельной ручной приёмки сохраняются независимо.

## Поставка Git-пакета

Канонический контракт: [DEP-001 и AUTO-001](https://github.com/VanDalkvist/projects-home/blob/main/.agents/policy/development/AGENTS.md).

1. Изменить пакет в main, обновить SemVer и CHANGELOG.md в том же change set. Выполнить предметные проверки изменённого контракта, публичности и безопасности.
2. Выпускать неизменяемый тег v<version> через выбранную общую детерминированную автоматизацию. Проверять, что тег существует и указывает на соответствующий коммит main. При недоступной автоматизации фиксировать BLOCKED/UNTAGGED и причину. Не перемещать опубликованные теги.
3. Управляемые development-потребители используют диапазон выбранного major по DEP-001. Перед переводом декларации проверить наличие подходящего тега; штатным install/update обновить lockfile и проверить затронутый потребитель. Смена major требует явного обновления диапазона. Мигрировать известные активные потребители при изменении контракта согласно Development-first.
4. Отдельно фиксировать результаты сборки сайта, consumer-smoke, браузерной и визуальной проверки. Не вводить обязательную ручную публикацию тега или дополнительный production/RC gate; сохранять применимые реальные проверки и ограничения безопасности.

## Исторический проверенный тег

Исторический проверенный релиз от 2026-11-25 — [v0.4.1](https://github.com/VanDalkvist/vanya-ui/tree/v0.4.1), SHA `71bcc0fa7ef7f77d908feb5745b642790a9a7482`, [отчёт приёмки](verification/71bcc0fa7ef7f77d908feb5745b642790a9a7482/README.md). Более новые версии CLI/гайдов в main могут использоваться локально; API выбирается по фактически установленному пакету. При выпуске нового проверенного тега обновите эту ссылку. Публикация сайта сама по себе не меняет подтверждённый релиз.

## Декларация зависимости

Для управляемых development-потребителей текущего major 5 используйте Git SemVer по DEP-001 (пример; при смене major обновить диапазон):

```json
{
  "dependencies": {
    "@vanya/ui": "git+ssh://git@github.com/VanDalkvist/vanya-ui.git#semver:5.*"
  }
}
```

Перед переходом подтвердите доступность подходящего тега. Сохраняйте @vanya/ui/tokens.css и актуальные экспорты установленной версии. Точный resolved SHA и lockfile фиксируют фактическую установку; исторические receipts и явно согласованные внешние production-контракты сохраняются. Публикация витрины сама по себе не обновляет установленные пакеты.

## Контракт поставки

Текущий пакет поставляется исходниками ESM: публичные пути — `@vanya/ui` и `@vanya/ui/tokens.css`. Все поля разрешения главного модуля ведут к `src/index.ts`; условие `types` объявлено первым. `dist/` — production-витрина, её HTML и assets не являются библиотечным артефактом.

Потребитель должен компилировать TS/TSX из зависимостей, использовать React 18/19 и Tailwind 4, регистрировать исходники UI через `@source`. Для TypeScript используйте `moduleResolution: "bundler"`. Для SSR сборщик должен трансформировать пакет (например, Vite `ssr.noExternal` при необходимости). CommonJS и прямой запуск source TSX в Node без трансформации не входят в контракт. Фактическая установка фиксируется resolved SHA и lockfile согласно DEP-001.

Проверка метаданных исходников выполняется вместе с Node-тестами. Фактическая совместимость каждого менеджера/сборщика и SSR подтверждается отдельным consumer-smoke; пока эти проверки не выполнены, поддержка соответствующей комбинации остаётся NOT_VERIFIED.

## Независимый consumer-smoke

Ручной запуск на машине с доступом к GitHub/codeload/npm registry, Node 22.12+ и Bun:

~~~sh
npm run test:consumer -- FULL_40_CHAR_SHA
# For harness-capable versions (0.5.0+):
npm run test:consumer -- FULL_40_CHAR_SHA --harness
~~~

Скрипт создаёт две временные директории вне репозитория: npm + React 18 и Bun + React 19, обе с Vite 8 / Tailwind 4. Каждая устанавливает source tarball конкретного SHA, проверяет точное разрешение прямой зависимости в lockfile, имя установленного пакета, TypeScript bundler resolution, клиентскую сборку и CSS, SSR build и фактическую HTML-разметку. Лог и receipt.json сохраняются рядом с lockfiles. Перед публикацией выписки проверьте локальные пути, параметры окружения и сведения инфраструктуры; исходные логи оставляйте локально. Результат FAIL/BLOCKED требует выяснения причины; тест не изменяет реальные потребители. Для просмотра исходников стенда без установки добавьте `--prepare-only`: этот режим оставляет статус NOT_RUN.

Для проверки затронутых consumer-контрактов используйте обе релевантные комбинации на точном SHA; визуальную/браузерную приёмку фиксируйте отдельно. Миграция с 0.2.x: проверить все SegmentedControl, которым нужны настоящие вкладки, передать `semantics="tabs"`, `tabId/panelId` и связанные панели; фильтры сохраняют обычные кнопки. Метаданные entrypoint теперь согласованы с source package; для SSR настроить трансформацию зависимостей. Продукты обновляются индивидуально.

## Миграция CraftCard в 0.4.0

`isInteractive={false}` теперь явно отключает действие карточки, даже если передан `onClick`. Если действие должно работать, уберите флаг или передайте true и реальный обработчик. Без обработчика карточка пассивна. Вложенные интерактивные элементы больше не запускают действие родительской карточки через всплытие click. Для карточек с независимыми действиями используйте пассивную поверхность и отдельные кнопки/ссылки; не задавайте вручную role=button/tabIndex для пассивной карточки. Свои обработчики и классы проверяйте при обновлении. Исторические результаты сохраняют точные SHA; активные управляемые декларации следуют DEP-001.

## Независимые критерии

- `PACKAGE_VERSION`: SemVer и changelog совпадают.
- `BUILD_VERIFIED`: тесты, типы, build прошли на конкретном SHA.
- `UI_VERIFIED`: UI открыт и визуально проверен в браузере.
- `TAGGED`: существует Git-тег именно этого SHA.
- `CONSUMER_UPDATED`: отдельный результат для каждого продукта.

Первая осмысленная исходная версия — `0.2.0`. Номер сам по себе **не означает**, что тег создан.

## Verified historical installation pins

The following public source identities describe historical checks. The current API and acceptance evidence must be checked independently before adoption.

- [0.5.0](https://github.com/VanDalkvist/vanya-ui/tree/3d344042218c6a5323e2c51da0e7582bdca1d30a): verified initial harness candidate, consumer smoke 2/2.
- [0.6.0](https://github.com/VanDalkvist/vanya-ui/tree/260a680c0fecb0491d3ccad3d176af11a090ca76): identity-capable candidate, verified consumer smoke.
- [1.0.0 consumer-smoke pin](https://github.com/VanDalkvist/vanya-ui/tree/a7c5a86356980e3319326d1a98e28f9f0b9a1d8b): both npm/React 18 and Bun/React 19 passed installation, types, CLI, lint, compiled CSS, client and SSR.
- [3.0.0](https://github.com/VanDalkvist/vanya-ui/tree/8fc08b24a40e978bf2d4e0900069f1488baf0ca0): 156 Vitest, 55 Node, 3 harness E2E, 140 functional browser tests and two consumer smoke passed; visual acceptance separately scoped.
- [3.0.1](https://github.com/VanDalkvist/vanya-ui/tree/03073cb25770df426bbcaa539c89a059ef68de1e): historical build and functional QA.

## Production ownership

The library owns reusable visual components, tokens, documentation, tests and standalone preview. The hosting application owns production composition and deployment. Pin the public source SHA, validate library build, and verify the actual deployed application separately. Internal operational receipts and provider identifiers stay outside the public publication boundary.

## Native token distribution

`/native-ui/v1.json` is the site-deployed, data-only native UI contract. `scripts/build-native-ui.mjs` compiles the exact pinned brand and canonical UI CSS; the artifact carries the deployed package SemVer and strict schemaVersion 1. Native consumers may follow compatible v1 snapshots automatically, retaining last known good state on failure or schema mismatch. The schema and exported role set remain stable within v1. New incompatible role sets or value grammar require a new contract version. This endpoint is separate from the tagged React/TSX library and never transfers arbitrary remote CSS or JavaScript. Site publication and tagged-package acceptance remain separate.
