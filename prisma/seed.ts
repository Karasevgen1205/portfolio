/**
 * Seed-скрипт: создаёт администратора (из .env), базовые языки и словарь (i18n)
 * и демонстрационные проекты, покрывающие все направления (FULLSTACK / AI / BACKEND / FRONTEND).
 *
 * Переводимые тексты проектов лежат в project_translations: `title`/`summary`/`architectureDetails`
 * на верхнем уровне — русская версия, блок `en` — английская.
 *
 * Запуск: yarn db:seed
 */
import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, ProjectCategory } from '../src/generated/prisma/client'
import { seedI18n } from './seed-translations'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

type SeedTranslation = {
  title: string
  summary: string
  architectureDetails: string
}

type SeedProject = SeedTranslation & {
  slug: string
  category: ProjectCategory
  techStack: string[]
  imageUrl: string | null
  demoUrl: string | null
  repoUrl: string | null
  featured: boolean
  order: number
  /** Английская версия переводимых полей. */
  en: SeedTranslation
}

const projects: SeedProject[] = [
  {
    title: 'TaskFlow — SaaS-платформа управления заявками',
    slug: 'taskflow-saas',
    category: ProjectCategory.FULLSTACK,
    summary:
      'Мультитенантный SaaS для среднего бизнеса: заявки, SLA, роли, биллинг по подписке. Полный цикл — от проектирования БД до CI/CD.',
    architectureDetails: `Архитектура: монорепозиторий (Next.js App Router + отдельный воркер уведомлений).

Данные:
• PostgreSQL с партиционированием таблицы событий по месяцам, изоляция арендаторов через составные индексы (tenant_id, …).
• Prisma ORM: миграции в CI, отдельный read-replica для отчётности.
• Redis: кэш прав доступа, rate limiting, очередь напоминаний по SLA.

API:
• REST на Route Handlers + типизированный клиент, zod-валидация на границе и повторно в сервисном слое.
• Idempotency-Key для платёжных и «небезопасных» повторов, вебхуки с HMAC-подписью.

Фронтенд:
• Server Components для списков, клиентские острова для drag&drop канбана, оптимистичные обновления через Server Actions.
• Кэш: revalidatePath + тегированные revalidateTag-инвалидации на уровне арендатора.

Инфраструктура:
• Docker Compose для локальной разработки, GitHub Actions: lint → typecheck → миграции → e2e (Playwright) → деплой rolling-релизом.

Результат: p95 отклика ключевых экранов — 180 мс, онбординг нового арендатора — меньше минуты.`,
    en: {
      title: 'TaskFlow — SaaS platform for request management',
      summary:
        'Multi-tenant SaaS for mid-size businesses: requests, SLAs, roles and subscription billing. Full cycle — from database design to CI/CD.',
      architectureDetails: `Architecture: monorepo (Next.js App Router + a dedicated notification worker).

Data:
• PostgreSQL with a monthly-partitioned events table, tenant isolation through composite indexes (tenant_id, …).
• Prisma ORM: migrations in CI, a separate read replica for reporting.
• Redis: permission cache, rate limiting, SLA reminder queue.

API:
• REST on Route Handlers + a typed client, zod validation at the boundary and again in the service layer.
• Idempotency-Key for payment and "unsafe" retries, HMAC-signed webhooks.

Frontend:
• Server Components for lists, client islands for the drag & drop kanban, optimistic updates via Server Actions.
• Caching: revalidatePath + tagged revalidateTag invalidations at tenant level.

Infrastructure:
• Docker Compose for local development, GitHub Actions: lint → typecheck → migrations → e2e (Playwright) → rolling release deploy.

Result: p95 response on key screens — 180 ms, onboarding a new tenant — under a minute.`,
    },
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Redis', 'Docker', 'GitHub Actions'],
    imageUrl: null,
    demoUrl: 'https://taskflow.example.com',
    repoUrl: 'https://github.com/example/taskflow',
    featured: true,
    order: 1,
  },
  {
    title: 'AI-ассистент поддержки с RAG по базе знаний',
    slug: 'ai-support-assistant-rag',
    category: ProjectCategory.AI,
    summary:
      'LLM-ассистент, отвечающий на вопросы клиентов по внутренней базе знаний: гибридный поиск, цитаты, стриминг ответа и контроль галлюцинаций.',
    architectureDetails: `Пайплайн:
• Ингест: PDF/DOCX/Confluence → нормализация → чанкинг (semantic + overlap) → эмбеддинги (text-embedding-3-large) → pgvector.
• Гибридный retrieval: BM25 (Postgres FTS) + вектор (pgvector, HNSW), объединение через Reciprocal Rank Fusion, реранк top-20 → top-5.
• Генерация: Claude/OpenAI через Vercel AI SDK, стриминг ответа в UI, обязательные цитаты [doc_id], отказ отвечать при низком пороге скора.

Контроль качества:
• Eval-набор из 120 вопросов, метрики faithfulness/answer-relevance, регрессия в CI на каждый релиз промпта.
• Prompt caching для системного промпта и переиспользуемых фрагментов базы знаний — минус ~40% к стоимости токенов.

Наблюдаемость:
• OpenTelemetry-трейсы (retrieval → rerank → generation), логирование токенов и стоимости на запрос, обратная связь по ответам как сигнал для дообучения реранкера.`,
    en: {
      title: 'AI support assistant with RAG over the knowledge base',
      summary:
        'LLM assistant answering customer questions from the internal knowledge base: hybrid search, citations, streamed answers and hallucination control.',
      architectureDetails: `Pipeline:
• Ingestion: PDF/DOCX/Confluence → normalization → chunking (semantic + overlap) → embeddings (text-embedding-3-large) → pgvector.
• Hybrid retrieval: BM25 (Postgres FTS) + vector search (pgvector, HNSW), merged with Reciprocal Rank Fusion, rerank top-20 → top-5.
• Generation: Claude/OpenAI via the Vercel AI SDK, streamed answers in the UI, mandatory citations [doc_id], refusal to answer below the score threshold.

Quality control:
• Eval set of 120 questions, faithfulness/answer-relevance metrics, CI regression on every prompt release.
• Prompt caching for the system prompt and reused knowledge chunks — ~40% lower token cost.

Observability:
• OpenTelemetry traces (retrieval → rerank → generation), per-request token and cost logging, answer feedback as a signal for reranker fine-tuning.`,
    },
    techStack: ['OpenAI API', 'Anthropic', 'RAG', 'pgvector', 'LangChain', 'Next.js', 'TypeScript'],
    imageUrl: null,
    demoUrl: 'https://ai-support.example.com',
    repoUrl: 'https://github.com/example/ai-support-assistant',
    featured: true,
    order: 2,
  },
  {
    title: 'Payments Core — высоконагруженный API платёжного шлюза',
    slug: 'payments-core-api',
    category: ProjectCategory.BACKEND,
    summary:
      'Ядро приёма платежей: идемпотентные транзакции, реконсиляция, exactly-once обработка событий и пики 3k RPS.',
    architectureDetails: `Архитектура: сервисы на Node.js (Fastify) за API-шлюзом, взаимодействие через очередь.

Надёжность:
• Idempotency-Key на каждый платёжный вызов, состояние платежа — конечный автомат в PostgreSQL с оптимистическими блокировками.
• Transactional Outbox → брокер (Kafka): гарантия доставки событий «ровно один раз» (идемпотентные консьюмеры + дедупликация по ключу).
• Реконсиляция: ночной сверочный джоб, автоматические кейсы расхождений и ручной разбор в админке.

Производительность:
• p95 < 90 мс на авторизации платежа при 3 000 RPS: пул соединений (pgBouncer), подготовленные запросы, кэш справочников в Redis.
• Нагрузочное тестирование k6 в CI, деградация по приоритетам трафика (circuit breaker, bulkhead).

Безопасность:
• PCI DSS-совместимый контур: токенизация карт, шифрование PII (KMS), аудит-лог всех операций с деньгами.`,
    en: {
      title: 'Payments Core — high-load payment gateway API',
      summary:
        'Payment acceptance core: idempotent transactions, reconciliation, exactly-once event processing and 3k RPS peaks.',
      architectureDetails: `Architecture: Node.js (Fastify) services behind an API gateway, talking to each other through a queue.

Reliability:
• Idempotency-Key on every payment call, payment state as a finite state machine in PostgreSQL with optimistic locking.
• Transactional Outbox → broker (Kafka): exactly-once event delivery (idempotent consumers + dedupe by key).
• Reconciliation: nightly matching job, automated discrepancy cases and manual review in the admin panel.

Performance:
• p95 < 90 ms for payment authorization at 3,000 RPS: connection pooling (pgBouncer), prepared statements, reference data cached in Redis.
• k6 load testing in CI, priority-based traffic degradation (circuit breaker, bulkhead).

Security:
• PCI DSS-ready perimeter: card tokenization, PII encryption (KMS), audit log for every money operation.`,
    },
    techStack: ['Node.js', 'Fastify', 'PostgreSQL', 'Redis', 'Kafka', 'Docker', 'k6'],
    imageUrl: null,
    demoUrl: null,
    repoUrl: 'https://github.com/example/payments-core',
    featured: true,
    order: 3,
  },
  {
    title: 'Realtime Analytics Dashboard',
    slug: 'realtime-analytics-dashboard',
    category: ProjectCategory.FRONTEND,
    summary:
      'Тяжёлый аналитический интерфейс: 60+ виджетов, live-обновления по WebSocket, виртуализация таблиц и полная клавиатурная доступность.',
    architectureDetails: `Производительность:
• Виртуализация таблиц и графиков (TanStack Virtual), инкрементальная загрузка данных, Web Workers для агрегаций на клиенте.
• Код-сплиттинг по маршрутам и виджетам, бюджет бандла — 170 KB gzip на первый экран, контроль в CI через size-limit.
• Стриминг частых обновлений: буферизация WebSocket-событий и батчинг рендера (requestAnimationFrame + startTransition).

UX и доступность:
• Дизайн-система на Tailwind CSS с токенами темы, тёмная/светлая тема без «мигания» (SSR-скрипт инициализации).
• Полная навигация с клавиатуры, фокус-ловушки в модалках, ARIA-аннотации для графиков, контраст WCAG AA.

Состояние:
• Zustand для UI-состояния + URL как источник истины для фильтров и разрезов (deep-link на любой дашборд).
• Оптимистичная загрузка, skeleton-состояния, обработка оффлайна и повторных подключений.`,
    en: {
      title: 'Realtime Analytics Dashboard',
      summary:
        'Heavy analytics interface: 60+ widgets, live WebSocket updates, virtualized tables and full keyboard accessibility.',
      architectureDetails: `Performance:
• Virtualized tables and charts (TanStack Virtual), incremental data loading, Web Workers for client-side aggregation.
• Route- and widget-level code splitting, 170 KB gzip budget for the first screen, enforced in CI via size-limit.
• Streaming frequent updates: buffered WebSocket events and batched rendering (requestAnimationFrame + startTransition).

UX and accessibility:
• Tailwind CSS design system with theme tokens, dark/light theme without flashing (SSR init script).
• Full keyboard navigation, focus traps in modals, ARIA annotations for charts, WCAG AA contrast.

State:
• Zustand for UI state + URL as the source of truth for filters and slices (deep link to any dashboard).
• Optimistic loading, skeleton states, offline and reconnect handling.`,
    },
    techStack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Zustand', 'WebSocket', 'Playwright'],
    imageUrl: null,
    demoUrl: 'https://dashboard.example.com',
    repoUrl: 'https://github.com/example/realtime-dashboard',
    featured: false,
    order: 4,
  },
  {
    title: 'OpsPilot — AI-агент первой линии поддержки',
    slug: 'opspilot-ai-agent',
    category: ProjectCategory.AI,
    summary:
      'Агент, который сам разбирает обращения: классифицирует, уточняет детали, заводит тикеты и эскалирует сложные случаи с готовым саммари.',
    architectureDetails: `Агентный контур:
• Планировщик на LangGraph: состояния classify → clarify → act → escalate, детерминированные переходы и лимиты шагов.
• Инструменты (tool calling): поиск в базе знаний, создание и обновление тикетов, проверка статуса заказа в API.
• Human-in-the-loop: необратимые действия требуют подтверждения оператора; всё логируется для аудита.

Инженерия промптов и надёжность:
• Структурированный вывод через zod-схемы, ретраи с понижением температуры, деградация на «эскалацию» при неуверенности.
• Стоимость и латентность: маршрутизация «дешёвая модель для классификации → сильная для сложных кейсов», стриминг прогресса в чат.
• Мультиканальность: единый адаптер к веб-чату, Telegram и почте, идемпотентность по message_id.

Результат: 62% обращений закрываются без человека, среднее время первого ответа — 9 секунд.`,
    en: {
      title: 'OpsPilot — first-line AI support agent',
      summary:
        'An agent that triages requests on its own: classifies them, clarifies details, files tickets and escalates complex cases with a ready summary.',
      architectureDetails: `Agent loop:
• LangGraph planner: classify → clarify → act → escalate states, deterministic transitions and step limits.
• Tools (tool calling): knowledge base search, ticket creation and updates, order status checks via API.
• Human-in-the-loop: irreversible actions require operator approval; everything is logged for audit.

Prompt engineering and reliability:
• Structured output via zod schemas, retries with lower temperature, fallback to escalation when uncertain.
• Cost and latency: routing "cheap model for classification → strong model for complex cases", progress streaming into the chat.
• Multi-channel: a single adapter for web chat, Telegram and email, idempotency by message_id.

Result: 62% of requests resolved without a human, average first response time — 9 seconds.`,
    },
    techStack: ['LangGraph', 'Vercel AI SDK', 'OpenAI API', 'Anthropic', 'TypeScript', 'PostgreSQL', 'Redis'],
    imageUrl: null,
    demoUrl: null,
    repoUrl: 'https://github.com/example/opspilot',
    featured: false,
    order: 5,
  },
]

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env before seeding')
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long')
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const admin = await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash },
    create: { email: email.toLowerCase(), passwordHash },
  })

  console.log(`✓ Администратор готов: ${admin.email}`)
}

