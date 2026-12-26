import { NextResponse, type NextRequest } from 'next/server'
import { loginSchema } from '@/entities/session'
import { authenticate, createSession } from '@/entities/session/api'
import { checkRateLimit, resetRateLimit } from '@/shared/lib/rate-limit'
import { toFieldErrors } from '@/shared/lib/zod'

/** POST /api/auth/login — проверка email/пароля и выдача httpOnly-cookie с JWT. */
export async function POST(request: NextRequest) {
  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON-тело запроса' }, { status: 400 })
  }

  const parsed = loginSchema.safeParse(payload)

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Проверьте email и пароль', fieldErrors: toFieldErrors(parsed.error) },
      { status: 422 },
    )
  }

  const forwardedFor = request.headers.get('x-forwarded-for')
  const ip = forwardedFor?.split(',')[0]?.trim() || 'unknown'
  const rateLimitKey = `login:${ip}:${parsed.data.email}`
  const limit = checkRateLimit(rateLimitKey)

  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Слишком много попыток входа. Попробуйте позже.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const session = await authenticate(parsed.data.email, parsed.data.password)

  if (!session) {
    return NextResponse.json({ error: 'Неверный email или пароль' }, { status: 401 })
  }

  resetRateLimit(rateLimitKey)
  await createSession(session)

  return NextResponse.json({ ok: true, user: { email: session.email } })
}
