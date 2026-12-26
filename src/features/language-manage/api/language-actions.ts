'use server'

import { redirect } from 'next/navigation'
import {
  createLanguage,
  listLanguages,
  setDefaultLanguage,
  setLanguageActive,
  updateLanguage,
} from '@/entities/language/api'
import { languageCreateSchema, languageUpdateSchema } from '@/entities/language/model/schema'
import { getSession } from '@/entities/session/api'
import type { ActionState } from '@/shared/lib/action-state'
import { normalizeLocaleCode } from '@/shared/lib/locale'
import { toFieldErrors } from '@/shared/lib/zod'

const TRANSLATIONS_PAGE = '/admin/translations'

function formValue(formData: FormData, key: string): string {
  const value = formData.get(key)

  return typeof value === 'string' ? value : ''
}

function toPage(notice: string): never {
  redirect(`${TRANSLATIONS_PAGE}?notice=${notice}`)
}

/** Добавление языка: код, название и ссылка на резюме. */
export async function createLanguageAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await getSession())) {
    return { status: 'error', message: 'Сессия истекла. Войдите заново.' }
  }

  const parsed = languageCreateSchema.safeParse({
    code: normalizeLocaleCode(formValue(formData, 'code')),
    name: formValue(formData, 'name'),
    resumeUrl: formValue(formData, 'resumeUrl'),
  })

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Проверьте поля языка',
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  try {
    const languages = await listLanguages()

    if (languages.some((language) => language.code === parsed.data.code)) {
      return {
        status: 'error',
        message: `Язык «${parsed.data.code}» уже добавлен`,
        fieldErrors: { code: ['Такой язык уже есть'] },
      }
    }

    await createLanguage(parsed.data)
  } catch (error) {
    console.error('[createLanguageAction]', error)

    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Не удалось добавить язык',
    }
  }

  toPage('language-created')
}

/** Сохранение названия и ссылки на резюме у существующего языка. */
export async function updateLanguageAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await getSession())) {
    return { status: 'error', message: 'Сессия истекла. Войдите заново.' }
  }

  const parsed = languageUpdateSchema.safeParse({
    code: normalizeLocaleCode(formValue(formData, 'code')),
    name: formValue(formData, 'name'),
    resumeUrl: formValue(formData, 'resumeUrl'),
  })

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Проверьте поля языка',
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  try {
    const updated = await updateLanguage(parsed.data)

    if (!updated) {
      return { status: 'error', message: 'Язык не найден — возможно, он уже удалён.' }
    }
  } catch (error) {
    console.error('[updateLanguageAction]', error)

    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Не удалось сохранить язык',
    }
  }

  toPage('language-updated')
}

/** Включение/выключение языка на сайте. */
export async function toggleLanguageActiveAction(formData: FormData): Promise<void> {
  if (!(await getSession())) {
    redirect('/login')
  }

  const code = formValue(formData, 'code')
  const nextActive = formValue(formData, 'nextActive') === 'true'

  try {
    await setLanguageActive(code, nextActive)
  } catch (error) {
    console.error('[toggleLanguageActiveAction]', error)
    toPage('error')
  }

  toPage('language-toggled')
}

/** Назначение языка по умолчанию (флаг снимается с остальных в одной транзакции). */
export async function setDefaultLanguageAction(formData: FormData): Promise<void> {
  if (!(await getSession())) {
    redirect('/login')
  }

  try {
    const updated = await setDefaultLanguage(formValue(formData, 'code'))

    if (!updated) {
      toPage('error')
    }
  } catch (error) {
    console.error('[setDefaultLanguageAction]', error)
    toPage('error')
  }

  toPage('language-default')
}
