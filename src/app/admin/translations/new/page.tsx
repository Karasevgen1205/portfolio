import type { Metadata } from 'next'
import { AdminTranslationCreatePage } from '@/_pages/admin-translation-create'

export const metadata: Metadata = {
  title: 'Новый ключ локализации',
  robots: { index: false, follow: false },
}

export default function NewTranslationRoute() {
  return <AdminTranslationCreatePage />
}
