/** Язык публичной части сайта (запись таблицы languages). */
export type LanguageItem = {
  /** ISO-код: ru, en, de, pt-BR. Он же сегмент URL: /ru/... */
  code: string
  /** Отображаемое название: «Русский», «English». */
  name: string
  /** Ссылка на PDF-резюме для этого языка. */
  resumeUrl: string | null
  /** Язык по умолчанию: из него берутся переводы-фоллбэки. Ровно один в системе. */
  isDefault: boolean
  /** Язык показывается на сайте и доступен в URL. */
  isActive: boolean
}

/** Активные коды языков и язык по умолчанию — минимум, нужный роутингу. */
export type LocaleConfig = {
  activeLocales: string[]
  defaultLocale: string
}
