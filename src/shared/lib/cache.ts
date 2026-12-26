import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * Тег кэша словаря: им помечен getDictionary() (unstable_cache), им же сбрасывается
 * кэш переводов после любых изменений языков и ключей в админке.
 */
export const TRANSLATIONS_TAG = 'translations'

/**
 * Инвалидация всего, что зависит от словаря и списка языков:
 * кэш переводов + все страницы с префиксом локали.
 *
 * Next.js 16 требует второй аргумент у revalidateTag: expire: 0 означает немедленное
 * устаревание записи (аналог прежнего поведения с одним аргументом).
 */
export function revalidateTranslationsCache(): void {
  revalidateTag(TRANSLATIONS_TAG, { expire: 0 })
  revalidatePath('/[locale]', 'layout')
}
