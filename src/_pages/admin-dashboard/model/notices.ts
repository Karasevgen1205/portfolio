export type AdminNotice = { text: string; tone: 'success' | 'error' }

/** Уведомления админки, которые приходят в query-параметре ?notice=… */
export const ADMIN_NOTICES: Record<string, AdminNotice> = {
  created: { text: 'Проект создан и опубликован на сайте.', tone: 'success' },
  updated: { text: 'Изменения сохранены.', tone: 'success' },
  deleted: { text: 'Проект удалён.', tone: 'success' },
  error: { text: 'Не удалось выполнить действие. Попробуйте ещё раз.', tone: 'error' },
}

/** Достаёт уведомление из параметра notice (берёт первое значение, если их несколько). */
export function resolveNotice(value: string | string[] | undefined): AdminNotice | null {
  const key = Array.isArray(value) ? value[0] : value

  return key ? ADMIN_NOTICES[key] ?? null : null
}
