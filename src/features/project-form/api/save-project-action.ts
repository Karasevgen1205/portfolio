'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getLocaleConfig, listActiveLanguages } from '@/entities/language/api'
import { createProject, updateProject } from '@/entities/project/api'
import { projectIdSchema } from '@/entities/project/model'
import { getSession } from '@/entities/session/api'
import type { ActionState } from '@/shared/lib/action-state'
import { toFieldErrors } from '@/shared/lib/zod'
import { createProjectFormSchema } from '../model/project-form-schema'

function formValue(formData: FormData, key: string): string {
  const value = formData.get(key)

  return typeof value === 'string' ? value : ''
}

/** Собирает тексты всех активных языков из полей вида translations.<locale>.title. */
function collectTranslations(
  formData: FormData,
  locales: string[],
): Record<string, { title: string; summary: string; architectureDetails: string }> {
  return Object.fromEntries(
    locales.map((locale) => [
      locale,
      {
        title: formValue(formData, `translations.${locale}.title`),
        summary: formValue(formData, `translations.${locale}.summary`),
        architectureDetails: formValue(formData, `translations.${locale}.architectureDetails`),
      },
    ]),
  )
}

/**
 * Создание или обновление проекта из формы админки.
 * Если в форме есть скрытое поле id — обновляем существующий проект.
 * Тексты приходят по табам языков: translations.<locale>.title / summary / architectureDetails.
 */
export async function saveProjectAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession()

  if (!session) {
    return { status: 'error', message: 'Сессия истекла. Войдите заново.' }
  }

  const [{ defaultLocale }, languages] = await Promise.all([getLocaleConfig(), listActiveLanguages()])
  const locales = languages.map((language) => language.code)

  const parsed = createProjectFormSchema(defaultLocale).safeParse({
    slug: formValue(formData, 'slug'),
    category: formValue(formData, 'category'),
    techStack: formValue(formData, 'techStack'),
    imageUrl: formValue(formData, 'imageUrl'),
    demoUrl: formValue(formData, 'demoUrl'),
    repoUrl: formValue(formData, 'repoUrl'),
    featured: formData.get('featured') ?? '',
    order: formValue(formData, 'order'),
    translations: collectTranslations(formData, locales),
  })

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Проверьте выделенные поля',
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  const idValue = formValue(formData, 'id')
  let notice: 'created' | 'updated' = 'created'

  try {
    if (idValue.length > 0) {
      // Пустые языки (кроме основного) удаляем: на сайте включится фоллбэк на язык по умолчанию.
      const clearLocales = locales.filter(
        (locale) => locale !== defaultLocale && !(locale in parsed.data.translations),
      )
      const updated = await updateProject(projectIdSchema.parse(idValue), parsed.data, defaultLocale, {
        clearLocales,
      })

      if (!updated) {
        return { status: 'error', message: 'Проект не найден — возможно, он уже удалён.' }
      }

      notice = 'updated'
    } else {
      await createProject(parsed.data, defaultLocale)
    }
  } catch (error) {
    console.error('[saveProjectAction]', error)

    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Не удалось сохранить проект',
    }
  }

  revalidatePath('/admin')
  redirect(`/admin?notice=${notice}`)
}
