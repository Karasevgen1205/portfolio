import type { LanguageItem } from './types'

/**
 * Ссылка на резюме для текущего языка.
 * Если для языка файл не задан — берём резюме языка по умолчанию (fallback).
 */
export function resolveResumeUrl(languages: LanguageItem[], locale: string): string | null {
  const current = languages.find((language) => language.code === locale)

  if (current?.resumeUrl) {
    return current.resumeUrl
  }

  const fallback = languages.find((language) => language.isDefault) ?? languages[0]

  return fallback?.resumeUrl ?? null
}
