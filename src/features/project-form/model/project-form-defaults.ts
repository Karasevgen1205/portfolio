import type { ProjectCategoryValue, ProjectRecord } from '@/entities/project'

/** Переводимые поля одного языка в строковом виде — как их ждут <input>/<textarea>. */
export type ProjectFormTranslationDefaults = {
  title: string
  summary: string
  architectureDetails: string
}

/** Значения формы проекта в строковом виде — как их ждут поля <input>/<textarea>. */
export type ProjectFormDefaults = {
  id: string
  slug: string
  category: ProjectCategoryValue
  techStack: string
  imageUrl: string
  demoUrl: string
  repoUrl: string
  featured: boolean
  order: number
  /** locale → тексты для таба этого языка. */
  translations: Record<string, ProjectFormTranslationDefaults>
}

/** Маппинг записи из БД в значения по умолчанию для формы редактирования. */
export function toProjectFormDefaults(project: ProjectRecord): ProjectFormDefaults {
  return {
    id: project.id,
    slug: project.slug,
    category: project.category,
    techStack: project.techStack.join(', '),
    imageUrl: project.imageUrl ?? '',
    demoUrl: project.demoUrl ?? '',
    repoUrl: project.repoUrl ?? '',
    featured: project.featured,
    order: project.order,
    translations: Object.fromEntries(
      project.translations.map((translation) => [
        translation.locale,
        {
          title: translation.title,
          summary: translation.summary,
          architectureDetails: translation.architectureDetails ?? '',
        },
      ]),
    ),
  }
}
