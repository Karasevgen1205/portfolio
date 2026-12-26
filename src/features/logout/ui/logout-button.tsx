import { logoutAction } from '../api/logout-action'

/** Кнопка выхода из админ-панели (отправляет Server Action logoutAction). */
export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="rounded-lg border border-line px-3 py-1.5 text-xs transition-colors hover:bg-surface-muted"
      >
        Выйти
      </button>
    </form>
  )
}
