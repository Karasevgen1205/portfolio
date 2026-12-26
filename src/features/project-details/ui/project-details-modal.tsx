'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { CategoryBadge, type ProjectCardData } from '@/entities/project'
import { useLocale, useTranslations } from '@/shared/i18n/context'

/**
 * Модальное окно с описанием архитектуры проекта.
 * Закрывается по Escape, клику по фону и кнопке; блокирует прокрутку страницы.
 */
export function ProjectDetailsModal({ project, onClose }: { project: ProjectCardData; onClose: () => void }) {
  const t = useTranslations()
  const locale = useLocale()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-2xl rounded-2xl border border-line bg-surface p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t('projects.modal.close')}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:text-fg"
        >
          ✕
        </button>

        <CategoryBadge label={t(`projects.category.${project.category}`)} />

        <h2 id="project-modal-title" className="mt-3 pr-10 text-xl font-semibold tracking-tight sm:text-2xl">
          {project.title}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">{project.summary}</p>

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

        <div className="mt-6 border-t border-line pt-5">
          <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {t('projects.modal.architecture')}
          </h3>
          {project.architectureDetails ? (
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-fg/90">
              {project.architectureDetails}
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted">{t('projects.modal.architectureEmpty')}</p>
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-line pt-5">
          <Link
            href={`/${locale}/projects/${project.slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-accent-contrast transition-opacity hover:opacity-90"
          >
            {t('projects.modal.openPage')}
          </Link>

          {project.demoUrl ? (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-medium transition-colors hover:bg-surface-muted"
            >
              {t('projects.card.demo')}
            </a>
          ) : null}

          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-medium transition-colors hover:bg-surface-muted"
            >
              {t('projects.card.code')}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  )
}
