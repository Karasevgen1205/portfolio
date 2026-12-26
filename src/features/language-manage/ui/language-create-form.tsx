'use client'

import { useActionState } from 'react'
import { initialActionState } from '@/shared/lib/action-state'
import { FormField } from '@/shared/ui/form-field'
import { createLanguageAction } from '../api/language-actions'

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent'

/**
 * Форма «Добавить язык» в админке.
 * Новый язык сразу активен и получает пустые записи переводов по всем существующим ключам.
 */
export function LanguageCreateForm() {
  const [state, formAction, pending] = useActionState(createLanguageAction, initialActionState)
  const errors = state.fieldErrors ?? {}
  const errorFor = (name: string): string | undefined => errors[name]?.[0]

  return (
    <form action={formAction} noValidate className="mt-5 grid gap-4 sm:grid-cols-4">
      <FormField id="language-code" label="Код языка" error={errorFor('code')} hint="ISO 639-1: de, fr, es">
        <input id="language-code" name="code" type="text" placeholder="de" className={inputClass} />
      </FormField>

      <FormField id="language-name" label="Название" error={errorFor('name')} hint="Как язык подписан в переключателе">
        <input id="language-name" name="name" type="text" placeholder="Deutsch" className={inputClass} />
      </FormField>

      <FormField
        id="language-resume"
        label="Резюме (PDF)"
        error={errorFor('resumeUrl')}
        hint="Путь от корня сайта: /resume-de.pdf"
      >
        <input id="language-resume" name="resumeUrl" type="text" placeholder="/resume-de.pdf" className={inputClass} />
      </FormField>

      <div className="flex items-end">
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? 'Добавляем…' : 'Добавить язык'}
        </button>
      </div>

      {state.status === 'error' && state.message ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500 sm:col-span-4"
        >
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
