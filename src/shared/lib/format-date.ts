/** Форматирует дату в короткий человекочитаемый вид с учётом локали: «26 дек. 2026 г.» / «Dec 26, 2026». */
export function formatDate(value: Date | string, locale = 'ru'): string {
  const date = value instanceof Date ? value : new Date(value)

  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}
