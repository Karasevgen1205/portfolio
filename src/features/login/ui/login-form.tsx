'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { loginRequest } from '../api/login-request'

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent'

/** Форма входа в админ-панель: валидация + запрос к /api/auth/login. */
export function LoginForm({ nextPath, hint }: { nextPath: string; hint?: string | null }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    setFieldErrors({})
    setPending(true)

    const formData = new FormData(event.currentTarget)
    const result = await loginRequest({
      email: String(formData.get('email') ?? ''),
      password: String(formData.get('password') ?? ''),
    })

    if (!result.ok) {
      setMessage(result.message ?? null)
      setFieldErrors(result.fieldErrors ?? {})
      setPending(false)

      return
    }

    router.replace(nextPath)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoFocus
          required
          placeholder="admin@example.com"
          className={inputClass}
          aria-invalid={Boolean(fieldErrors.email)}
        />
        {fieldErrors.email?.[0] ? <p className="mt-1.5 text-xs text-red-500">{fieldErrors.email[0]}</p> : null}
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
          Пароль
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••••"
          className={inputClass}
          aria-invalid={Boolean(fieldErrors.password)}
        />
        {fieldErrors.password?.[0] ? <p className="mt-1.5 text-xs text-red-500">{fieldErrors.password[0]}</p> : null}
      </div>

      {message ? (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Проверяем…' : 'Войти'}
      </button>

      {hint ? <p className="text-center font-mono text-xs text-muted">{hint}</p> : null}
    </form>
  )
}
