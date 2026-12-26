'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from '@/shared/i18n/context'

type Theme = 'light' | 'dark'

/**
 * Переключатель светлой/тёмной темы.
 * Тема хранится в localStorage и применяется классом .dark на <html>.
 *
 * Компонент используется и в публичной части (есть DictionaryProvider), и в админке
 * (провайдера нет) — поэтому у ключей словаря заданы русские фоллбэки.
 */
export function ThemeToggle() {
  const t = useTranslations()
  const [theme, setTheme] = useState<Theme>('dark')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
    setMounted(true)
  }, [])

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')

    try {
      localStorage.setItem('theme', next)
    } catch {
      // приватный режим / cookies disabled — просто игнорируем
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === 'dark'
          ? t('theme.toLight', undefined, 'Включить светлую тему')
          : t('theme.toDark', undefined, 'Включить тёмную тему')
      }
      title={theme === 'dark' ? t('theme.lightTitle', undefined, 'Светлая тема') : t('theme.darkTitle', undefined, 'Тёмная тема')}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:text-fg"
    >
      {mounted && theme === 'dark' ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" />
        </svg>
      )}
    </button>
  )
}
