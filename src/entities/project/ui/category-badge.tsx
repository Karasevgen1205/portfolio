import { cn } from '@/shared/lib/cn'

/**
 * Бейдж направления проекта. Подпись передаётся снаружи: на публичной части это
 * перевод из словаря (projects.category.*), в админке — базовые подписи CATEGORY_LABELS.
 */
export function CategoryBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-accent',
        className,
      )}
    >
      {label}
    </span>
  )
}
