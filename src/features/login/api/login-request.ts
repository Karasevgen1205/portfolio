import { loginSchema, type LoginInput } from '@/entities/session'
import { toFieldErrors } from '@/shared/lib/zod'

export type LoginRequestResult = {
  ok: boolean
  /** Общая ошибка (неверные данные, лимит попыток, сеть). */
  message?: string
  /** Ошибки по полям формы. */
  fieldErrors?: Record<string, string[]>
}

/**
 * Отправка формы входа: клиентская валидация той же схемой, что и на сервере,
 * затем POST /api/auth/login с нормализацией ответа/ошибок.
 */
export async function loginRequest(values: LoginInput): Promise<LoginRequestResult> {
  const parsed = loginSchema.safeParse(values)

  if (!parsed.success) {
    return { ok: false, fieldErrors: toFieldErrors(parsed.error) }
  }

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    })

    if (!response.ok) {
      const data: unknown = await response.json().catch(() => null)
      const payload = (data ?? {}) as { error?: string; fieldErrors?: Record<string, string[]> }

      return {
        ok: false,
        message: payload.error ?? 'Не удалось войти',
        fieldErrors: payload.fieldErrors,
      }
    }

    return { ok: true }
  } catch {
    return { ok: false, message: 'Сервер недоступен. Попробуйте ещё раз.' }
  }
}
