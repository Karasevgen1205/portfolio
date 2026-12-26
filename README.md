# Портфолио Fullstack & AI Developer

Персональный сайт-портфолио с админ-панелью: публичная визитка (hero, компетенции, проекты с фильтрами, контакты) и закрытый раздел для управления кейсами.

Публичная часть мультиязычная: русский (`/ru`) и английский (`/en`) из коробки, новые языки добавляются через админку (`/admin/translations`) без изменения кода и редеплоя. Язык определяется по префиксу URL, cookie `NEXT_LOCALE`, `Accept-Language` или языку по умолчанию из БД.

> Короткий контекст для ИИ-агентов и новых участников (стек, карта кода, паттерны i18n, грабли, чек-лист проверки) — в [`AGENTS.md`](./AGENTS.md). Этот README — полная документация.

## Стек

| Слой | Технологии |
| --- | --- |
| Фреймворк | Next.js 16 (App Router, Server Components, Server Actions, Turbopack), React 19 |
| Язык | TypeScript (strict, `noUncheckedIndexedAccess`) |
| Стили | Tailwind CSS 4 (CSS-first конфигурация, токены темы, светлая/тёмная тема) |
| БД | PostgreSQL 17 + Prisma ORM 7 (`prisma-client` generator + `@prisma/adapter-pg`) |
| Валидация | zod 4 (одни и те же схемы для форм и JSON API) |
| Авторизация | JWT (HS256, `jose`) в httpOnly-cookie, bcrypt-хеши паролей |
| Мультиязычность | Своя i18n на БД: языки и переводы в PostgreSQL, роутинг `/[locale]/…`, `unstable_cache` с тегом `translations` |
| Шрифты | Geist / Geist Mono через `next/font` (латиница + кириллица) |

## Быстрый старт

```bash
# 1. Зависимости
yarn install

# 2. Переменные окружения
cp .env.example .env       # при необходимости поправьте значения

# 3. PostgreSQL (Docker)
yarn db:up                 # docker compose up -d (postgres:17-alpine, порт 5432)

# 4. Схема БД + демо-данные
yarn db:deploy             # применить миграции (init + i18n: languages, translations, project_translations)
yarn db:seed               # языки + словарь интерфейса (ru/en) + 1 администратор + 5 проектов с переводами

# 5. Разработка
yarn dev                   # http://localhost:3000 → редирект на /ru (или /en по языку браузера)
```

Учётные данные администратора берутся из `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`, по умолчанию `admin@example.com` / `changeme123`). Вход — `/login`, после входа открывается `/admin`.

> Свой Postgres вместо Docker? Достаточно указать свой `DATABASE_URL` и выполнить `yarn db:deploy && yarn db:seed`.
>
> В production-сборке cookie сессии получает флаг `Secure`, поэтому локальный вход через `yarn start` по http://localhost работает только если браузер считает localhost защищённым (Chrome/Firefox — да, curl — нет). Для локальной отладки входа используйте `yarn dev`.

## Скрипты

| Команда | Что делает |
| --- | --- |
| `yarn dev` | Дев-сервер Next.js |
| `yarn build` / `yarn start` | Production-сборка и запуск |
| `yarn typecheck` | `tsc --noEmit` |
| `yarn db:up` / `yarn db:down` | Поднять/остановить Postgres в Docker |
| `yarn db:generate` | Перегенерировать Prisma Client в `src/generated/prisma` |
| `yarn db:migrate` | Создать и применить миграцию (dev) |
| `yarn db:deploy` | Применить существующие миграции (prod/CI) |
| `yarn db:seed` | Заполнить БД языками, словарём, администратором и демо-проектами |
| `yarn db:seed:i18n` | Только i18n: языки, словарь интерфейса и перенос текстов проектов |
| `yarn db:reset` | Сбросить БД, применить миграции и seed заново |
| `yarn db:studio` | Prisma Studio |

