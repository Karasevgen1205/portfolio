'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useTransition } from 'react'
import type { LanguageItem } from '@/entities/language'
import { useTranslations } from '@/shared/i18n/context'
import { cn } from '@/shared/lib/cn'
import { LOCALE_COOKIE_MAX_AGE, LOCALE_COOKIE_NAME, swapLocaleInPath } from '@/shared/lib/locale'

type LanguageSwitcherProps = {
  /** Активные языки из БД (таблица languages). */
  languages: LanguageItem[]
  currentLocale: string
}

/**
 * Переключатель языков в шапке сайта.
 * Показывает все активные языки; при выборе записывает код в cookie NEXT_LOCALE
 * (его читает proxy.ts при редиректе без префикса) и переходит на тот же путь
 * с заменой префикса локали: /ru/projects/ai-bot → /en/projects/ai-bot.
 */
export function LanguageSwitcher({ languages, currentLocale }: LanguageSwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()
  const t = useTranslations()
  const [pending, startTransition] = useTransition()

  if (languages.length < 2) {
    return null
  }

  const knownLocales = languages.map((language) => language.code)

  function switchTo(locale: string) {
    if (locale === currentLocale) {
      return
    }

    document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`

    const nextPath = swapLocaleInPath(pathname, locale, knownLocales)
    startTransition(() => router.push(nextPath))
  }

  return (
    <div
      role="group"
      aria-label={t('locale.switcher.label')}
      className="flex items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5"
    >
      {languages.map((language) => {
        const isActive = language.code === currentLocale

        return (
          <button
            key={language.code}
            type="button"
            onClick={() => switchTo(language.code)}
            aria-current={isActive ? 'true' : undefined}
            title={language.name}
            disabled={pending && !isActive}
            className={cn(
              'rounded-md px-2 py-1 font-mono text-[11px] uppercase transition-colors disabled:opacity-60',
              isActive ? 'bg-accent/10 font-medium text-accent' : 'text-muted hover:text-fg',
            )}
          >
            {language.code}
          </button>
        )
      })}
    </div>
  )
}
