import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AdminTranslationEditPage } from '@/_pages/admin-translation-edit'

export const metadata: Metadata = {
  title: 'Редактирование ключа',
  robots: { index: false, follow: false },
}

type EditTranslationRouteProps = {
  searchParams: Promise<{ key?: string | string[] }>
}

export default async function EditTranslationRoute({ searchParams }: EditTranslationRouteProps) {
  const { key } = await searchParams
  const keyName = Array.isArray(key) ? key[0] : key

  if (!keyName) {
    notFound()
  }

  return <AdminTranslationEditPage keyName={keyName} />
}