## Переменные окружения

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL` | Строка подключения PostgreSQL |
| `JWT_SECRET` | Секрет подписи JWT (минимум 16 символов; генерируйте `openssl rand -hex 32`) |
| `ADMIN_EMAIL` | Email администратора (используется seed-скриптом и подсказкой на /login в dev) |
| `ADMIN_PASSWORD` | Пароль администратора (минимум 8 символов, хранится только как bcrypt-хеш) |

## Структура проекта

Фронтенд разбит по методологии **Feature-Sliced Design**: слои идут сверху вниз, импорт разрешён только «вниз» (`app → _pages → widgets → features → entities → shared`), обратные и горизонтальные импорты между слайсами запрещены. У каждого слайса свой публичный API — `index.ts` рядом с сегментами `ui/`, `model/`, `api/`.

```
prisma/
  schema.prisma          # User, Project + enum ProjectCategory + Language, Translation, ProjectTranslation
  dictionary.ts          # канонический словарь интерфейса (ключ → ru/en + описание) — источник для сида
  seed.ts                # i18n + администратор + 5 демо-проектов с переводами ru/en
  seed-translations.ts   # языки, словарь интерфейса, перенос текстов проектов в project_translations
  migrations/            # SQL-миграции (init, i18n)
public/
  resume-ru.pdf  resume-en.pdf   # PDF-заглушки резюме (ссылки — в languages.resumeUrl)
src/
  proxy.ts               # защита /admin и мутирующих /api + языковой роутинг /<locale>/…
  app/                   # слой app: только роутинг Next.js
    layout.tsx           # <html lang> из заголовка proxy, шрифты, базовые metadata, скрипт темы
    not-found.tsx        # → _pages/not-found (локаль — из заголовка proxy)
    [locale]/            # публичные роуты: /ru, /en, /<код нового языка>
      layout.tsx         # проверка активности языка, getDictionary, шапка/подвал, DictionaryProvider
      page.tsx           # главная → _pages/home
      projects/[slug]/   # страница проекта → _pages/project-detail
    admin/               # админка (без языкового префикса): проекты + /admin/translations
    login/               # страница входа
    api/auth/            # POST /api/auth/login, /api/auth/logout
    api/languages/       # GET /api/languages — активные языки и язык по умолчанию
    api/projects/        # REST: GET/POST /api/projects, GET/PUT/PATCH/DELETE /api/projects/[id]
    globals.css          # Tailwind 4 + токены темы
  _pages/                # pages: композиция виджетов на конкретный маршрут
    home/                # главная (hero + skills + projects + contact)
    project-detail/      # страница проекта
    login/               # вход в админку (+ model/resolve-next-path)
    admin-dashboard/     # список проектов (+ model/notices — уведомления ?notice=)
    project-create/      # создание проекта
    project-edit/        # редактирование проекта
    admin-translations/  # языки сайта + таблица ключей локализации (поиск, фильтр непереведённых)
    admin-translation-create/  admin-translation-edit/   # CRUD ключа локализации
    not-found/           # 404
  widgets/               # крупные самостоятельные блоки
    site-header/  site-footer/  hero/  skills/  projects/  contact/
    admin-shell/         # каркас админки: шапка + выход + переключатель темы
    admin-projects-table/
  features/              # пользовательские сценарии
    theme-toggle/        # переключение светлой/тёмной темы
    login/               # форма входа + api/login-request (POST /api/auth/login)
    logout/              # кнопка выхода + Server Action
    project-filters/     # фильтры каталога: табы направлений, теги стека, счётчик
    project-details/     # модалка с описанием архитектуры
    project-form/        # форма проекта (табы по языкам) + Server Action сохранения
    project-delete/      # кнопка удаления + Server Action
    locale-switcher/     # переключатель языков в шапке (cookie NEXT_LOCALE + смена префикса)
    language-manage/     # Server Actions и формы управления языками (добавить/править/вкл/основной)
    translation-manage/  # Server Actions и формы CRUD ключей локализации
  entities/              # доменные сущности
    project/
      model/             # направления, типы, zod-схемы (categories, types, schema, normalize)
      api/               # запросы к БД + revalidatePath (только сервер)
      ui/                # CategoryBadge, ProjectCard
    language/
      model/             # типы, zod-схемы форм, resolveResumeUrl (фоллбэк резюме)
      api/               # CRUD языков + getLocaleConfig (TTL-кэш для proxy)
    translation/
      model/             # типы матрицы переводов, zod-схемы ключа и значения
      api/               # getDictionary (unstable_cache, тег translations) + CRUD ключей
    session/
      model/             # loginSchema (валидация email/пароля)
      api/               # authenticate / createSession / getSession / requireSession
  shared/                # переиспользуемый код без привязки к домену
    config/site.ts       # языконезависимые данные: имя, email, соцсети
    i18n/                # dictionary.ts (типы, t с {плейсхолдерами}), context.tsx (провайдер словаря)
    lib/                 # cn, slugify, formatDate(locale), zod, prisma, rate-limit, action-state,
                         # session-token, locale (cookie/префиксы/Accept-Language), cache (тег translations)
    ui/section-heading.tsx  ui/form-field.tsx
