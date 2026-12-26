import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/shared/lib/prisma'
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from '@/shared/lib/session-token'

/**
 * bcrypt-хеш случайной строки: сравниваем с ним, когда пользователь не найден,
 * чтобы время ответа не зависело от существования email в базе.
 */
const DUMMY_PASSWORD_HASH = '$2b$12$Dt44I4jR0NEmY6y9g8VLk.YACBtZFKSGXy3AsvKcYxA78JvOaEcnK'

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge: SESSION_MAX_AGE,
} as const

/**
 * Проверяет пару email/password по таблице users.
 * Возвращает payload сессии или null (без раскрытия причины отказа).
 */
export async function authenticate(email: string, password: string): Promise<SessionPayload | null> {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } })

  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH)

  if (!user || !passwordMatches) {
    return null
  }

  return { sub: user.id, email: user.email }
}

/** Подписывает JWT и кладёт его в httpOnly-куку. */
export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload)
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, sessionCookieOptions)
}

/** Удаляет сессионную куку. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, '', { ...sessionCookieOptions, maxAge: 0 })
}

/** Читает и валидирует сессию из куки (для Server Components / Actions / Route Handlers). */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!token) {
    return null
  }

  return verifySessionToken(token)
}

/** Гарантирует наличие сессии; для страниц — редирект на /login. */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  return session
}
