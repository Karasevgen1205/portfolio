import type { ProjectCardData } from '@/entities/project'
import type { Translator } from '@/shared/i18n'
import { SectionHeading } from '@/shared/ui/section-heading'
import { ProjectsExplorer } from './projects-explorer'

export function ProjectsSection({ projects, t }: { projects: ProjectCardData[]; t: Translator }) {
  return (
    <section id="projects" className="scroll-mt-20 border-b border-line py-20">
      <div className="container-page">
        <SectionHeading index="02" title={t('projects.title')} description={t('projects.description')} />

        {projects.length > 0 ? (
          <ProjectsExplorer projects={projects} />
        ) : (
          <p className="mt-12 rounded-xl border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
            {t('projects.empty')}
          </p>
        )}
      </div>
    </section>
  )
}
