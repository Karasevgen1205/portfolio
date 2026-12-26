'use client'

import { useTranslations } from '@/shared/i18n/context'
import { cn } from '@/shared/lib/cn'
import type { TechTag } from '../model/use-project-filters'

type ProjectTechStackFilterProps = {
  tags: TechTag[]
  activeTags: string[]
  onToggle: (tagKey: string) => void
}

/** Облако технологий: мультивыбор, проект должен содержать все выбранные теги. */
export function ProjectTechStackFilter({ tags, activeTags, onToggle }: ProjectTechStackFilterProps) {
  const t = useTranslations()

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="font-mono text-xs uppercase tracking-wider text-muted">
        {t('projects.filters.techLabel')}
      </span>
      {tags.map((tag) => {
        const isActive = activeTags.includes(tag.key)

        return (
          <button
            key={tag.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggle(tag.key)}
            className={cn(
              'rounded-md border px-2 py-1 font-mono text-[11px] transition-colors',
              isActive
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-line bg-surface text-muted hover:text-fg',
            )}
          >
            {tag.label}
          </button>
        )
      })}
    </div>
  )
}
