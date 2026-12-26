# AGENTS.md — сжатый контекст проекта

Портфолио fullstack/AI-разработчика: публичная визитка с мультиязычностью **из БД** + закрытая админка.
Полная документация (стек, структура, i18n, REST API, деплой) — в `README.md`. Этот файл — выжимка того,
что нужно знать **до** первого изменения кода.

## Стек

Next.js **16.5.3** (App Router, RSC, Server Actions, Turbopack) · React 19 · TypeScript 7 strict +
`noUncheckedIndexedAccess` · Tailwind CSS 4 (CSS-first, токены темы, светлая/тёмная) · PostgreSQL 17 +
Prisma 7.10.1 (`prisma-client` генератор → `src/generated/prisma`, драйвер `@prisma/adapter-pg`) ·
zod 4 (одни схемы для форм и JSON API) · JWT HS256 (`jose`) в httpOnly-cookie + bcrypt · i18n своя, на БД.
Пакетный менеджер — **yarn**, `"type": "module"`.

## Команды

```bash
yarn dev | build | start | typecheck
yarn db:up | db:down            # Postgres в Docker (postgres:17-alpine, :5432)
yarn db:deploy | db:migrate | db:generate | db:reset | db:studio
yarn db:seed                    # языки + словарь + админ + 5 демо-проектов с переводами
yarn db:seed:i18n               # только i18n (идемпотентно, правки из админки не затирает)
```

Админ из `.env`: `ADMIN_EMAIL` / `ADMIN_PASSWORD` (по умолчанию `admin@example.com` / `changeme123`), вход — `/login`.

## Маршруты

| Путь | Назначение |
| --- | --- |
| `/[locale]`, `/[locale]/projects/[slug]` | публичные страницы (префикс языка обязателен) |
| `/login`, `/admin`, `/admin/projects/new`, `/admin/projects/[id]/edit` | админка, **без** языкового префикса |
| `/admin/translations`, `/new`, `/edit?key=…` | CRUD языков и ключей словаря |
| `/api/auth/login`, `/api/auth/logout` | сессия |
| `/api/languages` | активные языки + `defaultLocale` (публичный) |
| `/api/projects`, `/api/projects/[id]` | REST; локале-зависимо (`?locale=`), GET публичный, мутации под cookie |

## Карта кода (FSD)

Импорт только «вниз»: `app → _pages → widgets → features → entities → shared`. У слайса свой `index.ts`
(публичный API) и сегменты `ui/ model/ api/`.

- `src/proxy.ts` — Next 16 переименовал `middleware` → `proxy`. Здесь защита `/admin` + мутирующих `/api`
  и **языковой роутинг**: пропускает `/api`, `/admin`, `/login`, файлы с расширением; путь без префикса → 307 на
  `/{NEXT_LOCALE → Accept-Language → isDefault}`; кладёт заголовок `x-locale` (его читает `app/layout.tsx` для `<html lang>`).
- `src/app/` — только роутинг Next.js (тонкие файлы): `params`/`searchParams` в Next 16 — **Promise** (`await params`).
  `app/[locale]/layout.tsx` проверяет активность языка (`notFound()` → 404 для `/fr`), грузит словарь,
  рендерит `DictionaryProvider` + шапку/подвал; `generateMetadata` даёт переведённые title/description
  и `alternates.languages` (hreflang).
- `src/_pages/` (именно `_pages`, чтобы Next не принял за Pages Router) — композиция виджетов на маршрут.
- `src/widgets/`, `src/features/`, `src/entities/`, `src/shared/` — по FSD; Server Actions живут в `features/*/api/`.
- Корневые `index.ts` сущностей **клиент-безопасны**; всё серверное (Prisma, session, часть zod-схем) — в
  `@/entities/*/api` и `@/entities/*/model`. Клиентские компоненты не должны тянуть zod/jose/Prisma в бандл.

## i18n (главное)

- Таблицы: `languages(code PK, name, resumeUrl, isDefault, isActive)`;
  `translations(key, locale → languages.code ON DELETE CASCADE, value, description, UNIQUE(key, locale))`;
  `project_translations(projectId, locale, title, summary, architectureDetails, UNIQUE(projectId, locale))`.
  У `projects` **нет** текстовых колонок — только язык-независимые поля (slug, category, techStack, featured, order).
- Словарь интерфейса — 103 ключа, эталон в `prisma/dictionary.ts`; сид `prisma/seed-translations.ts`.
- Server Component: `const t = createTranslator(await getDictionary(locale))`, дальше `t('hero.title')`,
  и `t` передаётся пропсом в виджеты. `getDictionary` — `unstable_cache` с тегом `translations`,
  пустые/отсутствующие значения подставляются из языка по умолчанию.
