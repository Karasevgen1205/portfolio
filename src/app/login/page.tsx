import type { Metadata } from 'next'
import { LoginPage } from '@/_pages/login'

export const metadata: Metadata = {
  title: 'Вход в админ-панель',
  robots: { index: false, follow: false },
}

export default async function LoginRoute({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams

  return <LoginPage next={next} />
}
