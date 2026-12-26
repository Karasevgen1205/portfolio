/**
 * Ядро локализации интерфейса: типы словаря и подстановка плейсхолдеров.
 * Словарь приходит из БД (таблица translations) через getDictionary() из
 * `@/entities/translation/api`; здесь — только чистые функции без зависимостей,
 * поэтому модуль безопасен и для серверных, и для клиентских компонентов.
 */

/** Плоский словарь «ключ → текст» для одной локали. */
export type Dictionary = Record<string, string>

export type TranslationVars = Record<string, string | number>

/**
 * Функция перевода: t('hero.title'), t('projects.filters.found', { visible: 3, total: 5 }).
 * Если ключа нет в словаре — возвращается fallback (если задан) или сам ключ.
 */
export type Translator = (key: string, vars?: TranslationVars, fallback?: string) => string

const PLACEHOLDER_PATTERN = /\{(\w+)\}/g

/** Подставляет значения в шаблон вида «Найдено: {visible} из {total}». */
export function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) {
    return template
  }

  return template.replace(PLACEHOLDER_PATTERN, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  )
}

/** Перевод по ключу с подстановкой плейсхолдеров. */
export function translate(
  dictionary: Dictionary,
  key: string,
  vars?: TranslationVars,
  fallback?: string,
): string {
  const template = dictionary[key] ?? fallback

  return template === undefined ? key : interpolate(template, vars)
}

/** Создаёт функцию перевода для конкретного словаря (серверные компоненты). */
export function createTranslator(dictionary: Dictionary): Translator {
  return (key, vars, fallback) => translate(dictionary, key, vars, fallback)
}
