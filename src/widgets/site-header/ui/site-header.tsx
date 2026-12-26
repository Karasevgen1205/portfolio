import Link from 'next/link'
import type { LanguageItem } from '@/entities/language'
import { LanguageSwitcher } from '@/features/locale-switcher'
import { ThemeToggle } from '@/features/theme-toggle'
import { siteConfig } from '@/shared/config/site'
import type { Translator } from '@/shared/i18n'

type SiteHeaderProps = {
  t: Translator
  locale: string
  /** Активные языки сайта для переключателя в шапке. */
  languages: LanguageItem[]
}

export function SiteHeader({ t, locale, languages }: SiteHeaderProps) {
  const navItems = [
    { href: `/${locale}#skills`, label: t('nav.skills') },
    { href: `/${locale}#projects`, label: t('nav.projects') },
    { href: `/${locale}#contact`, label: t('nav.contact') },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href={`/${locale}`} className="group flex items-center gap-2.5 font-mono text-sm">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface text-accent">
            {'{ }'}
          </span>
          <span className="hidden font-medium tracking-tight sm:inline">{siteConfig.name}</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label={t('nav.aria')}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-2 py-1.5 text-sm text-muted transition-colors hover:text-fg sm:px-3"
            >
              {item.label}
            </Link>
          ))}
          <LanguageSwitcher languages={languages} currentLocale={locale} />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
