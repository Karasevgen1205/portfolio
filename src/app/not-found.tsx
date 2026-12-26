import { headers } from 'next/headers'
import { NotFoundPage } from '@/_pages/not-found'
import { getLocaleConfig } from '@/entities/language/api'
import { getDictionary } from '@/entities/translation/api'
import { createTranslator } from '@/shared/i18n'
import { FALLBACK_LOCALE, LOCALE_HEADER_NAME } from '@/shared/lib/locale'

/**
 * Глобальная 404: сюда попадают неизвестные маршруты, удалённые проекты и
 * несуществующие/выключенные префиксы локалей (/fr/...).
 * Локаль берём из заголовка proxy.ts, чтобы текст 404 был на языке пользователя.
 */
export default async function NotFoundRoute() {
  const requestHeaders = await headers()
  const requested = requestHeaders.get(LOCALE_HEADER_NAME) ?? FALLBACK_LOCALE
  const [{ activeLocales }, dictionary] = await Promise.all([
    getLocaleConfig(),
    getDictionary(requested),
  ])
  const locale = activeLocales.includes(requested) ? requested : FALLBACK_LOCALE

  return <NotFoundPage t={createTranslator(dictionary)} locale={locale} />
}

