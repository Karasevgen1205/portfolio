import Link from 'next/link'
import { CATEGORY_LABELS, CategoryBadge, type ProjectRecord } from '@/entities/project'
import { pickProjectTranslation } from '@/entities/project/api'
import { DeleteProjectButton } from '@/features/project-delete'
import { formatDate } from '@/shared/lib/format-date'

type AdminProjectsTableProps = {
  projects: ProjectRecord[]
  /** Локаль, на которой показываем название в таблице (язык сайта по умолчанию). */
  locale: string
}

/** Таблица проектов в админке: переход к правке, удаление, пустое состояние. */
export function AdminProjectsTable({ projects, locale }: AdminProjectsTableProps) {
  if (projects.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-dashed border-line bg-surface p-10 text-center">
        <p className="text-sm text-muted">Проектов пока нет. Создайте первый кейс.</p>
        <Link
          href="/admin/projects/new"
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-sm transition-colors hover:bg-surface-muted"
        >
          Добавить проект
        </Link>
      </div>
    )
  }

  return (
    <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full min-w-[820px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line font-mono text-xs uppercase tracking-wider text-muted">
            <th className="px-4 py-3 font-medium">Проект</th>
            <th className="px-4 py-3 font-medium">Языки</th>
            <th className="px-4 py-3 font-medium">Направление</th>
            <th className="px-4 py-3 font-medium">Стек</th>
            <th className="px-4 py-3 font-medium">Порядок</th>
            <th className="px-4 py-3 font-medium">Обновлён</th>
            <th className="px-4 py-3 text-right font-medium">Действия</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => {
            const { title } = pickProjectTranslation(project, locale, locale)
            const locales = project.translations.map((translation) => translation.locale).sort()

            return (
              <tr key={project.id} className="border-b border-line last:border-b-0 align-top">
                <td className="px-4 py-4">
                  <Link
                    href={`/${locale}/projects/${project.slug}`}
                    className="font-medium transition-colors hover:text-accent"
                  >
                    {title}
                  </Link>
                  <p className="mt-1 font-mono text-xs text-muted">/{project.slug}</p>
                  {project.featured ? (
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-accent">★ featured</p>
                  ) : null}
                </td>
                <td className="px-4 py-4">
                  <p className="font-mono text-xs uppercase text-muted">{locales.join(', ') || '—'}</p>
                </td>
                <td className="px-4 py-4">
                  <CategoryBadge label={CATEGORY_LABELS[project.category]} />
                </td>
                <td className="max-w-[220px] px-4 py-4">
                  <p className="font-mono text-xs text-muted">{project.techStack.length} шт.</p>
                  <p className="mt-1 truncate text-xs text-muted">{project.techStack.join(', ')}</p>
                </td>
                <td className="px-4 py-4 font-mono text-xs">{project.order}</td>
                <td className="px-4 py-4 font-mono text-xs text-muted">{formatDate(project.updatedAt)}</td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Link
                      href={`/admin/projects/${project.id}/edit`}
                      className="rounded-md border border-line px-2.5 py-1 text-xs transition-colors hover:bg-surface-muted"
                    >
                      Редактировать
                    </Link>
                    <DeleteProjectButton id={project.id} title={title} />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
