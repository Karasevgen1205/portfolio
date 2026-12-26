export type TranslationNotice = { text: string; tone: 'success' | 'error' }

/** Уведомления раздела /admin/translations (?notice=…). */
export const TRANSLATION_NOTICES: Record<string, TranslationNotice> = {
  'language-created': { text: 'Язык добавлен: для всех ключей созданы пустые переводы.', tone: 'success' },
  'language-updated': { text: 'Настройки языка сохранены.', tone: 'success' },
  'language-toggled': { text: 'Видимость языка на сайте изменена.', tone: 'success' },
  'language-default': { text: 'Язык по умолчанию обновлён — из него берутся фоллбэки переводов.', tone: 'success' },
  'key-created': { text: 'Ключ создан и доступен в словаре.', tone: 'success' },
  'key-updated': { text: 'Ключ и переводы сохранены.', tone: 'success' },
  'key-deleted': { text: 'Ключ удалён вместе с переводами по всем языкам.', tone: 'success' },
  error: { text: 'Не удалось выполнить действие. Попробуйте ещё раз.', tone: 'error' },
}

/** Достаёт уведомление из query-параметра notice. */
export function resolveTranslationNotice(value: string | string[] | undefined): TranslationNotice | null {
  const key = Array.isArray(value) ? value[0] : value

  return key ? TRANSLATION_NOTICES[key] ?? null : null
}
