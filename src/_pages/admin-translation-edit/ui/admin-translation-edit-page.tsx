import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getLocaleConfig, listLanguages } from '@/entities/language/api'
import { getTranslationKeyRow } from '@/entities/translation/api'
import { DeleteTranslationKeyButton, TranslationKeyForm } from '@/features/translation-manage'

/** Страница редактирования ключа локализации (переименование, подсказка, переводы). */
export async function AdminTranslationEditPage({ keyName }: { keyName: string }) {
  const [row, languages, { defaultLocale }] = await Promise.all([
    getTranslationKeyRow(keyName),
    listLanguages(),
    getLocaleConfig(),
  ])

  if (!row) {
    notFound()
  }

  return (
    <div>
      <Link
        href="/admin/translations"
        className="font-mono text-xs text-muted transition-colors hover:text-accent"
      >
        ← К языкам и переводам
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ключ {row.key}</h1>
          <p className="mt-1.5 text-sm text-muted">
            Переименование ключа сохраняет все связи: переводы по языкам остаются на месте.
          </p>
        </div>

        <DeleteTranslationKeyButton keyName={row.key} />
      </div>

      <TranslationKeyForm languages={languages} defaultLocale={defaultLocale} initial={row} />
    </div>
  )
}
