/**
 * Серверная публичная точка входа сущности «сессия»: проверка учётных данных
 * и работа с httpOnly-cookie (Prisma + next/headers + bcrypt).
 */
export {
  authenticate,
  createSession,
  destroySession,
  getSession,
  requireSession,
  sessionCookieOptions,
} from './auth'
