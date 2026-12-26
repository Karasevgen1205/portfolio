'use client'

import { useCallback, useState } from 'react'
import { ProjectCard, type ProjectCardData } from '@/entities/project'
import { ProjectDetailsModal } from '@/features/project-details'
import {
  ProjectCategoryTabs,
  ProjectFilterSummary,
  ProjectTechStackFilter,
  useProjectFilters,
} from '@/features/project-filters'
import { useTranslations } from '@/shared/i18n/context'

/**
 * Каталог проектов: фильтры (направление + стек), сетка карточек и модалка с деталями.
 * Состояние фильтров живёт в фиче project-filters, отображение карточки — в сущности project.
 * Тексты приходят из словаря локали через контекст (DictionaryProvider в layout).
 */
export function ProjectsExplorer({ projects }: { projects: ProjectCardData[] }) {
  const t = useTranslations()
  const filters = useProjectFilters(projects)
  const [selectedProject, setSelectedProject] = useState<ProjectCardData | null>(null)

  const closeModal = useCallback(() => setSelectedProject(null), [])

  return (
    <div className="mt-12">
      <ProjectCategoryTabs value={filters.category} counts={filters.counts} onChange={filters.setCategory} />

      <ProjectTechStackFilter tags={filters.tags} activeTags={filters.activeTags} onToggle={filters.toggleTag} />

      <ProjectFilterSummary
        visible={filters.filtered.length}
        total={projects.length}
        isFiltered={filters.isFiltered}
        onReset={filters.reset}
      />

      {filters.filtered.length > 0 ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filters.filtered.map((project) => (
            <ProjectCard key={project.id} project={project} onDetails={setSelectedProject} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          {t('projects.filters.empty')}
        </div>
      )}

      {selectedProject ? <ProjectDetailsModal project={selectedProject} onClose={closeModal} /> : null}
    </div>
  )
}
