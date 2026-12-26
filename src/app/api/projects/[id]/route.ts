import { NextResponse, type NextRequest } from 'next/server'
import { getLocaleConfig } from '@/entities/language/api'
import { deleteProject, getProjectById, toProjectCardData, updateProject } from '@/entities/project/api'
import { projectApiSchema, projectIdSchema, withLegacyProjectPayload } from '@/entities/project/model'
import { getSession } from '@/entities/session/api'
import { toFieldErrors } from '@/shared/lib/zod'

/** Всегда динамический ответ: данные читаются из БД в момент запроса. */
export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ id: string }> }

async function resolveId(context: RouteContext): Promise<string | null> {
  const { id } = await context.params
  const parsed = projectIdSchema.safeParse(id)

  return parsed.success ? parsed.data : null
}

/** GET /api/projects/:id?locale=en — один проект по идентификатору, тексты на запрошенном языке. */
export async function GET(request: NextRequest, context: RouteContext) {
  const id = await resolveId(context)

  if (!id) {
    return NextResponse.json({ error: 'Некорректный идентификатор проекта' }, { status: 400 })
  }

  const project = await getProjectById(id)

  if (!project) {
    return NextResponse.json({ error: 'Проект не найден' }, { status: 404 })
  }

  const { defaultLocale } = await getLocaleConfig()
  const locale = request.nextUrl.searchParams.get('locale') ?? defaultLocale

  return NextResponse.json({
    data: {
      ...toProjectCardData(project, locale, defaultLocale),
      locale,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    },
  })
}

/**
 * PUT/PATCH /api/projects/:id — полное обновление проекта (только администратор).
 * Тело запроса совпадает с телом POST /api/projects: либо `translations`,
 * либо плоские title/summary/architectureDetails (трактуются как язык по умолчанию).
 */
async function updateHandler(request: NextRequest, context: RouteContext) {
  const session = await getSession()

  if (!session) {
    return NextResponse.json({ error: 'Требуется авторизация администратора' }, { status: 401 })
  }

  const id = await resolveId(context)

  if (!id) {
    return NextResponse.json({ error: 'Некорректный идентификатор проекта' }, { status: 400 })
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
    const project = await updateProject(id, parsed.data, defaultLocale)

    if (!project) {
      return NextResponse.json({ error: 'Проект не найден' }, { status: 404 })
    }

    return NextResponse.json({
      data: {
        ...toProjectCardData(project, defaultLocale, defaultLocale),
        translations: project.translations.map((translation) => translation.locale),
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      },
    })
  } catch (error) {
    console.error('[PATCH /api/projects/:id]', error)

    return NextResponse.json({ error: 'Не удалось обновить проект' }, { status: 500 })
  }
}

export const PUT = updateHandler
export const PATCH = updateHandler

/** DELETE /api/projects/:id — удаление проекта (только администратор). */
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getSession()

  if (!session) {
    return NextResponse.json({ error: 'Требуется авторизация администратора' }, { status: 401 })
  }

  const id = await resolveId(context)

  if (!id) {
    return NextResponse.json({ error: 'Некорректный идентификатор проекта' }, { status: 400 })
  }

  try {
    const deleted = await deleteProject(id)

    if (!deleted) {
      return NextResponse.json({ error: 'Проект не найден' }, { status: 404 })
    }
  } catch (error) {
    console.error('[DELETE /api/projects/:id]', error)

    return NextResponse.json({ error: 'Не удалось удалить проект' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
