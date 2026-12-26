import Link from 'next/link'
import { listActiveLanguages } from '@/entities/language/api'
import { ProjectForm } from '@/features/project-form'

/** Страница создания проекта: пояснение + пустая форма с табами по активным языкам. */
export async function ProjectCreatePage() {
  const languages = await listActiveLanguages()

  return (
    <div>
      <Link href="/admin" className="font-mono text-xs text-muted transition-colors hover:text-accent">
        ← К списку проектов
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Новый проект</h1>
      <p className="mt-1.5 text-sm text-muted">
        Заполните карточку кейса — он сразу появится на публичной странице портфолио. Тексты
        заполняются на каждом языке отдельно (табы ниже); пустые языки берут текст основного.
      </p>

      <ProjectForm languages={languages} />
    </div>
  )
}
