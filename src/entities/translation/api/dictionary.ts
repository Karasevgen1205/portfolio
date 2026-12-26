import { unstable_cache } from 'next/cache'
import { TRANSLATIONS_TAG } from '@/shared/lib/cache'
import { FALLBACK_LOCALE } from '@/shared/lib/locale'
import { prisma } from '@/shared/lib/prisma'
import type { Dictionary } from '@/shared/i18n'

/**
 * Словарь интерфейса для локали (таблица translations).
 *
 * - Значения берутся для запрошенной локали, а для пустых/отсутствующих ключей
 *   автоматически подставляется перевод языка по умолчанию (isDefault).
 * - Результат кэшируется unstable_cache с тегом `translations`: страницы получают
 *   словарь без запроса в PostgreSQL, а админка сбрасывает кэш через revalidateTag.
 */
async function loadDictionary(locale: string): Promise<Dictionary> {
  const languages = await prisma.language.findMany({ select: { code: true, isDefault: true } })
  const defaultLocale = languages.find((language) => language.isDefault)?.code ?? FALLBACK_LOCALE
  const locales = locale === defaultLocale ? [locale] : [locale, defaultLocale]

  const rows = await prisma.translation.findMany({
    where: { locale: { in: locales } },
    select: { key: true, locale: true, value: true },
  })

  const dictionary: Dictionary = {}

  // Сначала язык по умолчанию — он служит фоллбэком для всех ключей.
  for (const row of rows) {
    if (row.locale === defaultLocale) {
      dictionary[row.key] = row.value
    }
  }

  // Затем значения запрошенной локали: пустая строка не должна затирать фоллбэк.
  for (const row of rows) {
    if (row.locale === locale && row.value.trim().length > 0) {
      dictionary[row.key] = row.value
    }
  }

  return dictionary
}

/** Кэшированный словарь локали. Сброс: revalidateTag('translations'). */
export const getDictionary = unstable_cache(loadDictionary, ['i18n-dictionary'], {
  tags: [TRANSLATIONS_TAG],
})
