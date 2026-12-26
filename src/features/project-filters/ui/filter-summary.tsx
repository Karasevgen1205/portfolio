'use client'

import { useTranslations } from '@/shared/i18n/context'

type ProjectFilterSummaryProps = {
  visible: number
  total: number
  isFiltered: boolean
  onReset: () => void
}

/** Строка «Найдено проектов: N из M» и кнопка сброса активных фильтров. */
export function ProjectFilterSummary({ visible, total, isFiltered, onReset }: ProjectFilterSummaryProps) {
  const t = useTranslations()

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
      <p>{t('projects.filters.found', { visible, total })}</p>
      {isFiltered ? (
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-line px-3 py-1.5 text-xs transition-colors hover:bg-surface-muted"
        >
          {t('projects.filters.reset')}
        </button>
      ) : null}
    </div>
  )
}
