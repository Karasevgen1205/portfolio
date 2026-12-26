import type { z } from 'zod'

/**
 * Превращает ошибку zod в плоский список ошибок по полям (формат для форм и API).
 * Вложенные пути склеиваются точкой: translations.ru.title.
 * Ошибки уровня объекта целиком попадают в ключ `_form`.
 */
export function toFieldErrors(error: z.ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {}

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join('.') : '_form'
    const messages = result[key]

    if (messages) {
      messages.push(issue.message)
    } else {
      result[key] = [issue.message]
    }
  }

  return result
}
