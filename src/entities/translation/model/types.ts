/**
 * Ключ словаря в админке: подсказка и значения переводов по локалям.
 * Идентификатор ключа — сама строка ключа (namespace.element): она уникальна
 * для всех локалей и не зависит от конкретной записи в БД.
 */
export type TranslationKeyRow = {
  key: string
  description: string | null
  /** locale → значение. Отсутствующий язык = перевод ещё не заведён. */
  values: Record<string, string>
}

/** Значения переводов, которые приходят из формы админки (locale → текст). */
export type TranslationValues = Record<string, string>
