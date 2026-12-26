'use client'

import { createContext, useContext, useMemo } from 'react'
import { FALLBACK_LOCALE } from '@/shared/lib/locale'
import { createTranslator, type Dictionary, type Translator } from './dictionary'

/**
 * React-контекст локализации для клиентских компонентов публичной части сайта.
 * Провайдер монтируется в `app/[locale]/layout.tsx` (серверный компонент передаёт
 * уже загруженный из БД словарь одной локали и активный код языка).
 */
type DictionaryContextValue = {
  dictionary: Dictionary
  locale: string
}

const DictionaryContext = createContext<DictionaryContextValue>({
  dictionary: {},
  locale: FALLBACK_LOCALE,
})

export function DictionaryProvider({
  dictionary,
  locale,
  children,
}: DictionaryContextValue & { children: React.ReactNode }) {
  const value = useMemo(() => ({ dictionary, locale }), [dictionary, locale])

  return <DictionaryContext.Provider value={value}>{children}</DictionaryContext.Provider>
}

export function useDictionary(): Dictionary {
  return useContext(DictionaryContext).dictionary
}

/** Код активного языка для ссылок вида /{locale}/projects/{slug}. */
export function useLocale(): string {
  return useContext(DictionaryContext).locale
}

/** t() для клиентских компонентов: useTranslations()('nav.projects'). */
export function useTranslations(): Translator {
  const dictionary = useDictionary()

  return useMemo(() => createTranslator(dictionary), [dictionary])
}
