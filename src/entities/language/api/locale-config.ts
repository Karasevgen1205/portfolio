import { FALLBACK_LOCALE } from '@/shared/lib/locale'
import { prisma } from '@/shared/lib/prisma'
import type { LocaleConfig } from '../model/types'

/**
 * Конфигурация локалей для роутинга (proxy.ts и root layout).
 *
 * Запрос выполняется на каждый публичный запрос, поэтому результат кэшируется
 * в памяти процесса на 30 секунд: список языков меняется только из админки,
 * а кэш сбрасывается явно через invalidateLocaleConfig().
 * Ключ кэша лежит на globalThis, чтобы переживать HMR в dev-режиме.
 */
const LOCALE_CONFIG_TTL_MS = 30_000

type LocaleConfigCacheEntry = LocaleConfig & { expiresAt: number }

const globalForLocaleConfig = globalThis as unknown as { localeConfigCache?: LocaleConfigCacheEntry }

/** Сбрасывает TTL-кэш конфигурации локалей (после любых изменений таблицы languages). */
export function invalidateLocaleConfig(): void {
  globalForLocaleConfig.localeConfigCache = undefined
}

/**
 * Активные коды языков и язык по умолчанию.
 * При недоступности БД возвращает безопасный фоллбэк (ru), чтобы не уйти в цикл редиректов.
 */
export async function getLocaleConfig(): Promise<LocaleConfig> {
  const cached = globalForLocaleConfig.localeConfigCache

  if (cached && cached.expiresAt > Date.now()) {
    return { activeLocales: cached.activeLocales, defaultLocale: cached.defaultLocale }
  }

  try {
    const languages = await prisma.language.findMany({
      select: { code: true, isActive: true, isDefault: true },
      orderBy: { createdAt: 'asc' },
    })

    const activeLocales = languages.filter((language) => language.isActive).map((language) => language.code)
    const defaultCandidate = languages.find((language) => language.isDefault && language.isActive)?.code
    const defaultLocale = defaultCandidate ?? activeLocales[0] ?? FALLBACK_LOCALE
    const activeLocalesWithDefault = activeLocales.includes(defaultLocale)
      ? activeLocales
      : [defaultLocale, ...activeLocales]

    globalForLocaleConfig.localeConfigCache = {
      activeLocales: activeLocalesWithDefault,
      defaultLocale,
      expiresAt: Date.now() + LOCALE_CONFIG_TTL_MS,
    }

    return { activeLocales: activeLocalesWithDefault, defaultLocale }
  } catch (error) {
    console.error('[getLocaleConfig] не удалось прочитать языки из БД, использую фоллбэк', error)

    return { activeLocales: [FALLBACK_LOCALE], defaultLocale: FALLBACK_LOCALE }
  }
}