async function seedProjects() {
  for (const project of projects) {
    const fields = {
      slug: project.slug,
      category: project.category,
      techStack: project.techStack,
      imageUrl: project.imageUrl,
      demoUrl: project.demoUrl,
      repoUrl: project.repoUrl,
      featured: project.featured,
      order: project.order,
    }

    const saved = await prisma.project.upsert({
      where: { slug: project.slug },
      update: fields,
      create: fields,
    })

    const translations = [
      {
        locale: 'ru',
        title: project.title,
        summary: project.summary,
        architectureDetails: project.architectureDetails,
      },
      {
        locale: 'en',
        title: project.en.title,
        summary: project.en.summary,
        architectureDetails: project.en.architectureDetails,
      },
    ]

    for (const translation of translations) {
      await prisma.projectTranslation.upsert({
        where: { projectId_locale: { projectId: saved.id, locale: translation.locale } },
        update: translation,
        create: { projectId: saved.id, ...translation },
      })
    }

    console.log(`✓ Проект: ${project.title} [${project.category}] — ru, en`)
  }
}

async function main() {
  // Языки и словарь интерфейса должны существовать до проектов: на них ссылаются переводы.
  await seedI18n()
  await seedAdmin()
  await seedProjects()
  console.log(`\nГотово: ${projects.length} проектов в базе (ru + en).`)
}

main()
  .catch((error) => {
    console.error('Ошибка seed-скрипта:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })


