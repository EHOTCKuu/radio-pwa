# Radio PWA 📻

> **📲 Скачать PWA-сборку (Android/Web):** [radio-pwa-web.zip](https://github.com/EHOTCKuu/radio-pwa/releases/download/v1.0.0/radio-pwa-web.zip) *(или открыть [страницу релизов](https://github.com/EHOTCKuu/radio-pwa/releases/))*  
> **Примечание:** архив содержит готовую сборку PWA (`dist`). Распакуй, залей на любой HTTPS-хостинг (или открой локально через `npm run preview`) и в Chrome на Android выбери **«Установить приложение»**.

Мобильное веб-приложение (PWA) для прослушивания онлайн-радио. Делал как пет-проект, чтобы на практике потренировать React 18, TypeScript, Zustand с персистентностью, SCSS Modules, нативный HTML5 `<audio>` и интеграцию с Media Session API.

Radio PWA помогает не забыть любимые станции: каталог, поиск по названию и тегам, избранное, свои потоки и управление плеером прямо с экрана блокировки.

## Стек

- **React 18** + **TypeScript** + **Vite**
- **SCSS Modules** — без UI-фреймворков и библиотек иконок, только инлайн SVG
- **Zustand** + `persist` (localStorage) — избранное, свои станции, тема, акцент, качество, последняя станция
- **vite-plugin-pwa** — manifest.json, service worker, установка на главный экран
- **HTML5 `<audio>`** + **Media Session API** — фон, шторка уведомлений, кнопки Play / Pause / Next / Prev (включая Bluetooth)
- **Radio Browser API** — бесплатный каталог станций
- **Vitest** + **Testing Library** — unit- и компонентные тесты
- **Playwright** — базовый e2e
- **ESLint** (`jsx-a11y`, `react-hooks`) + **Prettier**

## Как это работает

### Избранное и обзор

При запуске открывается вкладка Favorites, если там уже есть станции; иначе — Browse. Во вкладке Browse есть поиск с дебаунсом 400 мс по названию и быстрые чипсы-теги: `lofi`, `rock`, `electronic`, `jazz`, `news`, `russian`.

В список попадают только HTTPS-потоки, чтобы на мобильных не было ошибок смешанного контента. Активная станция подсвечивается в списке, а при переключении Next/Prev список автоматически центрируется на выбранной строке.

### Плеер и фоновая работа

Аудио-движок построен на нативном `<audio>` без сторонних плееров. Обрабатываются состояния idle / loading / playing / error, есть авто-переподключение при кратковременном обрыве сети (до 3 попыток).

Через Media Session API в системную шторку Android передаются название станции, страна/теги и иконка. Обрабатываются системные кнопки Play, Pause, Next Track, Previous Track, включая кнопки на Bluetooth-наушниках.

### Страны и флаги

У каждой станции показывается флаг страны по `countrycode` (с fallback на эмодзи-флаг) и мягкая цветовая подложка под страну.

### Свои станции

Можно вручную добавить станцию по прямой HTTPS-ссылке на поток, указать название, страну и код страны. URL валидируется: только `https://`, без `localhost` и приватных IP.

### Качество

В шапке Browse доступен ряд сортировки/фильтра по качеству:

- **All** — без изменений
- **Low** — сортировка по возрастанию битрейта (полезно при слабом интернете)
- **Standard** — сначала станции около 128 kbps
- **High** — только станции от 128 kbps и с неизвестным битрейтом
- **Best first / Worst first** — сортировка по убыванию/возрастанию битрейта

### Тема и акценты

Три режима темы: System, Dark, Light. Дополнительно можно выбрать один из 8 акцентных цветов: gray, red, orange, green, blue, purple, pink, cyan. Всё сохраняется в localStorage.

### Белый шум и таймер сна

Кнопка с луной в шапке включает белый шум (генерация через Web Audio API). При запуске станции шум автоматически выключается.

В нижней панели плеера есть сон-таймер на 15 / 30 / 60 минут: выбранная кнопка превращается в обратный отсчёт `MM:SS`, по нулю ставит воспроизведение на паузу и глушит белый шум.

### Офлайн и обновления

При потере сети сверху появляется баннер No internet connection. Service worker обновляется автоматически, при наличии новой версии показывается подтверждение.

## Данные и API

Станции подтягиваются с Radio Browser API:

- таймаут запроса 8 секунд через `AbortController`
- кэширование ответов в памяти на 5 минут
- отмена активного запроса при новом поиске
- различение ошибок: таймаут, сеть, HTTP, парсинг
- фильтрация только `https://`-потоков

## Безопасность

- CSP в `index.html`: `default-src 'self'`, `connect-src` только на Radio Browser API, `media-src https:`
- Валидация URL своих станций: запрет `http://`, `localhost`, приватных IP
- `persist` в Zustand с `version: 1` и миграцией

## Тестирование и качество кода

- **Vitest** — unit-тесты для `utils/quality.ts` и `utils/url.ts`, тесты стора
- **Playwright** — базовый e2e-сценарий
- **ESLint** (`jsx-a11y`, `react-hooks`) — 0 ошибок
- Строгий `tsconfig`: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`

## Структура

- `src/api` — слой Radio Browser API (поиск, кэш, таймауты)
- `src/components` — PlayerBar, StationList, SearchBar, TabBar, AddStationModal, SettingsModal
- `src/hooks` — useRadioPlayer, useStations, useTheme, useOnline, useWhiteNoise, useSleepTimer
- `src/store` — Zustand-стор с persist
- `src/types` — доменные типы
- `src/utils` — quality, country, url
- `public` — PWA-иконки

## Запуск

    git clone https://github.com/EHOTCKuu/radio-pwa.git
    cd radio-pwa
    npm install
    npm run dev

Команды:

- `npm run dev` — dev-сервер
- `npm run build` — production-сборка
- `npm run preview -- --host` — preview для проверки PWA на телефоне
- `npm run lint` — линтер
- `npm run test` — тесты
- `npm run e2e` — e2e

Для проверки установки на Android открой `npm run preview -- --host` с телефона (или задеплой на HTTPS-хостинг) и в Chrome выбери «Установить приложение».

## Скриншоты

<table>
  <tr>
    <td align="center">
      <b>Главная</b><br><br>
      <img src="./docs/main.webp" width="250" alt="Главная" />
    </td>
    <td align="center">
      <b>Настройки</b><br><br>
      <img src="./docs/setting.webp" width="250" alt="Настройки" />
    </td>
  </tr>
</table>