import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getLocaleConfig, listActiveLanguages } from '@/entities/language/api'
import { getProjectById } from '@/entities/project/api'
import { projectIdSchema } from '@/entities/project/model'
import { ProjectForm, toProjectFormDefaults } from '@/features/project-form'

/** Страница редактирования проекта: загрузка записи, валидация id и форма с дефолтами. */
export async function ProjectEditPage({ id }: { id: string }) {
  const parsedId = projectIdSchema.safeParse(id)

  if (!parsedId.success) {
    notFound()
  }

  const project = await getProjectById(parsedId.data)

  if (!project) {
    notFound()
  }

  const [{ defaultLocale }, languages] = await Promise.all([getLocaleConfig(), listActiveLanguages()])

  return (
    <div>
      <Link href="/admin" className="font-mono text-xs text-muted transition-colors hover:text-accent">
        ← К списку проектов
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Редактирование проекта</h1>
        <Link
          href={`/${defaultLocale}/projects/${project.slug}`}
          className="rounded-lg border border-line px-3 py-1.5 text-xs transition-colors hover:bg-surface-muted"
        >
          Открыть на сайте ↗
        </Link>
      </div>

      <ProjectForm languages={languages} defaults={toProjectFormDefaults(project)} />
    </div>
  )
}
