import Link from 'next/link'
import { getLocaleConfig } from '@/entities/language/api'
import { listProjects } from '@/entities/project/api'
import { AdminProjectsTable } from '@/widgets/admin-projects-table'
import { resolveNotice } from '../model/notices'

/** Дашборд админки: счётчик проектов, уведомление о последнем действии и таблица. */
export async function AdminDashboardPage({ notice }: { notice?: string | string[] }) {
  const [{ defaultLocale }, projects] = await Promise.all([getLocaleConfig(), listProjects()])
  const noticeData = resolveNotice(notice)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Dashboard</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Проекты портфолио</h1>
          <p className="mt-1.5 text-sm text-muted">
            Всего проектов: <span className="font-mono text-fg">{projects.length}</span>
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90"
        >
          + Новый проект
        </Link>
      </div>

      {noticeData ? (
        <p
          role="status"
          className={
            noticeData.tone === 'error'
              ? 'mt-6 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500'
              : 'mt-6 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent'
          }
        >
          {noticeData.text}
        </p>
      ) : null}

      <AdminProjectsTable projects={projects} locale={defaultLocale} />
    </div>
  )
}
