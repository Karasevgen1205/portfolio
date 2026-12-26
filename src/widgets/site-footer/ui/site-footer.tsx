import Link from 'next/link'
import { siteConfig } from '@/shared/config/site'
import type { Translator } from '@/shared/i18n'

export function SiteFooter({ t }: { t: Translator }) {
  return (
    <footer className="border-t border-line py-10">
      <div className="container-page flex flex-col gap-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {siteConfig.name} · {t('hero.role')}
        </p>
        <div className="flex items-center gap-5 font-mono text-xs">
          <a href={`mailto:${siteConfig.email}`} className="transition-colors hover:text-fg">
            {siteConfig.email}
          </a>
          <Link href="/login" className="transition-colors hover:text-fg">
            /admin
          </Link>
        </div>
      </div>
    </footer>
  )
}
