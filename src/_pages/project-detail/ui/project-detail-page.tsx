import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CategoryBadge } from '@/entities/project'
import { getLocalizedProjectBySlug, getProjectBySlug } from '@/entities/project/api'
import { getLocaleConfig } from '@/entities/language/api'
import { getDictionary } from '@/entities/translation/api'
import { createTranslator } from '@/shared/i18n'
import { formatDate } from '@/shared/lib/format-date'

const actionLink =
  'inline-flex items-center gap-1.5 rounded-lg border border-line px-3.5 py-2 text-sm font-medium transition-colors hover:bg-surface-muted'

type ProjectDetailPageProps = {
  slug: string
  locale: string
}

/**
 * Страница проекта: архитектура, стек, ссылки и служебная карточка.
 * Тексты проекта берутся из project_translations (с фоллбэком на язык по умолчанию),
 * подписи интерфейса — из словаря локали.
 */
export async function ProjectDetailPage({ slug, locale }: ProjectDetailPageProps) {
  const { defaultLocale } = await getLocaleConfig()
  const [project, dictionary, record] = await Promise.all([
    getLocalizedProjectBySlug(slug, locale, defaultLocale),
    getDictionary(locale),
    getProjectBySlug(slug),
  ])

  if (!project || !record) {
    notFound()
  }

  const t = createTranslator(dictionary)

  return (
    <article className="container-page py-14 sm:py-20">
      <Link
        href={`/${locale}#projects`}
        className="font-mono text-xs text-muted transition-colors hover:text-accent"
      >
        {t('project.back')}
      </Link>

      <header className="mt-6 border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryBadge label={t(`projects.category.${project.category}`)} />
          {project.featured ? (
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {t('project.featured')}
            </span>
          ) : null}
          <span className="font-mono text-xs text-muted">
            {t('project.updatedAt', { date: formatDate(record.updatedAt, locale) })}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{project.title}</h1>
        <p className="mt-4 max-w-3xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
          {project.summary}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-2">
          {project.demoUrl ? (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90"
            >
              {t('project.demo')}
            </a>
          ) : null}
          {project.repoUrl ? (
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={actionLink}>
              {t('project.repo')}
            </a>
          ) : null}
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section>
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {t('project.architecture')}
          </h2>
          {project.architectureDetails ? (
            <p className="mt-4 whitespace-pre-line text-pretty text-base leading-relaxed text-fg/90">
              {project.architectureDetails}
            </p>
          ) : (
            <p className="mt-4 text-base text-muted">{t('project.architectureEmpty')}</p>
          )}
        </section>

        <aside className="space-y-8">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{t('project.stack')}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs text-muted"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              {t('project.card.title')}
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">{t('project.card.category')}</dt>
                <dd className="font-mono text-xs">{t(`projects.category.${project.category}`)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">{t('project.card.order')}</dt>
                <dd className="font-mono text-xs">{project.order}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">{t('project.card.created')}</dt>
                <dd className="font-mono text-xs">{formatDate(record.createdAt, locale)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">{t('project.card.updated')}</dt>
                <dd className="font-mono text-xs">{formatDate(record.updatedAt, locale)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </article>
  )
}
