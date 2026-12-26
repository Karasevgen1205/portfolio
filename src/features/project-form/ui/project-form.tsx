'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import type { LanguageItem } from '@/entities/language'
import { CATEGORY_LABELS, PROJECT_CATEGORIES } from '@/entities/project'
import { initialActionState } from '@/shared/lib/action-state'
import { cn } from '@/shared/lib/cn'
import { FormField } from '@/shared/ui/form-field'
import { saveProjectAction } from '../api/save-project-action'
import type { ProjectFormDefaults } from '../model/project-form-defaults'

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent'

type ProjectFormProps = {
  /** Языки из БД — по ним строятся табы с переводимыми полями. */
  languages: LanguageItem[]
  defaults?: ProjectFormDefaults
}

/**
 * Форма проекта для админки (создание и редактирование).
 * Языконезависимые поля — в карточке «Основное», переводимые (title, summary,
 * architectureDetails) — на табах по языкам. Все панели табов остаются в DOM
 * (скрываются через hidden), поэтому FormData всегда содержит тексты всех языков.
 * Отправляется через Server Action saveProjectAction; ошибки валидации приходят из zod
 * с вложенными ключами вида translations.en.title.
 */
export function ProjectForm({ languages, defaults }: ProjectFormProps) {
  const [state, formAction, pending] = useActionState(saveProjectAction, initialActionState)
  const errors = state.fieldErrors ?? {}
  const errorFor = (name: string): string | undefined => errors[name]?.[0]
  const isEdit = Boolean(defaults)
  const defaultLocale = languages.find((language) => language.isDefault)?.code ?? languages[0]?.code ?? ''
  const [activeLocale, setActiveLocale] = useState(defaultLocale)

  const hasLocaleErrors = (code: string): boolean =>
    Object.keys(errors).some((key) => key.startsWith(`translations.${code}.`))

  return (
    <form action={formAction} noValidate className="mt-8 space-y-6">
      {defaults ? <input type="hidden" name="id" value={defaults.id} /> : null}

      <div className="rounded-xl border border-line bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Основное</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <FormField
            id="slug"
            label="Slug (URL)"
            error={errorFor('slug')}
            hint="Латиница в нижнем регистре и дефисы. Пусто — сгенерируем из названия на языке по умолчанию."
          >
            <input
              id="slug"
              name="slug"
              type="text"
              defaultValue={defaults?.slug}
              placeholder="ai-knowledge-assistant"
              className={inputClass}
            />
          </FormField>

          <FormField id="category" label="Направление" error={errorFor('category')}>
            <select
              id="category"
              name="category"
              defaultValue={defaults?.category ?? 'FULLSTACK'}
              className={inputClass}
            >
              {PROJECT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="order"
            label="Порядок вывода"
            error={errorFor('order')}
            hint="Меньше — выше в списке. Закреплённые (featured) всегда сверху."
          >
            <input
              id="order"
              name="order"
              type="number"
              min={0}
              max={9999}
              defaultValue={defaults?.order ?? 0}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="techStack"
            label="Стек"
            error={errorFor('techStack')}
            hint="Через запятую: Next.js, TypeScript, PostgreSQL, pgvector. Названия технологий не переводятся."
          >
            <textarea
              id="techStack"
              name="techStack"
              rows={2}
              required
              defaultValue={defaults?.techStack}
              placeholder="Next.js, TypeScript, PostgreSQL"
              className={inputClass}
            />
          </FormField>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Тексты по языкам</h2>
        <p className="mt-2 text-xs text-muted">
          Название и краткое описание обязательны для языка по умолчанию. Остальные языки можно
          оставить пустыми — тогда на сайте покажется текст языка по умолчанию.
        </p>

        <div role="tablist" aria-label="Языки проекта" className="mt-4 flex flex-wrap gap-2">
          {languages.map((language) => {
            const isActive = language.code === activeLocale

            return (
              <button
                key={language.code}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveLocale(language.code)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors',
                  isActive
                    ? 'border-accent bg-accent/10 font-medium text-accent'
                    : 'border-line bg-surface text-muted hover:text-fg',
                )}
              >
                <span className="font-mono text-[11px] uppercase">{language.code}</span>
                {language.name}
                {language.isDefault ? <span className="text-[11px] text-muted">· основной</span> : null}
                {hasLocaleErrors(language.code) ? (
                  <span className="text-red-500" aria-label="есть ошибки">
                    •
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {languages.map((language) => {
          const isActive = language.code === activeLocale
          const values = defaults?.translations[language.code]
          const prefix = `translations.${language.code}`

          return (
            <div key={language.code} role="tabpanel" hidden={!isActive} className="mt-5 grid gap-5">
              <FormField
                id={`${prefix}-title`}
                label={`Название (${language.code})`}
                error={errorFor(`${prefix}.title`)}
              >
                <input
                  id={`${prefix}-title`}
                  name={`${prefix}.title`}
                  type="text"
                  defaultValue={values?.title}
                  placeholder="AI-ассистент по внутренней базе знаний"
                  className={inputClass}
                />
              </FormField>

              <FormField
                id={`${prefix}-summary`}
                label={`Краткое описание (${language.code})`}
                error={errorFor(`${prefix}.summary`)}
              >
                <textarea
                  id={`${prefix}-summary`}
                  name={`${prefix}.summary`}
                  rows={3}
                  defaultValue={values?.summary}
                  placeholder="1–2 предложения: какую задачу решает проект и чем интересен технически."
                  className={inputClass}
                />
              </FormField>

              <FormField
                id={`${prefix}-architectureDetails`}
                label={`Описание архитектуры (${language.code})`}
                error={errorFor(`${prefix}.architectureDetails`)}
                hint="Что за система, из каких компонентов состоит, какие решения и компромиссы. Переносы строк сохраняются."
              >
                <textarea
                  id={`${prefix}-architectureDetails`}
                  name={`${prefix}.architectureDetails`}
                  rows={10}
                  defaultValue={values?.architectureDetails}
                  placeholder={'Например:\n• Монорепозиторий: Next.js (App Router) + отдельный воркер на Node.js\n• PostgreSQL + pgvector для гибридного поиска по документации\n• Стриминг ответов через SSE, кэш ответов в Redis'}
                  className={inputClass}
                />
              </FormField>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border border-line bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Ссылки и публикация</h2>

        <div className="mt-5 grid gap-5">
          <div className="grid gap-5 sm:grid-cols-3">
            <FormField id="demoUrl" label="Демо (URL)" error={errorFor('demoUrl')}>
              <input
                id="demoUrl"
                name="demoUrl"
                type="url"
                defaultValue={defaults?.demoUrl}
                placeholder="https://demo.example.com"
                className={inputClass}
              />
            </FormField>

            <FormField id="repoUrl" label="Репозиторий (URL)" error={errorFor('repoUrl')}>
              <input
                id="repoUrl"
                name="repoUrl"
                type="url"
                defaultValue={defaults?.repoUrl}
                placeholder="https://github.com/…"
                className={inputClass}
              />
            </FormField>

            <FormField id="imageUrl" label="Обложка (URL)" error={errorFor('imageUrl')}>
              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                defaultValue={defaults?.imageUrl}
                placeholder="https://…/cover.png"
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-muted px-4 py-3">
            <input
              id="featured"
              name="featured"
              type="checkbox"
              defaultChecked={defaults?.featured ?? false}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <label htmlFor="featured" className="text-sm">
              Закрепить проект <span className="text-muted">(выводится первым с отметкой ★)</span>
            </label>
          </div>
        </div>
      </div>

      {state.status === 'error' && state.message ? (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {state.message}
          {errors._form?.[0] ? ` ${errors._form[0]}` : null}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? 'Сохраняем…' : isEdit ? 'Сохранить изменения' : 'Создать проект'}
        </button>

        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted"
        >
          Отмена
        </Link>
      </div>
    </form>
  )
}
