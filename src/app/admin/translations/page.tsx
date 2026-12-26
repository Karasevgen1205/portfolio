import type { Metadata } from 'next'
import { AdminTranslationsPage } from '@/_pages/admin-translations'

export const metadata: Metadata = {
  title: 'Языки и переводы',
  robots: { index: false, follow: false },
}

type TranslationsRouteProps = {
  searchParams: Promise<{ notice?: string; q?: string; missing?: string }>
}

export default async function TranslationsRoute({ searchParams }: TranslationsRouteProps) {
  const { notice, q, missing } = await searchParams

  return <AdminTranslationsPage notice={notice} query={q} missing={missing} />
}
