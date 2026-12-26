'use client'

import Link from 'next/link'
import { useLocale, useTranslations } from '@/shared/i18n/context'
import { CategoryBadge } from './category-badge'
import type { ProjectCardData } from '../model/types'

const ghostLink =
  'inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-surface-muted'

export function ProjectCard({
  project,
  onDetails,
}: {
  project: ProjectCardData
  onDetails: (project: ProjectCardData) => void
}) {
  const t = useTranslations()
  const locale = useLocale()

  return (
    <article className="group flex flex-col rounded-xl border border-line bg-surface p-6 transition-colors hover:border-accent/50">
      <div className="flex flex-wrap items-center gap-2">
        <CategoryBadge label={t(`projects.category.${project.category}`)} />
        {project.featured ? (
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
            {t('projects.card.featured')}
          </span>
        ) : null}
      </div>

      <h3 className="mt-4 text-lg font-semibold tracking-tight">
        <Link href={`/${locale}/projects/${project.slug}`} className="transition-colors hover:text-accent">
          {project.title}
        </Link>
      </h3>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{project.summary}</p>

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {project.techStack.map((tech) => (
          <li
            key={tech}
            className="rounded border border-line bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-muted"
          >
            {tech}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={() => onDetails(project)}
          className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-accent-contrast transition-opacity hover:opacity-90"
        >
          {t('projects.card.details')}
        </button>

        {project.demoUrl ? (
          <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className={ghostLink}>
            {t('projects.card.demo')}
          </a>
        ) : null}

        {project.repoUrl ? (
          <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={ghostLink}>
            {t('projects.card.code')}
          </a>
        ) : null}
      </div>
    </article>
  )
}
