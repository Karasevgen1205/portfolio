import type { Metadata } from 'next'
import { requireSession } from '@/entities/session/api'
import { AdminShell } from '@/widgets/admin-shell'

export const metadata: Metadata = {
  title: 'Админ-панель',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Дублирующая проверка (в дополнение к proxy.ts): админка недоступна без сессии.
  const session = await requireSession()

  return <AdminShell email={session.email}>{children}</AdminShell>
}
