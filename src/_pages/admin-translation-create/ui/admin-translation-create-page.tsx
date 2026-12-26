import Link from 'next/link'
import { getLocaleConfig, listLanguages } from '@/entities/language/api'
import { TranslationKeyForm } from '@/features/translation-manage'

/** Страница создания ключа локализации: имя ключа, подсказка и переводы для всех языков. */
export async function AdminTranslationCreatePage() {
  const [languages, { defaultLocale }] = await Promise.all([listLanguages(), getLocaleConfig()])

  return (
    <div>
      <Link
        href="/admin/translations"
        className="font-mono text-xs text-muted transition-colors hover:text-accent"
      >
        ← К языкам и переводам
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Новый ключ локализации</h1>
      <p className="mt-1.5 text-sm text-muted">
        Ключ в формате namespace.element. Переводы можно заполнить сразу для всех языков — позже
        их можно изменить в любой момент.
      </p>

      <TranslationKeyForm languages={languages} defaultLocale={defaultLocale} />
    </div>
  )
}
