# #43 — Contribution: Chart Composition

Статус: PROPOSED / DEFERRED. 02.12.2026. Владелец разрешил оформить proposal; реализация, изменение канона, публикация и обновление consumer pins отложены до отдельного решения.

## Проблема и цель

Регулярный аналитический экран требует спокойной плотной композиции многосерийного интерактивного графика. Уже существуют SineWave, EnergyRadar, SpiderRadar, SectionToolbar, FilterSelect, SegmentedControl, RangeSlider, ActionButton и правила стабильной геометрии. Требуется проверить общий композиционный рецепт на их основе.

## Предлагаемый документационный patch (кандидат)

Добавить раздел Chart Composition в working-surfaces и ссылку из DESIGN после проверки:
- Summary: агрегат, единица и временной диапазон на общей ведущей оси.
- Toolbar: отдельные группы области данных и взаимоисключающего вида; Quiet, единая сетка, доступные имена.
- Plot: стабильный прямоугольник и шкала при изменениях фильтра, серии, загрузки; исходные точки доступны.
- Timeline: выбранная дата и значение, синхронные курсор и RangeSlider.
- Interactive legend: независимые toggles с постоянным цветом, названием, точным наблюдаемым счётчиком; видимый pressed state. Позиция над графиком или после временной шкалы — проверяемый вариант композиции.
- Status: доступные сведения о полноте, unknown, pending и error; не смешивать число наблюдений и оценку полноты. При отсутствии снимка отображать unknown. Нулевое наблюдаемое количество при доступном снимке сохраняет смысл счётчика.
- Компактный desktop пример (около 2/3 viewport как гипотеза потребителя); адаптивный document flow, доступность всех контролов при узком экране/zoom. Размер является параметром композиции приложения.

## Границы и решение reuse-first

Потребитель владеет доменными данными, агрегацией, режимами, выбранной точкой, семантическими адресами. Библиотека владеет визуальным языком, общими примитивами и доступностью. Начать с документационного рецепта и синтетического showcase. ChartFrame/ChartToolbar/Legend как публичные API рассматривать после доказанного повторного применения; сохранять текущие exports. Не добавлять chart engine, зависимости, глобальную state machine, отдельный overlay и новые токены без обоснования. Приватные данные, скриншоты и provenance потребителей не публиковать.

## Источники

- [DESIGN](../../DESIGN.md), [working surfaces](../composition/working-surfaces.md#11-stable-geometry-during-ordinary-workspace-interaction), [design reference canon](../research/design-reference-canon-2026-11-27.md), [contributing](../patterns/contributing.md), [regression gate](../patterns/regression-gate.md).
- [Linear Insights](https://linear.app/docs/insights), [Apple HIG Charts](https://developer.apple.com/design/human-interface-guidelines/charts), [shadcn/ui Area Charts](https://ui.shadcn.com/charts/area): reference-only; оригинальная композиция и токены Vanya UI. Визуальное сравнение ещё не выполнено.
- Базовый library SHA b1f8d63f4ef12b0b1557d706027305d1a5ac4037. Изучены DESIGN, exports, канон, working surfaces, contributing, regression gate.

## Приёмка будущего patch

- [ ] Проверить потребительский эксперимент и выбрать минимальный общий рецепт, согласовать границы публичного API.
- [ ] Синтетический showcase: сводка, фильтры, три режима, переключаемые серии, timeline, partial/unknown/zero; markup через существующий API.
- [ ] Light/dark, 1440/1024/390/320, 200% zoom, клавиатура, доступные hit areas; реальные изменения данных и сохранение geometry/selection, отсутствие overflow страницы.
- [ ] Проверить применимые UI-01–14, исходный baseline и соседние примеры; `node scripts/ui-pipeline.mjs contribute --project . --json`, `npm run verify:local`, применимый `npm run test:browser`; Arch Loop согласно действующему контракту.
- [ ] Обновить канон, publication map при необходимости; SemVer и обновление consumer pins отдельно.

## Receipt

Только proposal. Код библиотеки, канонические правила, showcase, package version и публикация не изменены. Визуальные/нативные проверки NOT_RUN. Вариант размещения легенды и геометрия остаются экспериментальными. Issue: [#43](https://github.com/VanDalkvist/vanya-ui/issues/43).
