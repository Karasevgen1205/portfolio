'use client'

import { useActionState } from 'react'
import type { LanguageItem } from '@/entities/language'
import { initialActionState } from '@/shared/lib/action-state'
import { FormField } from '@/shared/ui/form-field'
import { updateLanguageAction } from '../api/language-actions'

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent'

/** Строка языка в админке: название и ссылка на резюме. */
export function LanguageRowForm({ language }: { language: LanguageItem }) {
  const [state, formAction, pending] = useActionState(updateLanguageAction, initialActionState)
  const errors = state.fieldErrors ?? {}
  const errorFor = (name: string): string | undefined => errors[name]?.[0]

  return (
    <form action={formAction} noValidate className="flex flex-wrap items-start gap-3">
      <input type="hidden" name="code" value={language.code} />

      <FormField
        id={`language-${language.code}-name`}
        label="Название"
        error={errorFor('name')}
        className="min-w-[160px] flex-1"
      >
        <input
          id={`language-${language.code}-name`}
          name="name"
          type="text"
          defaultValue={language.name}
          className={inputClass}
        />
      </FormField>

      <FormField
        id={`language-${language.code}-resume`}
        label="Резюме (PDF)"
        error={errorFor('resumeUrl')}
        className="min-w-[200px] flex-1"
      >
        <input
          id={`language-${language.code}-resume`}
          name="resumeUrl"
          type="text"
          defaultValue={language.resumeUrl ?? ''}
          placeholder="/resume-xx.pdf"
          className={inputClass}
        />
      </FormField>

      <div className="flex items-end gap-2 pt-[1.375rem]">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-line px-3 py-2 text-xs transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? 'Сохраняем…' : 'Сохранить'}
        </button>
      </div>

      {state.status === 'error' && state.message ? (
        <p role="alert" className="w-full text-xs text-red-500">
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
