'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import type { LanguageItem } from '@/entities/language'
import type { TranslationKeyRow } from '@/entities/translation'
import { initialActionState } from '@/shared/lib/action-state'
import { FormField } from '@/shared/ui/form-field'
import { createTranslationKeyAction, updateTranslationKeyAction } from '../api/translation-actions'

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent'

type TranslationKeyFormProps = {
  languages: LanguageItem[]
  defaultLocale: string
  /** Заполнено — режим редактирования существующего ключа. */
  initial?: TranslationKeyRow
}

/**
 * Форма ключа локализации: имя ключа, подсказка и переводы для всех языков из БД.
 * В режиме редактирования доступно переименование ключа (связи по языкам сохраняются).
 */
export function TranslationKeyForm({ languages, defaultLocale, initial }: TranslationKeyFormProps) {
  const isEdit = Boolean(initial)
  const [state, formAction, pending] = useActionState(
    isEdit ? updateTranslationKeyAction : createTranslationKeyAction,
    initialActionState,
  )
  const errors = state.fieldErrors ?? {}
  const errorFor = (name: string): string | undefined => errors[name]?.[0]

  return (
    <form action={formAction} noValidate className="mt-8 space-y-6">
      {initial ? <input type="hidden" name="currentKey" value={initial.key} /> : null}

      <div className="rounded-xl border border-line bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Ключ</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <FormField
            id="translation-key"
            label="Ключ"
            error={errorFor('key')}
            hint="Формат namespace.element: hero.title, nav.projects, skills.ai.rag.note"
          >
            <input
              id="translation-key"
              name="key"
              type="text"
              required
              defaultValue={initial?.key}
              placeholder="hero.title"
              className={`${inputClass} font-mono`}
            />
          </FormField>

          <FormField
            id="translation-description"
            label="Описание (для администратора)"
            error={errorFor('description')}
            hint="Где используется ключ — видно только в админке."
          >
            <input
              id="translation-description"
              name="description"
              type="text"
              defaultValue={initial?.description ?? ''}
              placeholder="Заголовок первого экрана"
              className={inputClass}
            />
          </FormField>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Переводы</h2>
        <p className="mt-2 text-xs text-muted">
          Обязателен только перевод языка по умолчанию ({defaultLocale}). Пустые значения
          показываются на сайте как текст языка по умолчанию.
        </p>

        <div className="mt-5 grid gap-5">
          {languages.map((language) => (
            <FormField
              key={language.code}
              id={`translation-value-${language.code}`}
              label={`${language.name} (${language.code})${language.isDefault ? ' · основной' : ''}`}
              error={errorFor(`values.${language.code}`)}
            >
              <textarea
                id={`translation-value-${language.code}`}
                name={`values.${language.code}`}
                rows={2}
                defaultValue={initial?.values[language.code] ?? ''}
                placeholder={language.isDefault ? 'Текст на языке по умолчанию' : 'Можно оставить пустым'}
                className={inputClass}
              />
            </FormField>
          ))}
        </div>
      </div>

      {state.status === 'error' && state.message ? (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? 'Сохраняем…' : isEdit ? 'Сохранить ключ' : 'Создать ключ'}
        </button>

        <Link
          href="/admin/translations"
          className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted"
        >
          Отмена
        </Link>
      </div>
    </form>
  )
}
