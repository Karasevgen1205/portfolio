import type { Project, ProjectTranslation } from '@/generated/prisma/client'
import type { ProjectCategoryValue } from './categories'

/** Сериализуемые данные проекта для клиентских компонентов (карточки, модалка). */
export type ProjectCardData = {
  id: string
  title: string
  slug: string
  category: ProjectCategoryValue
  summary: string
  architectureDetails: string | null
  techStack: string[]
  imageUrl: string | null
  demoUrl: string | null
  repoUrl: string | null
  featured: boolean
  order: number
}

/** Переводимые текстовые поля проекта (project_translations). */
export type ProjectTranslationContent = {
  title: string
  summary: string
  architectureDetails: string | null
}

/** Запись таблицы project_translations. */
export type ProjectTranslationRecord = ProjectTranslation

/** Проект с переводами по всем языкам (серверные компоненты и страницы админки). */
export type ProjectRecord = Project & { translations: ProjectTranslationRecord[] }

