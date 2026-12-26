'use server'

import { redirect } from 'next/navigation'
import { getLocaleConfig, listLanguages } from '@/entities/language/api'
import { getSession } from '@/entities/session/api'
import {
  createTranslationKey,
  deleteTranslationKey,
  isTranslationKeyTaken,
  updateTranslationKey,
} from '@/entities/translation/api'
import type { TranslationValues } from '@/entities/translation'
import type { ActionState } from '@/shared/lib/action-state'
import { toFieldErrors } from '@/shared/lib/zod'
import { createTranslationKeyFormSchema } from '../model/translation-form-schema'

const TRANSLATIONS_PAGE = '/admin/translations'

function formValue(formData: FormData, key: string): string {
  const value = formData.get(key)

  return typeof value === 'string' ? value : ''
}

/** Значения переводов приходят полями values.<locale>. */
function collectValues(formData: FormData, locales: string[]): TranslationValues {
  return Object.fromEntries(locales.map((locale) => [locale, formValue(formData, `values.${locale}`)]))
}

function toPage(notice: string): never {
  redirect(`${TRANSLATIONS_PAGE}?notice=${notice}`)
}

/** Создание нового ключа локализации с переводами для всех языков из БД. */
export async function createTranslationKeyAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await getSession())) {
    return { status: 'error', message: 'Сессия истекла. Войдите заново.' }
  }

  const [{ defaultLocale }, languages] = await Promise.all([getLocaleConfig(), listLanguages()])
  const parsed = createTranslationKeyFormSchema(defaultLocale).safeParse({
    key: formValue(formData, 'key'),
    description: formValue(formData, 'description'),
    values: collectValues(
      formData,
      languages.map((language) => language.code),
    ),
  })

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Проверьте поля ключа',
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  try {
    if (await isTranslationKeyTaken(parsed.data.key)) {
      return {
        status: 'error',
        message: `Ключ «${parsed.data.key}» уже существует`,
        fieldErrors: { key: ['Такой ключ уже есть'] },
      }
    }

    await createTranslationKey({
      key: parsed.data.key,
      description: parsed.data.description ?? null,
      values: parsed.data.values,
    })
  } catch (error) {
    console.error('[createTranslationKeyAction]', error)

    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Не удалось создать ключ',
    }
  }

  toPage('key-created')
}

/**
 * Обновление ключа: переименование (связи по всем языкам сохраняются),
 * подсказка и переводы.
 */
export async function updateTranslationKeyAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await getSession())) {
    return { status: 'error', message: 'Сессия истекла. Войдите заново.' }
  }

  const [{ defaultLocale }, languages] = await Promise.all([getLocaleConfig(), listLanguages()])
  const currentKey = formValue(formData, 'currentKey')
  const parsed = createTranslationKeyFormSchema(defaultLocale).safeParse({
    key: formValue(formData, 'key'),
    description: formValue(formData, 'description'),
    values: collectValues(
      formData,
      languages.map((language) => language.code),
    ),
  })

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Проверьте поля ключа',
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  try {
    if (parsed.data.key !== currentKey && (await isTranslationKeyTaken(parsed.data.key, currentKey))) {
      return {
        status: 'error',
        message: `Ключ «${parsed.data.key}» уже существует`,
        fieldErrors: { key: ['Такой ключ уже есть'] },
      }
    }

    const updated = await updateTranslationKey({
      currentKey,
      key: parsed.data.key,
      description: parsed.data.description ?? null,
      values: parsed.data.values,
    })

    if (!updated) {
      return { status: 'error', message: 'Ключ не найден — возможно, он уже удалён.' }
    }
  } catch (error) {
    console.error('[updateTranslationKeyAction]', error)

    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Не удалось сохранить ключ',
    }
  }

  toPage('key-updated')
}

/** Удаление ключа вместе со всеми переводами по всем языкам. */
export async function deleteTranslationKeyAction(formData: FormData): Promise<void> {
  if (!(await getSession())) {
    redirect('/login')
  }

  let deleted = false

  try {
    deleted = await deleteTranslationKey(formValue(formData, 'key'))
  } catch (error) {
    console.error('[deleteTranslationKeyAction]', error)
  }

  toPage(deleted ? 'key-deleted' : 'error')
}
