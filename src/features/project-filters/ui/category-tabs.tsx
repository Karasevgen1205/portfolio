'use client'

import { useTranslations } from '@/shared/i18n/context'
import { cn } from '@/shared/lib/cn'
import { CATEGORY_FILTERS, type CategoryFilter } from '../model/use-project-filters'

type ProjectCategoryTabsProps = {
  value: CategoryFilter
  counts: Record<CategoryFilter, number>
  onChange: (value: CategoryFilter) => void
}

/** Табы фильтра по направлениям с количеством проектов в каждом. */
export function ProjectCategoryTabs({ value, counts, onChange }: ProjectCategoryTabsProps) {
  const t = useTranslations()

  return (
    <div
      role="tablist"
      aria-label={t('projects.filters.categoriesLabel')}
      className="flex flex-wrap gap-2"
    >
      {CATEGORY_FILTERS.map((item) => {
        const isActive = value === item
        const label = item === 'ALL' ? t('projects.filters.all') : t(`projects.category.${item}`)

        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item)}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors',
              isActive
                ? 'border-accent bg-accent/10 font-medium text-accent'
                : 'border-line bg-surface text-muted hover:text-fg',
            )}
          >
            {label}
            <span className="font-mono text-[11px] opacity-70">{counts[item]}</span>
          </button>
        )
      })}
    </div>
  )
}