```

Особенности слоёв:

- `src/_pages` (а не `src/pages`) — чтобы Next.js не принял каталог за Pages Router; файлы в `app/` остаются тонкими: `metadata`, `generateMetadata`, `dynamic` и рендер страницы из `_pages`.
- Server Actions лежат в `api/` своей фичи (`features/project-form/api/save-project-action.ts`), а не в общем каталоге `actions/`.
- Серверный код сущностей вынесен в отдельные точки входа: `@/entities/project/api` (Prisma + `revalidatePath`), `@/entities/project/model` (zod-схемы), `@/entities/language/api`, `@/entities/translation/api`, `@/entities/session/api` (cookie + bcrypt). Корневые `index.ts` сущностей клиент-безопасны: импорт `@/entities/project` из клиентского компонента не тянет ни Prisma, ни zod, ни `jose` в бандл браузера.
- `@/shared/lib/session-token` и `@/shared/lib/locale` не зависят от Node.js API, поэтому их использует и `proxy.ts` (app-слой), и `entities/session/api` / клиентские компоненты.
- Словарь интерфейса живёт в БД, поэтому код оперирует только ключами (`t('hero.title')`): серверные компоненты получают `t` из `getDictionary(locale)`, клиентские — через `useTranslations()` из `DictionaryProvider`.

## Аутентификация и безопасность

- Пароли хранятся только как bcrypt-хеши (cost 12). Если пользователь не найден, всё равно выполняется `bcrypt.compare` с фиктивным хешем — время ответа не зависит от существования email.
- Сессия — JWT (HS256, `jose`, TTL 8 часов, `iss=portfolio`, `aud=portfolio-admin`) в cookie `portfolio_session` с флагами `httpOnly`, `sameSite=strict`, `secure` в production.
- `src/proxy.ts` (Next.js 16 Proxy, бывший middleware) проверяет cookie до рендера:
  - `/admin` и `/admin/*` без сессии → редирект на `/login?next=<исходный путь>`;
  - `POST/PUT/PATCH/DELETE /api/*` без сессии → `401 JSON`.
- Дополнительная проверка сессии выполняется в `admin/layout.tsx`, в Server Actions (`saveProjectAction`, `deleteProjectAction`) и в мутирующих Route Handlers — защита не зависит только от proxy.
- `loginSchema` нормализует email (`trim` + lowercase), форма входа и API используют одни и те же zod-схемы.
- `/api/auth/login` ограничен in-memory лимитером (10 попыток за 10 минут на пару IP + email → `429` с `Retry-After`). Для нескольких инстансов замените хранилище на Redis.
- Редирект после входа разрешён только на относительные пути (`next` не может быть `//evil.com`).
- Выход (`logoutAction` / `POST /api/auth/logout`) очищает cookie. Так как JWT — stateless, уже выданный токен остаётся валидным до истечения TTL (8 часов). Если нужен мгновенный отзыв — добавьте таблицу сессий или чёрный список `jti`.

## Мультиязычность (i18n)

Публичная часть сайта живёт под префиксом языка: `/<locale>/…` (`/ru`, `/en`, любой добавленный в админке код). Разделы `/admin/*` и `/login` остаются без префикса — интерфейс админки на базовом языке.

### Модель данных

| Таблица | Назначение |
| --- | --- |
| `languages` | Поддерживаемые языки: `code` (PK, ISO), `name`, `resumeUrl`, `isDefault`, `isActive`. |
| `translations` | Ключи интерфейса: `key` + `locale` (FK → `languages.code`, `onDelete: Cascade`), `value`, `description`. Уникальный индекс `(key, locale)`. |
| `project_translations` | Переводимые поля проекта (`title`, `summary`, `architectureDetails`) для пары `(projectId, locale)`. В `projects` остались только языконезависимые поля: `slug`, `category`, `techStack`, ссылки, `featured`, `order`. |

Миграция `20261226150000_i18n` создаёт таблицы, заводит `ru` (по умолчанию, `/resume-ru.pdf`) и `en` (`/resume-en.pdf`) и переносит тексты существующих проектов в `project_translations` — данные не теряются.

### Роутинг и определение языка

`src/proxy.ts` (Next.js 16 Proxy, бывший middleware):

1. `/api/*`, `/admin`, `/admin/*`, `/login`, файлы с расширением (`*.pdf`, `favicon.ico`) — без языковой логики; для `/admin` работает проверка сессии.
2. Первый сегмент — активный язык из БД → страница отдаётся как есть, код языка уходит в заголовке `x-locale` (его читает root layout для `<html lang>`).
3. Сегмент похож на код языка, но такого активного языка нет (`/fr/...`) → редиректа нет, `app/[locale]/layout.tsx` вызывает `notFound()` (404).
4. Префикса нет (`/`, `/projects/my-app`) → `307` на `/<detected>/…`: язык берётся из cookie `NEXT_LOCALE` → `Accept-Language` → `isDefault` из БД.

Активные языки прокси читает из БД через `getLocaleConfig()` — TTL-кэш 30 секунд в памяти процесса, сбрасывается при изменении языков в админке. Тот же список публично доступен как `GET /api/languages`.

`LanguageSwitcher` в шапке показывает активные языки, пишет выбранный код в cookie `NEXT_LOCALE` и переходит на тот же путь с заменой префикса: `/ru/projects/ai-bot` → `/en/projects/ai-bot`.

### Словарь и переводы

- `getDictionary(locale)` (`@/entities/translation/api`) обёрнут в `unstable_cache` с тегом `translations`; пустые/отсутствующие ключи подставляются из языка по умолчанию.
- Серверные компоненты получают `t` (`createTranslator(dictionary)`), клиентские — через `useTranslations()`; `DictionaryProvider` монтируется в `app/[locale]/layout.tsx`.
- В текстах работают плейсхолдеры: `projects.filters.found` = `Найдено проектов: {visible} из {total}`.
- Названия технологий и брендов (React, Next.js, PostgreSQL, GitHub, …) не переводятся.
- `generateMetadata` в `app/[locale]/layout.tsx` и `app/[locale]/projects/[slug]/page.tsx` формирует переведённые `title`/`description` и `alternates.languages` (hreflang) для всех активных языков.

### Резюме (PDF)

Кнопка «Скачать резюме» берёт ссылку из `languages.resumeUrl` текущего языка, а если поле пустое — из языка по умолчанию (`resolveResumeUrl`). Заглушки `public/resume-ru.pdf` и `public/resume-en.pdf` уже в репозитории — замените их своими файлами.

### Админка: /admin/translations

- **Языки сайта**: добавить язык (`code`, `name`, `resumeUrl`), поправить название и ссылку на резюме, включить/выключить (`isActive`), назначить основной (`isDefault`). При добавлении языка сразу создаются пустые записи переводов по всем существующим ключам; язык по умолчанию выключить нельзя.
- **Ключи локализации**: таблица «ключ × язык», поиск по ключу/тексту, фильтр «Только непереведённые» (пусто хотя бы для одного активного языка), создание ключа сразу с переводами для всех языков, редактирование и переименование (связи по языкам сохраняются), удаление вместе со всеми переводами.
- **Форма проекта** (`/admin/projects/new`, `/admin/projects/[id]/edit`) — табы по языкам для `title`, `summary`, `architectureDetails`. Полностью пустой неосновной язык не сохраняется: на сайте включится фоллбэк на язык по умолчанию.
- Любая мутация вызывает `revalidateTag('translations')` и `revalidatePath('/[locale]', 'layout')` (`@/shared/lib/cache`), поэтому правки видны на сайте сразу.

## REST API

| Метод | Путь | Доступ | Описание |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | публично | `{ email, password }` → ставит cookie сессии |
| `POST` | `/api/auth/logout` | публично | Удаляет cookie сессии |
| `GET` | `/api/languages` | публично | Активные языки сайта и язык по умолчанию |
| `GET` | `/api/projects?category=AI&locale=en` | публично | Список проектов: фильтр по направлению и язык текстов (опционально) |
| `GET` | `/api/projects/:id` | публично | Один проект по id (`?locale=` — язык текстов) |
| `POST` | `/api/projects` | админ | Создать проект |
| `PUT`/`PATCH` | `/api/projects/:id` | админ | Полное обновление проекта |
| `DELETE` | `/api/projects/:id` | админ | Удалить проект |

Тело запроса на создание/обновление (переводимые поля — в `translations` по кодам языков):

```json
{
  "slug": "ai-knowledge-assistant",
  "category": "AI",
  "techStack": ["Next.js", "TypeScript", "pgvector"],
  "imageUrl": "https://example.com/cover.png",
  "demoUrl": "https://demo.example.com",
  "repoUrl": "https://github.com/example/repo",
  "featured": true,
  "order": 1,
  "translations": {
    "ru": {
      "title": "AI-ассистент по базе знаний",
      "summary": "RAG-ассистент по внутренней документации с цитатами и стримингом ответов.",
      "architectureDetails": "PostgreSQL + pgvector, гибридный поиск, реранк…"
    },
    "en": {
      "title": "AI knowledge base assistant",
      "summary": "RAG assistant over internal documentation with citations and streamed answers."
    }
  }
}
```

Совместимость: плоские `title` / `summary` / `architectureDetails` в корне тела по-прежнему принимаются и трактуются как перевод языка по умолчанию (`withLegacyProjectPayload`).

`slug` можно не указывать — он сгенерируется из `title` языка по умолчанию (кириллица транслитерируется) и при необходимости получит числовой суффикс. Ответы `GET` отдают тексты на языке из `?locale=` (по умолчанию — язык сайта по умолчанию). Ошибки валидации возвращаются со статусом `422` в виде `{ error, fieldErrors }`, где ключи вложенных полей склеены точкой (`translations.ru.title`). Статусы: `200` — успех, `400` — битый JSON или некорректный id, `401` — нет сессии, `404` — проект не найден, `409`-подобных конфликтов нет (slug уникализируется автоматически).

Пример работы через curl:

```bash
# вход (сохраняем cookie)
curl -i -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"changeme123"}'

# список проектов
curl -s http://localhost:3000/api/projects | head -c 400

# создание проекта (без cookie вернёт 401)
curl -i -b cookies.txt -X POST http://localhost:3000/api/projects \
  -H 'Content-Type: application/json' \
  -d '{"title":"Проверка API","category":"BACKEND","summary":"Короткое описание для проверки API.","techStack":["Node.js"]}'
```

## Кастомизация

- **Личные данные** (имя, email, соцсети) — в `src/shared/config/site.ts`.
- **Тексты интерфейса** (роль, УТП, метрики, подписи, метаданные) — в админке `/admin/translations`; начальные значения — в `prisma/dictionary.ts` (`yarn db:seed:i18n` добавляет недостающие ключи, не перезаписывая правки из админки).
- **Резюме** — файлы `public/resume-ru.pdf`, `public/resume-en.pdf`; путь для каждого языка задаётся в админке (поле «Резюме (PDF)»).
- **Языки** — добавляются в `/admin/translations`: новый код сразу доступен по `/<code>/…` и в переключателе шапки, без редеплоя.
- **Проекты** — через админку `/admin` (тексты — на табах языков) или `prisma/seed.ts`.
- **Тема** — токены цветов в `src/app/globals.css` (`:root` и `.dark`); переключатель темы хранит выбор в `localStorage`.

## Рендеринг и кэш

Публичные страницы (`/<locale>`, `/<locale>/projects/[slug]`) и API работают в режиме `force-dynamic`: контент всегда актуален, а `yarn build` не требует доступной БД. Словарь интерфейса кэшируется `unstable_cache` с тегом `translations`; мутации в админке вызывают `revalidateTag('translations')`, `revalidatePath('/[locale]', 'layout')`, `revalidatePath('/admin')` — если переведёте страницы на статическую генерацию/ISR, инвалидация уже будет работать. Список активных языков для `proxy.ts` кэшируется в памяти на 30 секунд (`getLocaleConfig`) и сбрасывается при изменении языков.

## Деплой

1. Поднимите PostgreSQL и примените миграции: `yarn db:deploy`.
2. Задайте `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
3. Один раз выполните `yarn db:seed` (языки, словарь интерфейса, администратор; существующие проекты обновятся по slug).
4. Соберите и запустите: `yarn build && yarn start` (за reverse-proxy с HTTPS, чтобы cookie получала флаг `secure`).
