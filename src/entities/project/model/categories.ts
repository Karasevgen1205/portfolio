/**
 * Направления проектов. Значения совпадают с enum ProjectCategory в Prisma.
 * Модуль без внешних зависимостей — безопасно импортировать в клиентские компоненты.
 */
export const PROJECT_CATEGORIES = ['FULLSTACK', 'FRONTEND', 'BACKEND', 'AI'] as const

export type ProjectCategoryValue = (typeof PROJECT_CATEGORIES)[number]

export const CATEGORY_LABELS: Record<ProjectCategoryValue, string> = {
  FULLSTACK: 'Fullstack',
  FRONTEND: 'Frontend',
  BACKEND: 'Backend',
  AI: 'AI / LLM',
}

/** Проверка, что строка — допустимое направление проекта. */
export function isProjectCategory(value: string): value is ProjectCategoryValue {
  return (PROJECT_CATEGORIES as readonly string[]).includes(value)
}
