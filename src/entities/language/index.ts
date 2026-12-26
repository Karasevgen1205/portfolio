/**
 * Публичный API сущности «язык» (клиент-безопасная часть): типы и чистые помощники.
 * Без Prisma и next/cache — безопасно импортировать из клиентских компонентов.
 *
 * Серверные операции (CRUD языков, конфигурация локалей для proxy):
 *  - `@/entities/language/api`;
 *  - zod-схемы форм: `@/entities/language/model/schema`.
 */
export { resolveResumeUrl } from './model/resolve-resume-url'
export type { LanguageItem, LocaleConfig } from './model/types'
