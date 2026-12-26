import Link from 'next/link'
import type { Translator } from '@/shared/i18n'

type NotFoundPageProps = {
  t: Translator
  /** Активная локаль — ссылка «На главную» ведёт на /{locale}. */
  locale: string
}

/** Страница 404: сюда попадают и неизвестные маршруты, и удалённые проекты, и неактивные локали. */
export function NotFoundPage({ t, locale }: NotFoundPageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-20">
      <div className="max-w-md text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">{t('notFound.title')}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{t('notFound.description')}</p>
        <Link
          href={`/${locale}`}
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90"
        >
          {t('notFound.cta')}
        </Link>
      </div>
    </div>
  )
}
