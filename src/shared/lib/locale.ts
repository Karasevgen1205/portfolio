/**
 * Утилиты локали (без внешних зависимостей — безопасно импортировать из proxy,
 * серверных и клиентских компонентов).
 *
 * Список доступных языков живёт в БД (таблица languages), поэтому здесь только
 * кодонезависимые помощники: работа с cookie, Accept-Language и префиксом пути.
 */

/** Cookie с выбранным пользователем языком. */
export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE'

/** Заголовок запроса, через который proxy передаёт активную локаль в root layout. */
export const LOCALE_HEADER_NAME = 'x-locale'

/** Язык-заглушка: используется, если БД недоступна (админка и служебные страницы). */
export const FALLBACK_LOCALE = 'ru'

/** ISO-подобный код языка: ru, en, de, pt-BR, zh-Hans. */
const LOCALE_CODE_PATTERN = /^[a-z]{2,3}(?:-[a-z]{2,4})?$/i

/** Срок жизни cookie выбранного языка — год. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** Похожа ли строка на код языка (нужно, чтобы отличить /fr/... от обычного пути). */
export function isLocaleCode(value: string): boolean {
  return LOCALE_CODE_PATTERN.test(value)
}

/** Приводит код языка к каноническому виду: ru, pt-br → pt-BR. */
export function normalizeLocaleCode(value: string): string {
  const [language, region] = value.trim().split('-')

  if (!language) {
    return ''
  }

  return region ? `${language.toLowerCase()}-${region.toUpperCase()}` : language.toLowerCase()
}

/**
 * Меняет префикс локали в пути: /ru/projects/x + en → /en/projects/x.
 * Если известной локали в пути нет — просто добавляет префикс.
 */
export function swapLocaleInPath(pathname: string, locale: string, knownLocales: readonly string[]): string {
  const segments = pathname.split('/').filter(Boolean)
  const first = segments[0]
  const hasLocalePrefix = Boolean(first) && (knownLocales.includes(first!) || isLocaleCode(first!))
  const rest = hasLocalePrefix ? segments.slice(1) : segments

  return `/${[locale, ...rest].join('/')}`
}

/**
 * Определяет язык для редиректа: cookie NEXT_LOCALE → Accept-Language → язык по умолчанию.
 * Учитываются только активные языки из БД.
 */
export function detectLocale(input: {
  cookie?: string | undefined
  acceptLanguage?: string | null
  activeLocales: readonly string[]
  defaultLocale: string
}): string {
  const { cookie, acceptLanguage, activeLocales, defaultLocale } = input

  if (cookie) {
    const fromCookie = normalizeLocaleCode(cookie)
    const match = activeLocales.find((locale) => normalizeLocaleCode(locale) === fromCookie)

    if (match) {
      return match
    }
  }

  for (const candidate of parseAcceptLanguage(acceptLanguage)) {
    const match = activeLocales.find((locale) => normalizeLocaleCode(locale) === candidate)

    if (match) {
      return match
    }
  }

  return defaultLocale
}

/** Разбирает Accept-Language в список кодов по убыванию веса (en-US → en). */
export function parseAcceptLanguage(header: string | null | undefined): string[] {
  if (!header) {
    return []
  }

  return header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';')
      const quality = params
        .map((param) => param.trim())
        .find((param) => param.startsWith('q='))
      const weight = quality ? Number.parseFloat(quality.slice(2)) : 1

      return {
        code: normalizeLocaleCode(tag ?? ''),
        base: normalizeLocaleCode(tag?.split('-')[0] ?? ''),
        weight: Number.isFinite(weight) ? weight : 0,
      }
    })
    .filter((entry) => entry.code.length > 0 && entry.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .flatMap((entry) => (entry.base !== entry.code ? [entry.code, entry.base] : [entry.code]))
}
