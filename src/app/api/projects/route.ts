import { NextResponse, type NextRequest } from 'next/server'
import { getLocaleConfig } from '@/entities/language/api'
import { PROJECT_CATEGORIES, isProjectCategory } from '@/entities/project'
import { createProject, listProjects, toProjectCardData } from '@/entities/project/api'
import { projectApiSchema, withLegacyProjectPayload } from '@/entities/project/model'
import { getSession } from '@/entities/session/api'
import { toFieldErrors } from '@/shared/lib/zod'

/** Ответы всегда читают актуальные данные из БД — не кэшируем и не пререндерим на этапе сборки. */
export const dynamic = 'force-dynamic'

/**
 * GET /api/projects?category=AI&locale=en — публичный список проектов.
 * Тексты проектов отдаются на языке из ?locale= (по умолчанию — язык сайта по умолчанию)
 * с фоллбэком на язык по умолчанию.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const categoryParam = searchParams.get('category')
  const { defaultLocale } = await getLocaleConfig()
  const locale = searchParams.get('locale') ?? defaultLocale
  const projects = await listProjects()
  const toResponse = (project: (typeof projects)[number]) => ({
    ...toProjectCardData(project, locale, defaultLocale),
    locale,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  })

  if (!categoryParam) {
    return NextResponse.json({ data: projects.map(toResponse) })
  }

  const normalized = categoryParam.trim().toUpperCase()

  if (!isProjectCategory(normalized)) {
    return NextResponse.json(
      { error: 'Неизвестное направление проекта', allowed: PROJECT_CATEGORIES },
      { status: 400 },
    )
  }

  return NextResponse.json({
    data: projects.filter((project) => project.category === normalized).map(toResponse),
  })
}

/** POST /api/projects — создание проекта (только для администратора). */
export async function POST(request: NextRequest) {
  const session = await getSession()

  if (!session) {
    return NextResponse.json({ error: 'Требуется авторизация администратора' }, { status: 401 })
  }

  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON-тело запроса' }, { status: 400 })
  }

  const { defaultLocale } = await getLocaleConfig()
  const parsed = projectApiSchema.safeParse(withLegacyProjectPayload(payload, defaultLocale))

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Проверьте поля проекта', fieldErrors: toFieldErrors(parsed.error) },
      { status: 422 },
    )
  }

  try {
    const project = await createProject(parsed.data, defaultLocale)

    return NextResponse.json(
      {
        data: {
          ...toProjectCardData(project, defaultLocale, defaultLocale),
          translations: project.translations.map((translation) => translation.locale),
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('[POST /api/projects]', error)

    return NextResponse.json({ error: 'Не удалось создать проект' }, { status: 500 })
  }
}
