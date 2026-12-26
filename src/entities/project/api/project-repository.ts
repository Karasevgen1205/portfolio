import { revalidatePath } from 'next/cache'
import { prisma } from '@/shared/lib/prisma'
import { slugify } from '@/shared/lib/slugify'
import type { ProjectInput } from '../model/schema'
import type {
  ProjectCardData,
  ProjectRecord,
  ProjectTranslationContent,
} from '../model/types'

/**
 * Доступ к проектам в БД (серверный слой сущности).
 * Модуль использует Prisma и next/cache, поэтому импортируется только из серверного кода —
 * см. отдельную публичную точку входа `@/entities/project/api`.
 *
 * Переводимые тексты (title, summary, architectureDetails) живут в project_translations
 * и выбираются под нужную локаль с фоллбэком на язык по умолчанию.
 */

const projectInclude = { translations: true } as const

/**
 * Тексты проекта для локали: перевод этой локали → язык по умолчанию → любой доступный.
 * Если переводов нет вовсе (проект только что создан в обход формы), возвращается slug.
 */
export function pickProjectTranslation(
  project: ProjectRecord,
  locale: string,
  defaultLocale: string,
): ProjectTranslationContent {
  const byLocale = new Map(project.translations.map((translation) => [translation.locale, translation]))
  const candidates = [byLocale.get(locale), byLocale.get(defaultLocale), ...project.translations]
  const found = candidates.find(
    (translation) => translation !== undefined && translation.title.trim().length > 0,
  )

  if (!found) {
    return { title: project.slug, summary: '', architectureDetails: null }
  }

  return {
    title: found.title,
    summary: found.summary,
    architectureDetails: found.architectureDetails,
  }
}

/** Отдаёт клиентским компонентам только нужные поля (без Date и служебных колонок). */
export function toProjectCardData(
  project: ProjectRecord,
  locale: string,
  defaultLocale: string,
): ProjectCardData {
  const content = pickProjectTranslation(project, locale, defaultLocale)

  return {
    id: project.id,
    title: content.title,
    slug: project.slug,
    category: project.category,
    summary: content.summary,
    architectureDetails: content.architectureDetails,
    techStack: project.techStack,
    imageUrl: project.imageUrl,
    demoUrl: project.demoUrl,
    repoUrl: project.repoUrl,
    featured: project.featured,
    order: project.order,
  }
}

/** Все проекты: сначала закреплённые (featured), затем по полю order. */
export async function listProjects(): Promise<ProjectRecord[]> {
  return prisma.project.findMany({
    orderBy: [{ featured: 'desc' }, { order: 'asc' }, { createdAt: 'desc' }],
    include: projectInclude,
  })
}

/** Проекты, готовые к показу на публичной странице в конкретной локали. */
export async function listLocalizedProjects(
  locale: string,
  defaultLocale: string,
): Promise<ProjectCardData[]> {
  const projects = await listProjects()

  return projects.map((project) => toProjectCardData(project, locale, defaultLocale))
}

export async function getProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  return prisma.project.findUnique({ where: { slug }, include: projectInclude })
}

/** Проект для публичной страницы: переводы подставлены под локаль с фоллбэком. */
export async function getLocalizedProjectBySlug(
  slug: string,
  locale: string,
  defaultLocale: string,
): Promise<ProjectCardData | null> {
  const project = await getProjectBySlug(slug)

  return project ? toProjectCardData(project, locale, defaultLocale) : null
}

export async function getProjectById(id: string): Promise<ProjectRecord | null> {
  return prisma.project.findUnique({ where: { id }, include: projectInclude })
}

/**
 * Подбирает уникальный slug: если желаемый уже занят другим проектом,
 * добавляет числовой суффикс (-2, -3, …).
 */
async function resolveUniqueSlug(desired: string, excludeId?: string): Promise<string> {
  const base = slugify(desired)
  let candidate = base

  for (let suffix = 2; suffix < 1000; suffix += 1) {
    const existing = await prisma.project.findUnique({ where: { slug: candidate }, select: { id: true } })

    if (!existing || existing.id === excludeId) {
      return candidate
    }

    candidate = `${base}-${suffix}`
  }

  return `${base}-${Date.now().toString(36)}`
}

/** Инвалидирует кэш публичных страниц (все локали) и админки после изменения данных. */
function revalidateProjectPages(): void {
  revalidatePath('/[locale]', 'layout')
  revalidatePath('/[locale]/projects/[slug]', 'page')
  revalidatePath('/admin')
}

/** Языконезависимые поля проекта. */
function toPrismaData(input: ProjectInput, slug: string) {
  return {
    slug,
    category: input.category,
    techStack: input.techStack,
    imageUrl: input.imageUrl ?? null,
    demoUrl: input.demoUrl ?? null,
    repoUrl: input.repoUrl ?? null,
    featured: input.featured,
    order: input.order,
  }
}

/** Переводы проекта в виде строк для project_translations. */
function toTranslationRows(input: ProjectInput) {
  return Object.entries(input.translations).map(([locale, content]) => ({
    locale,
    title: content.title,
    summary: content.summary,
    architectureDetails: content.architectureDetails ?? null,
  }))
}

/** Заголовок для генерации slug: перевод языка по умолчанию, иначе первый доступный. */
function pickSlugSource(input: ProjectInput, defaultLocale: string): string {
  return (
    input.translations[defaultLocale]?.title ??
    Object.values(input.translations)[0]?.title ??
    'project'
  )
}

export async function createProject(
  input: ProjectInput,
  defaultLocale = 'ru',
): Promise<ProjectRecord> {
  const slug = await resolveUniqueSlug(input.slug ?? pickSlugSource(input, defaultLocale))
  const project = await prisma.project.create({
    data: { ...toPrismaData(input, slug), translations: { create: toTranslationRows(input) } },
    include: projectInclude,
  })

  revalidateProjectPages()

  return project
}

/** Обновляет проект и его переводы. Возвращает null, если проекта с таким id нет. */
export async function updateProject(
  id: string,
  input: ProjectInput,
  defaultLocale = 'ru',
  options: { clearLocales?: string[] } = {},
): Promise<ProjectRecord | null> {
  const existing = await prisma.project.findUnique({ where: { id }, select: { id: true, slug: true } })

  if (!existing) {
    return null
  }

  const slug = await resolveUniqueSlug(input.slug ?? pickSlugSource(input, defaultLocale), id)
  const translations = toTranslationRows(input)
  // Языки, которые администратор очистил в форме: перевод удаляется, сайт покажет фоллбэк.
  const clearLocales = (options.clearLocales ?? []).filter(
    (locale) => !translations.some((translation) => translation.locale === locale),
  )

  const project = await prisma.$transaction(async (tx) => {
    if (clearLocales.length > 0) {
      await tx.projectTranslation.deleteMany({
        where: { projectId: id, locale: { in: clearLocales } },
      })
    }

    for (const translation of translations) {
      await tx.projectTranslation.upsert({
        where: { projectId_locale: { projectId: id, locale: translation.locale } },
        update: translation,
        create: { projectId: id, ...translation },
      })
    }

    return tx.project.update({ where: { id }, data: toPrismaData(input, slug), include: projectInclude })
  })

  revalidateProjectPages()

  return project
}

/** Удаляет проект. Возвращает false, если проекта с таким id уже нет. */
export async function deleteProject(id: string): Promise<boolean> {
  const existing = await prisma.project.findUnique({ where: { id }, select: { slug: true } })

  if (!existing) {
    return false
  }

  const { count } = await prisma.project.deleteMany({ where: { id } })

  if (count === 0) {
    return false
  }

  revalidateProjectPages()

  return true
}
