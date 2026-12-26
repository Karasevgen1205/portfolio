/**
 * Канонический словарь интерфейса публичной части портфолио.
 *
 * Это источник истины для сида: `prisma/seed-translations.ts` переносит записи в таблицы
 * languages / translations, после чего контент правится через админку (/admin/translations)
 * без изменения кода и редеплоя. Приложение в рантайме читает переводы только из БД.
 *
 * Правила:
 *  - ключ — в формате namespace.element (hero.title, nav.projects, skills.ai.rag.note);
 *  - в тексте допустимы плейсхолдеры вида {name} — их подставляет translate();
 *  - названия технологий, библиотек и брендов (React, Next.js, PostgreSQL, GitHub, …)
 *    не переводятся и остаются одинаковыми во всех языках.
 */
export type DictionaryEntry = {
  key: string
  /** Подсказка администратору, где используется ключ. */
  description: string
  ru: string
  en: string
}

export const DICTIONARY: DictionaryEntry[] = [
  // --- meta / навигация / тема / переключатель языка ---
  {
    key: 'meta.title',
    description: 'Заголовок сайта: <title> и Open Graph',
    ru: 'Евгений Карась — Fullstack & AI Developer',
    en: 'Evgen Karas — Fullstack & AI Developer',
  },
  {
    key: 'meta.description',
    description: 'Описание сайта: <meta description>, Open Graph, Twitter',
    ru: 'Создаю веб-приложения полного цикла и встраиваю LLM/AI-решения в бизнес-процессы: от проектирования БД и API до RAG-пайплайнов и продакшена под нагрузкой.',
    en: 'I build full-cycle web applications and embed LLM/AI solutions into business processes — from database and API design to RAG pipelines and production under load.',
  },
  {
    key: 'nav.aria',
    description: 'aria-label главного меню в шапке',
    ru: 'Основная навигация',
    en: 'Main navigation',
  },
  {
    key: 'nav.skills',
    description: 'Пункт меню «Компетенции»',
    ru: 'Компетенции',
    en: 'Skills',
  },
  {
    key: 'nav.projects',
    description: 'Пункт меню «Проекты»',
    ru: 'Проекты',
    en: 'Projects',
  },
  {
    key: 'nav.contact',
    description: 'Пункт меню «Контакты»',
    ru: 'Контакты',
    en: 'Contact',
  },
  {
    key: 'theme.toLight',
    description: 'aria-label кнопки темы, когда включена тёмная тема',
    ru: 'Включить светлую тему',
    en: 'Switch to light theme',
  },
  {
    key: 'theme.toDark',
    description: 'aria-label кнопки темы, когда включена светлая тема',
    ru: 'Включить тёмную тему',
    en: 'Switch to dark theme',
  },
  {
    key: 'theme.lightTitle',
    description: 'title кнопки темы: подсказка «Светлая тема»',
    ru: 'Светлая тема',
    en: 'Light theme',
  },
  {
    key: 'theme.darkTitle',
    description: 'title кнопки темы: подсказка «Тёмная тема»',
    ru: 'Тёмная тема',
    en: 'Dark theme',
  },
  {
    key: 'locale.switcher.label',
    description: 'aria-label переключателя языков в шапке',
    ru: 'Язык сайта',
    en: 'Site language',
  },

  // --- hero ---
  {
    key: 'hero.eyebrow',
    description: 'Надзаголовок hero-блока',
    ru: 'Fullstack · AI · LLM Engineering',
    en: 'Fullstack · AI · LLM Engineering',
  },
  {
    key: 'hero.role',
    description: 'Роль/должность под именем в hero и в подвале сайта',
    ru: 'Fullstack & AI Developer',
    en: 'Fullstack & AI Developer',
  },
  {
    key: 'hero.tagline',
    description: 'Короткое УТП в hero-блоке',
    ru: 'Создаю веб-приложения полного цикла и встраиваю LLM/AI-решения в бизнес-процессы: от проектирования БД и API до RAG-пайплайнов и продакшена под нагрузкой.',
    en: 'I build full-cycle web applications and embed LLM/AI solutions into business processes — from database and API design to RAG pipelines and production under load.',
  },
  {
    key: 'hero.cta.projects',
    description: 'Кнопка «Смотреть проекты» в hero',
    ru: 'Смотреть проекты',
    en: 'View projects',
  },
  {
    key: 'hero.cta.resume',
    description: 'Кнопка скачивания резюме (hero и блок контактов)',
    ru: 'Скачать резюме (PDF)',
    en: 'Download resume (PDF)',
  },
  {
    key: 'hero.cta.email',
    description: 'Кнопка «Написать» в hero',
    ru: 'Написать',
    en: 'Get in touch',
  },
  {
    key: 'hero.metrics.years.value',
    description: 'Число метрики «лет в разработке»',
    ru: '6+',
    en: '6+',
  },
  {
    key: 'hero.metrics.years.label',
    description: 'Подпись метрики «лет в разработке»',
    ru: 'лет в коммерческой разработке',
    en: 'years in commercial development',
  },
  {
    key: 'hero.metrics.projects.value',
    description: 'Число метрики «проектов в продакшене»',
    ru: '30+',
    en: '30+',
  },
  {
    key: 'hero.metrics.projects.label',
    description: 'Подпись метрики «проектов в продакшене»',
    ru: 'проектов доведено до продакшена',
    en: 'projects shipped to production',
  },
  {
    key: 'hero.metrics.load.value',
    description: 'Число метрики «пиковая нагрузка»',
    ru: '3k RPS',
    en: '3k RPS',
  },
  {
    key: 'hero.metrics.load.label',
    description: 'Подпись метрики «пиковая нагрузка»',
    ru: 'пиковая нагрузка на проектах',
    en: 'peak traffic on production projects',
  },
  // --- блок «Компетенции и стек»: колонки и пары «название / описание» ---
  {
    key: 'skills.title',
    description: 'Заголовок секции компетенций',
    ru: 'Компетенции и стек',
    en: 'Skills & stack',
  },
  {
    key: 'skills.description',
    description: 'Описание секции компетенций',
    ru: 'Полный цикл разработки: от проектирования базы данных и API до интерфейсов и LLM-пайплайнов. Ниже — то, с чем работаю ежедневно.',
    en: 'Full-cycle development: from database and API design to interfaces and LLM pipelines. Below is what I work with every day.',
  },
  { key: 'skills.frontend.title', description: 'Колонка Frontend: заголовок', ru: 'Frontend', en: 'Frontend' },
  {
    key: 'skills.frontend.subtitle',
    description: 'Колонка Frontend: подзаголовок',
    ru: 'Интерфейсы, которые быстро работают и не ломают UX',
    en: 'Interfaces that stay fast and never break the UX',
  },
  {
    key: 'skills.frontend.react.title',
    description: 'Frontend: навык React/Next.js — название',
    ru: 'React 19 / Next.js App Router',
    en: 'React 19 / Next.js App Router',
  },
  {
    key: 'skills.frontend.react.note',
    description: 'Frontend: навык React/Next.js — описание',
    ru: 'Server Components, Server Actions, стриминг и Suspense-границы',
    en: 'Server Components, Server Actions, streaming and Suspense boundaries',
  },
  {
    key: 'skills.frontend.typescript.title',
    description: 'Frontend: навык TypeScript — название',
    ru: 'TypeScript (strict)',
    en: 'TypeScript (strict)',
  },
  {
    key: 'skills.frontend.typescript.note',
    description: 'Frontend: навык TypeScript — описание',
    ru: 'Типы как контракт между слоями, без any и «магии»',
    en: 'Types as a contract between layers — no any, no magic',
  },
  {
    key: 'skills.frontend.state.title',
    description: 'Frontend: навык State Management — название',
    ru: 'State Management',
    en: 'State Management',
  },
  {
    key: 'skills.frontend.state.note',
    description: 'Frontend: навык State Management — описание',
    ru: 'URL как источник истины, Zustand, оптимистичные обновления',
    en: 'URL as the source of truth, Zustand, optimistic updates',
  },
  {
    key: 'skills.frontend.tailwind.title',
    description: 'Frontend: навык Tailwind CSS — название',
    ru: 'Tailwind CSS',
    en: 'Tailwind CSS',
  },
  {
    key: 'skills.frontend.tailwind.note',
    description: 'Frontend: навык Tailwind CSS — описание',
    ru: 'Дизайн-система на токенах, адаптивность, тёмная/светлая тема',
    en: 'Token-based design system, responsiveness, dark/light theme',
  },
  {
    key: 'skills.frontend.performance.title',
    description: 'Frontend: навык «Оптимизация производительности» — название',
    ru: 'Оптимизация производительности',
    en: 'Performance optimization',
  },
  {
    key: 'skills.frontend.performance.note',
    description: 'Frontend: навык «Оптимизация производительности» — описание',
    ru: 'Core Web Vitals, бюджеты бандла, виртуализация, код-сплиттинг',
    en: 'Core Web Vitals, bundle budgets, virtualization, code splitting',
  },
  { key: 'skills.backend.title', description: 'Колонка Backend: заголовок', ru: 'Backend & DevOps', en: 'Backend & DevOps' },
  {
    key: 'skills.backend.subtitle',
    description: 'Колонка Backend: подзаголовок',
    ru: 'Данные, API и надёжная эксплуатация в продакшене',
    en: 'Data, APIs and reliable production operations',
  },
  {
    key: 'skills.backend.node.title',
    description: 'Backend: навык Node.js — название',
    ru: 'Node.js / TypeScript',
    en: 'Node.js / TypeScript',
  },
  {
    key: 'skills.backend.node.note',
    description: 'Backend: навык Node.js — описание',
    ru: 'REST и GraphQL API, фон-воркеры, очереди, идемпотентность',
    en: 'REST and GraphQL APIs, background workers, queues, idempotency',
  },
  {
    key: 'skills.backend.postgres.title',
    description: 'Backend: навык PostgreSQL — название',
    ru: 'PostgreSQL',
    en: 'PostgreSQL',
  },
  {
    key: 'skills.backend.postgres.note',
    description: 'Backend: навык PostgreSQL — описание',
    ru: 'Проектирование схем, индексы, транзакции, партиционирование',
    en: 'Schema design, indexes, transactions, partitioning',
  },
  {
    key: 'skills.backend.prisma.title',
    description: 'Backend: навык Prisma/SQL — название',
    ru: 'Prisma / SQL',
    en: 'Prisma / SQL',
  },
  {
    key: 'skills.backend.prisma.note',
    description: 'Backend: навык Prisma/SQL — описание',
    ru: 'Миграции в CI, осознанные запросы без N+1, read-replica для отчётов',
    en: 'CI migrations, deliberate queries without N+1, read replicas for reporting',
  },
  { key: 'skills.backend.redis.title', description: 'Backend: навык Redis — название', ru: 'Redis', en: 'Redis' },
  {
    key: 'skills.backend.redis.note',
    description: 'Backend: навык Redis — описание',
    ru: 'Кэш, rate limiting, распределённые блокировки, pub/sub',
    en: 'Caching, rate limiting, distributed locks, pub/sub',
  },
  {
    key: 'skills.backend.docker.title',
    description: 'Backend: навык Docker & CI/CD — название',
    ru: 'Docker & CI/CD',
    en: 'Docker & CI/CD',
  },
  {
    key: 'skills.backend.docker.note',
    description: 'Backend: навык Docker & CI/CD — описание',
    ru: 'Локальное окружение одной командой, GitHub Actions, rolling-релизы',
    en: 'One-command local environment, GitHub Actions, rolling releases',
  },
  { key: 'skills.ai.title', description: 'Колонка AI: заголовок', ru: 'AI & LLM Engineering', en: 'AI & LLM Engineering' },
  {
    key: 'skills.ai.subtitle',
    description: 'Колонка AI: подзаголовок',
    ru: 'LLM в бизнес-процессах: от RAG-пайплайна до агентов',
    en: 'LLMs in business processes: from RAG pipelines to agents',
  },
  {
    key: 'skills.ai.models.title',
    description: 'AI: навык «Выбор LLM» — название',
    ru: 'OpenAI / Anthropic / Local LLMs',
    en: 'OpenAI / Anthropic / Local LLMs',
  },
  {
    key: 'skills.ai.models.note',
    description: 'AI: навык «Выбор LLM» — описание',
    ru: 'Выбор модели под задачу, маршрутизация по стоимости и латентности',
    en: 'Model selection per task, routing by cost and latency',
  },
  {
    key: 'skills.ai.rag.title',
    description: 'AI: навык RAG — название',
    ru: 'RAG: векторные БД и эмбеддинги',
    en: 'RAG: vector databases and embeddings',
  },
  {
    key: 'skills.ai.rag.note',
    description: 'AI: навык RAG — описание',
    ru: 'pgvector, гибридный поиск (BM25 + вектор), реранк, цитаты',
    en: 'pgvector, hybrid search (BM25 + vector), reranking, citations',
  },
  { key: 'skills.ai.agents.title', description: 'AI: навык «AI-агенты» — название', ru: 'AI-агенты', en: 'AI agents' },
  {
    key: 'skills.ai.agents.note',
    description: 'AI: навык «AI-агенты» — описание',
    ru: 'Tool calling, планировщики (LangGraph), human-in-the-loop, лимиты шагов',
    en: 'Tool calling, planners (LangGraph), human-in-the-loop, step limits',
  },
  {
    key: 'skills.ai.sdk.title',
    description: 'AI: навык «LangChain / Vercel AI SDK» — название',
    ru: 'LangChain / Vercel AI SDK',
    en: 'LangChain / Vercel AI SDK',
  },
  {
    key: 'skills.ai.sdk.note',
    description: 'AI: навык «LangChain / Vercel AI SDK» — описание',
    ru: 'Стриминг ответов в UI, стрим-протоколы, observability',
    en: 'Streaming responses into the UI, stream protocols, observability',
  },
  {
    key: 'skills.ai.prompts.title',
    description: 'AI: навык Prompt Engineering — название',
    ru: 'Prompt Engineering',
    en: 'Prompt Engineering',
  },
  {
    key: 'skills.ai.prompts.note',
    description: 'AI: навык Prompt Engineering — описание',
    ru: 'Eval-наборы, метрики качества, версионирование промптов, кэширование',
    en: 'Eval sets, quality metrics, prompt versioning, caching',
  },
  // --- секция проектов, фильтры и модалка ---
  { key: 'projects.title', description: 'Заголовок секции проектов', ru: 'Проекты', en: 'Projects' },
  {
    key: 'projects.description',
    description: 'Описание секции проектов',
    ru: 'Кейсы, в которых я отвечал за архитектуру и реализацию: SaaS-платформы, AI-ассистенты с RAG, высоконагруженные API и сложные интерфейсы.',
    en: 'Case studies where I owned architecture and delivery: SaaS platforms, RAG-powered AI assistants, high-load APIs and complex interfaces.',
  },
  {
    key: 'projects.empty',
    description: 'Пустое состояние секции проектов (в базе нет проектов)',
    ru: 'Проекты ещё не добавлены. Загляните в админ-панель, чтобы опубликовать первый кейс.',
    en: 'No projects yet. Open the admin panel to publish the first case study.',
  },
  {
    key: 'projects.filters.categoriesLabel',
    description: 'aria-label табов фильтра по направлениям',
    ru: 'Фильтр по направлениям',
    en: 'Filter by category',
  },
  { key: 'projects.filters.techLabel', description: 'Подпись фильтра по стеку', ru: 'Стек:', en: 'Stack:' },
  { key: 'projects.filters.all', description: 'Таб «Все» в фильтре направлений', ru: 'Все', en: 'All' },
  {
    key: 'projects.filters.found',
    description: 'Счётчик найденных проектов; плейсхолдеры {visible} и {total}',
    ru: 'Найдено проектов: {visible} из {total}',
    en: 'Projects found: {visible} of {total}',
  },
  {
    key: 'projects.filters.reset',
    description: 'Кнопка сброса активных фильтров',
    ru: 'Сбросить фильтры',
    en: 'Reset filters',
  },
  {
    key: 'projects.filters.empty',
    description: 'Пустое состояние каталога при активных фильтрах',
    ru: 'По выбранным фильтрам проектов нет. Попробуйте сбросить часть условий.',
    en: 'No projects match the selected filters. Try resetting some of them.',
  },
  { key: 'projects.card.details', description: 'Кнопка «Подробнее» на карточке проекта', ru: 'Подробнее', en: 'Details' },
  { key: 'projects.card.demo', description: 'Кнопка «Демо» на карточке проекта', ru: 'Демо ↗', en: 'Demo ↗' },
  { key: 'projects.card.code', description: 'Кнопка «Код» на карточке проекта', ru: 'Код ↗', en: 'Code ↗' },
  { key: 'projects.card.featured', description: 'Отметка закреплённого проекта', ru: '★ featured', en: '★ featured' },
  {
    key: 'projects.category.FULLSTACK',
    description: 'Название направления FULLSTACK (бейдж и фильтр)',
    ru: 'Fullstack',
    en: 'Fullstack',
  },
  {
    key: 'projects.category.FRONTEND',
    description: 'Название направления FRONTEND (бейдж и фильтр)',
    ru: 'Frontend',
    en: 'Frontend',
  },
  {
    key: 'projects.category.BACKEND',
    description: 'Название направления BACKEND (бейдж и фильтр)',
    ru: 'Backend',
    en: 'Backend',
  },
  { key: 'projects.category.AI', description: 'Название направления AI (бейдж и фильтр)', ru: 'AI / LLM', en: 'AI / LLM' },
  { key: 'projects.modal.close', description: 'aria-label кнопки закрытия модалки проекта', ru: 'Закрыть', en: 'Close' },
  {
    key: 'projects.modal.architecture',
    description: 'Заголовок блока архитектуры в модалке проекта',
    ru: 'Архитектура и технические решения',
    en: 'Architecture and technical decisions',
  },
  {
    key: 'projects.modal.architectureEmpty',
    description: 'Заглушка, если описание архитектуры не заполнено (модалка)',
    ru: 'Описание архитектуры пока не заполнено.',
    en: 'The architecture description is not filled in yet.',
  },
  {
    key: 'projects.modal.openPage',
    description: 'Кнопка «Открыть страницу проекта» в модалке',
    ru: 'Открыть страницу проекта',
    en: 'Open the project page',
  },
  // --- страница отдельного проекта ---
  { key: 'project.back', description: 'Ссылка «← Все проекты» на странице проекта', ru: '← Все проекты', en: '← All projects' },
  { key: 'project.featured', description: 'Отметка закреплённого проекта на странице проекта', ru: '★ featured', en: '★ featured' },
  {
    key: 'project.updatedAt',
    description: 'Дата обновления проекта; плейсхолдер {date}',
    ru: 'обновлён {date}',
    en: 'updated {date}',
  },
  { key: 'project.demo', description: 'Кнопка «Открыть демо» на странице проекта', ru: 'Открыть демо ↗', en: 'Open demo ↗' },
  { key: 'project.repo', description: 'Кнопка «Исходный код» на странице проекта', ru: 'Исходный код ↗', en: 'Source code ↗' },
  {
    key: 'project.architecture',
    description: 'Заголовок блока архитектуры на странице проекта',
    ru: 'Архитектура и технические решения',
    en: 'Architecture and technical decisions',
  },
  {
    key: 'project.architectureEmpty',
    description: 'Заглушка, если описание архитектуры не заполнено (страница проекта)',
    ru: 'Описание архитектуры пока не заполнено.',
    en: 'The architecture description is not filled in yet.',
  },
  { key: 'project.stack', description: 'Заголовок блока «Стек» на странице проекта', ru: 'Стек', en: 'Stack' },
  {
    key: 'project.card.title',
    description: 'Заголовок служебной карточки проекта',
    ru: 'Карточка проекта',
    en: 'Project card',
  },
  { key: 'project.card.category', description: 'Строка «Направление» в карточке проекта', ru: 'Направление', en: 'Category' },
  { key: 'project.card.order', description: 'Строка «Порядок вывода» в карточке проекта', ru: 'Порядок вывода', en: 'Display order' },
  { key: 'project.card.created', description: 'Строка «Создан» в карточке проекта', ru: 'Создан', en: 'Created' },
  { key: 'project.card.updated', description: 'Строка «Обновлён» в карточке проекта', ru: 'Обновлён', en: 'Updated' },
  {
    key: 'project.notFound',
    description: 'Заголовок страницы, если проект не найден (title вкладки)',
    ru: 'Проект не найден',
    en: 'Project not found',
  },

  // --- контакты ---
  { key: 'contact.title', description: 'Заголовок секции контактов', ru: 'Контакты', en: 'Contact' },
  {
    key: 'contact.description',
    description: 'Описание секции контактов',
    ru: 'Открыт к проектам, где нужен полный цикл: от архитектуры и бэкенда до LLM-интеграций и интерфейсов.',
    en: 'Open to projects that need a full cycle: from architecture and backend to LLM integrations and interfaces.',
  },
  { key: 'contact.direct', description: 'Подпись «Написать напрямую» в блоке контактов', ru: 'Написать напрямую', en: 'Reach out directly' },
  { key: 'contact.location', description: 'Локация/формат работы в блоке контактов', ru: 'Remote · Worldwide', en: 'Remote · Worldwide' },

  // --- страница 404 ---
  { key: 'notFound.title', description: 'Заголовок страницы 404', ru: 'Страница не найдена', en: 'Page not found' },
  {
    key: 'notFound.description',
    description: 'Пояснение на странице 404',
    ru: 'Возможно, проект был удалён или ссылка устарела. Вернитесь на главную и посмотрите актуальные кейсы.',
    en: 'The project may have been removed or the link is outdated. Go back to the home page to see the current case studies.',
  },
  { key: 'notFound.cta', description: 'Кнопка возврата на главную со страницы 404', ru: 'На главную', en: 'Back to home' },
]
