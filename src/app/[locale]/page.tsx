import { HomePage } from '@/_pages/home'

/**
 * Главная страница портфолио: /{locale}. Контент читается из БД на каждый запрос
 * (см. `dynamic = 'force-dynamic'` в root layout).
 */
export default async function HomeRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params

  return <HomePage locale={locale} />
}