- Client Component: `useTranslations()` и `useLocale()` из `@/shared/i18n/context`.
- В публичном UI только ключи (`t('…')`), бренды/технологии не переводятся. **Админка намеренно только на русском.**
- Новый язык = только данные (`/admin/translations` или строка в `languages` + `yarn db:seed:i18n`), код не меняется;
  `isActive = false` → префикс отдаёт 404. Резюме — `resolveResumeUrl(languages, locale)` (фоллбэк на default).
- Инвалидация кэша после **любой** мутации языков/ключей/проектов: `revalidateTranslationsCache()` из
  `@/shared/lib/cache` (`revalidateTag('translations', { expire: 0 })` + `revalidatePath('/[locale]', 'layout')`).
  Next 16 требует второй аргумент у `revalidateTag`; список языков в proxy кэшируется на 30 с (`invalidateLocaleConfig()`).
- Форма проекта (`features/project-form`): табы по языкам, имена полей `translations.<locale>.<field>`,
  все панели остаются в DOM (чтобы FormData была полной), ошибки вложенные — `createProjectFormSchema(defaultLocale)`.
  Пустой не-default язык не сохраняется; `updateProject(id, data, { clearLocales })` удаляет очищенные переводы.
- REST API принимает и старый плоский payload (`title/summary/architectureDetails`) — нормализация в
  `withLegacyProjectPayload` (`entities/project/model/normalize.ts`).

## Паттерны кода

- Формы — Server Actions + `useActionState` (`shared/lib/action-state.ts`), работают **без JS** (progressive
  enhancement): не ломать скрытые `$ACTION_*`-поля, не уводить submit в `onClick`.
- После мутации: revalidate + `redirect('/admin/...?notice=…')`; тексты уведомлений — в `_pages/*/model/notices.ts`.
- Валидация: zod-схемы в `model/`; ошибки в форму — через `toFieldErrors` (`shared/lib/zod`);
  поле формы — `FormField` из `@/shared/ui/form-field`.
- Стили: только токены Tailwind (`bg-surface`, `text-muted`, `border-line`, `text-accent` …), без хардкода цветов;
  классы склеиваются через `cn` (`shared/lib/cn.ts`).
- Комментарии и UI-тексты — на русском; комментарий объясняет «зачем», а не пересказывает код.

## Грабли

1. `next.config.ts`: `experimental.agentUpgrade: false` + `agentRules: false` — чтобы Next не дописывал свои блоки
   в этот `AGENTS.md`. Строка `⨯ agentUpgrade` в логе `next dev` — листинг включённых экспериментов, не ошибка.
2. `src/generated/prisma` — генерируемый код (не править руками, `yarn db:generate`); применённые миграции
   не редактировать, изменения схемы — только новой миграцией (`yarn db:migrate`).
3. Новый мутирующий API-роут нужно добавить в список защищённых в `src/proxy.ts`, иначе он окажется открытым.
4. Rate limit входа (`shared/lib/rate-limit.ts`, in-memory, 10 попыток / 10 мин, ключ — IP из `x-forwarded-for`):
   в скриптах логиниться один раз или менять IP, иначе 429.
5. В production (`yarn start`) cookie сессии получает `Secure` → вход по http через curl не «прилипает»;
   для отладки входа используйте `yarn dev`.
6. Не оставлять в публичных страницах лишние клиентские импорты: бандл лендинга ~590 KB, появление чанка
   с `ZodError` в HTML главной = регрессия (zod уехал в клиент).

## Чек-лист перед завершением задачи

```bash
yarn typecheck                 # tsc --noEmit, должно быть чисто
yarn build                     # EXIT 0, маршруты на месте
```

Ручной смоук (`yarn dev`, порт 3000):

```bash
curl -sI localhost:3000/                     # 307 → /ru (или /en по Accept-Language)
curl -sI localhost:3000/en                   # 200
curl -s -o /dev/null -w '%{http_code}\n' localhost:3000/fr   # 404 (неизвестный/неактивный язык)
curl -s localhost:3000/api/languages         # {"defaultLocale":"ru","data":[...]}
curl -sI localhost:3000/admin                # 307 → /login без cookie
```

Автотестов в репозитории нет: e2e-проверки выполнялись внешними скриптами (curl + no-JS submit Server Actions).
Если добавляете тесты — кладите в `scripts/` и описывайте шаги там же.

## Чего не делать

- не хардкодить текст в публичном UI и не переводить админку на другие языки;
- не нарушать направление импортов FSD и не тянуть серверный код в клиентские компоненты;
- не удалять `agentRules` / `agentUpgrade` из `next.config.ts`;
- не коммитить `.env`, `.next`, `src/generated`, `tsconfig.tsbuildinfo`.

## Куда смотреть дальше (`README.md`)

«Мультиязычность (i18n)» · «Структура проекта» · «REST API» (payload с переводами) · «Кастомизация» ·
«Рендеринг и кэш» · «Деплой».
