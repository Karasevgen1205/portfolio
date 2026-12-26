const labelClass = 'mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted'

type FormFieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  className?: string
  children: React.ReactNode
}

/** Обёртка поля формы: подпись, контрол, подсказка и текст ошибки. */
export function FormField({ id, label, error, hint, className, children }: FormFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
      {error ? <p className="mt-1.5 text-xs text-red-500">{error}</p> : null}
    </div>
  )
}
