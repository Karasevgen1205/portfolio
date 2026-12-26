/**
 * Публичный API сущности «перевод» (клиент-безопасная часть): только типы.
 * Загрузка словаря и CRUD ключей — в серверной точке входа `@/entities/translation/api`,
 * zod-схемы — в `@/entities/translation/model/schema`.
 */
export type { TranslationKeyRow, TranslationValues } from './model/types'
