/**
 * Публичный API сущности «проект» (клиент-безопасная часть): типы, направления
 * и UI-примитивы. Без Prisma, zod и next/cache, поэтому безопасно импортировать
 * из клиентских компонентов — бандл лендинга не растёт.
 *
 * Другие точки входа сущности:
 *  - `@/entities/project/model` — zod-схемы валидации (только серверный код);
 *  - `@/entities/project/api`   — запросы в БД и инвалидация кэша (только серверный код).
 */
export { CATEGORY_LABELS, PROJECT_CATEGORIES, isProjectCategory } from './model/categories'
export type { ProjectCategoryValue } from './model/categories'
export type {
  ProjectCardData,
  ProjectRecord,
  ProjectTranslationContent,
  ProjectTranslationRecord,
} from './model/types'
export { CategoryBadge } from './ui/category-badge'
export { ProjectCard } from './ui/project-card'
