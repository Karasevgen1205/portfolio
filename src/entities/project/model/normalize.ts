/**
 * Совместимость REST API с «плоским» форматом проекта (title/summary/architectureDetails
 * на верхнем уровне). После переезда текстов в project_translations такие поля
 * трактуются как перевод языка по умолчанию — старые клиенты и curl-примеры продолжают работать.
 */
export function withLegacyProjectPayload(payload: unknown, defaultLocale: string): unknown {
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return payload
  }

  const record = payload as Record<string, unknown>

  if ('translations' in record) {
    return record
  }

  const { title, summary, architectureDetails, ...rest } = record

  if (typeof title !== 'string' || typeof summary !== 'string') {
    return record
  }

  return {
    ...rest,
    translations: {
      [defaultLocale]: {
        title,
        summary,
        architectureDetails: typeof architectureDetails === 'string' ? architectureDetails : null,
      },
    },
  }
}
