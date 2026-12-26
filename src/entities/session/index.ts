/**
 * Публичный API сущности «сессия» (клиент-безопасная часть): схема валидации
 * учётных данных и типы. Серверные операции — в `@/entities/session/api`.
 * Токен/ cookie-константы живут в `@/shared/lib/session-token` (нужны proxy.ts).
 */
export { loginSchema } from './model/credentials'
export type { LoginInput } from './model/credentials'
