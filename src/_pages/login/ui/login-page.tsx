import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSession } from '@/entities/session/api'
import { LoginForm } from '@/features/login'
import { ThemeToggle } from '@/features/theme-toggle'
import { siteConfig } from '@/shared/config/site'
import { resolveNextPath } from '../model/resolve-next-path'

/**
 * Страница входа в админ-панель.
 * Если сессия уже есть — сразу уводим на запрошенный раздел (next).
 */
export async function LoginPage({ next }: { next?: string | string[] }) {
  const nextPath = resolveNextPath(next)
  const session = await getSession()

  if (session) {
    redirect(nextPath)
  }

  const hint =
    process.env.NODE_ENV === 'production' ? null : `Демо-доступ: ${process.env.ADMIN_EMAIL ?? 'admin@portfolio.dev'}`

  return (
    <div className="relative flex min-h-screen flex-col">
      <div
        className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
        aria-hidden="true"
      />

      <header className="container-page relative flex h-16 items-center justify-between">
        <Link href="/" className="font-mono text-sm text-muted transition-colors hover:text-fg">
          ← {siteConfig.name}
        </Link>
        <ThemeToggle />
      </header>

      <main className="relative flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-xl sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Admin</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">Вход в админ-панель</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Управление проектами портфолио: создание, редактирование и публикация кейсов.
          </p>

          <div className="mt-7">
            <LoginForm nextPath={nextPath} hint={hint} />
          </div>

          <p className="mt-6 border-t border-line pt-4 text-center text-xs text-muted">
            Нет доступа? Вернитесь на{' '}
            <Link href="/" className="text-fg underline-offset-4 hover:underline">
              публичную страницу
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  )
}
