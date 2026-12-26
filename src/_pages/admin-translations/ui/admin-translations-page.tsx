import Link from 'next/link'
import { getLocaleConfig, listLanguages } from '@/entities/language/api'
import { listTranslationKeyRows } from '@/entities/translation/api'
import {
  LanguageCreateForm,
  LanguageRowForm,
  setDefaultLanguageAction,
  toggleLanguageActiveAction,
} from '@/features/language-manage'
import { DeleteTranslationKeyButton } from '@/features/translation-manage'
import { resolveTranslationNotice } from '../model/notices'

const inputClass =
  'rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent'

type AdminTranslationsPageProps = {
  notice?: string | string[]
  query?: string | string[]
  missing?: string | string[]
}

function firstValue(value: string | string[] | undefined): string {
  const found = Array.isArray(value) ? value[0] : value

  return found ?? ''
}

/**
 * Раздел /admin/translations: управление языками сайта и CRUD ключей локализации.
 * Поиск и фильтр «только непереведённые» работают через query-параметры (без JS).
 */
export async function AdminTranslationsPage({ notice, query, missing }: AdminTranslationsPageProps) {
  const [languages, rows, { defaultLocale }] = await Promise.all([
    listLanguages(),
    listTranslationKeyRows(),
    getLocaleConfig(),
  ])

  const noticeData = resolveTranslationNotice(notice)
  const search = firstValue(query).trim()
  const onlyMissing = firstValue(missing) === '1'
  const activeLanguages = languages.filter((language) => language.isActive)
  const missingCount = (values: Record<string, string>): number =>
    activeLanguages.filter((language) => (values[language.code] ?? '').trim().length === 0).length

  const filteredRows = rows.filter((row) => {
    if (onlyMissing && missingCount(row.values) === 0) {
      return false
    }

    if (search.length === 0) {
      return true
    }

    const haystack = [row.key, row.description ?? '', ...Object.values(row.values)].join(' ').toLowerCase()

    return haystack.includes(search.toLowerCase())
  })

  const untranslatedKeys = rows.filter((row) => missingCount(row.values) > 0).length
  const hasFilters = search.length > 0 || onlyMissing

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Translations</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Языки и переводы</h1>
          <p className="mt-1.5 text-sm text-muted">
            Языков: <span className="font-mono text-fg">{languages.length}</span> · ключей:{' '}
            <span className="font-mono text-fg">{rows.length}</span> · с пропусками:{' '}
            <span className="font-mono text-fg">{untranslatedKeys}</span>
          </p>
        </div>

        <Link
          href="/admin/translations/new"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90"
        >
          + Добавить ключ
        </Link>
      </div>

      {noticeData ? (
        <p
          role="status"
          className={
            noticeData.tone === 'error'
              ? 'mt-6 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500'
              : 'mt-6 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent'
          }
        >
          {noticeData.text}
        </p>
      ) : null}

      <section className="mt-8 rounded-xl border border-line bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Языки сайта</h2>
        <p className="mt-2 text-xs text-muted">
          Активные языки доступны по адресам /&lt;code&gt;/… и показываются в переключателе в шапке.
          Язык по умолчанию используется для фоллбэков переводов и резюме.
        </p>

        <div className="mt-5 space-y-4">
          {languages.map((language) => (
            <div key={language.code} className="rounded-lg border border-line bg-surface-muted/40 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-xs uppercase">
                  {language.code}
                </span>
                {language.isDefault ? (
                  <span className="rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[11px] uppercase text-accent">
                    по умолчанию
                  </span>
                ) : null}
                <span
                  className={
                    language.isActive
                      ? 'font-mono text-[11px] uppercase text-muted'
                      : 'font-mono text-[11px] uppercase text-red-500'
                  }
                >
                  {language.isActive ? 'активен' : 'выключен'}
                </span>
              </div>

              <div className="mt-3">
                <LanguageRowForm language={language} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <form action={toggleLanguageActiveAction}>
                  <input type="hidden" name="code" value={language.code} />
                  <input type="hidden" name="nextActive" value={language.isActive ? 'false' : 'true'} />
                  <button
                    type="submit"
                    disabled={language.isDefault && language.isActive}
                    title={
                      language.isDefault && language.isActive
                        ? 'Язык по умолчанию нельзя выключить'
                        : undefined
                    }
                    className="rounded-md border border-line px-2.5 py-1 text-xs transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {language.isActive ? 'Выключить на сайте' : 'Включить на сайте'}
                  </button>
                </form>

                {language.isDefault ? null : (
                  <form action={setDefaultLanguageAction}>
                    <input type="hidden" name="code" value={language.code} />
                    <button
                      type="submit"
                      className="rounded-md border border-line px-2.5 py-1 text-xs transition-colors hover:bg-surface-muted"
                    >
                      Сделать основным
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Добавить язык</h3>
          <LanguageCreateForm />
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Ключи локализации</h2>
            <p className="mt-2 text-xs text-muted">
              Значения пустых ячеек подставляются из языка по умолчанию ({defaultLocale}).
            </p>
          </div>

          <form method="get" action="/admin/translations" className="flex flex-wrap items-end gap-2">
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Поиск по ключу или тексту"
              aria-label="Поиск по ключу или тексту перевода"
              className={inputClass}
            />
            <label className="flex items-center gap-2 py-2 text-xs text-muted">
              <input
                type="checkbox"
                name="missing"
                value="1"
                defaultChecked={onlyMissing}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Только непереведённые
            </label>
            <button
              type="submit"
              className="rounded-lg border border-line px-3 py-2 text-xs transition-colors hover:bg-surface-muted"
            >
              Найти
            </button>
            {hasFilters ? (
              <Link href="/admin/translations" className="px-2 py-2 text-xs text-muted hover:text-fg">
                Сбросить
              </Link>
            ) : null}
          </form>
        </div>

        {filteredRows.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-line p-8 text-center text-sm text-muted">
            {hasFilters
              ? 'По выбранным условиям ключей нет. Измените поиск или сбросьте фильтр.'
              : 'Ключей пока нет. Добавьте первый ключ локализации.'}
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-xs uppercase tracking-wider text-muted">
                  <th className="px-3 py-2 font-medium">Ключ</th>
                  {languages.map((language) => (
                    <th key={language.code} className="px-3 py-2 font-medium">
                      {language.code}
                      {language.isActive ? '' : ' (выкл.)'}
                    </th>
                  ))}
                  <th className="px-3 py-2 text-right font-medium">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr key={row.key} className="border-b border-line align-top last:border-b-0">
                    <td className="px-3 py-3">
                      <p className="font-mono text-xs">{row.key}</p>
                      {row.description ? (
                        <p className="mt-1 max-w-[240px] text-[11px] leading-snug text-muted">
                          {row.description}
                        </p>
                      ) : null}
                    </td>

                    {languages.map((language) => {
                      const value = row.values[language.code] ?? ''

                      return (
                        <td key={language.code} className="max-w-[260px] px-3 py-3">
                          {value.trim().length === 0 ? (
                            <span className="font-mono text-[11px] text-muted/70">— не заполнено</span>
                          ) : (
                            <p className="text-xs text-fg/90">{value}</p>
                          )}
                        </td>
                      )
                    })}

                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link
                          href={`/admin/translations/edit?key=${encodeURIComponent(row.key)}`}
                          className="rounded-md border border-line px-2.5 py-1 text-xs transition-colors hover:bg-surface-muted"
                        >
                          Изменить
                        </Link>
                        <DeleteTranslationKeyButton keyName={row.key} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
