import Link from 'next/link'
import { LogoutButton } from '@/features/logout'
import { ThemeToggle } from '@/features/theme-toggle'

/**
 * Каркас админ-раздела: шапка с навигацией, почтой администратора,
 * переключателем темы и кнопкой выхода.
 */
export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Link href="/admin" className="font-mono text-sm font-medium">
              /admin
            </Link>
            <Link href="/admin/translations" className="text-sm text-muted transition-colors hover:text-fg">
              Языки и переводы
            </Link>
            <Link href="/" className="text-sm text-muted transition-colors hover:text-fg">
              ← на сайт
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs text-muted sm:inline">{email}</span>
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="container-page flex-1 py-10">{children}</main>
    </div>
  )
}
