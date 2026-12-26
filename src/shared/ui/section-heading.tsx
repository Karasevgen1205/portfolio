import { cn } from '@/shared/lib/cn'

type SectionHeadingProps = {
  index: string
  title: string
  description?: string
  className?: string
}

export function SectionHeading({ index, title, description, className }: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', className)}>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
        {index} <span className="text-muted">/</span> {title}
      </p>
      {description ? <p className="mt-3 text-pretty text-base leading-relaxed text-muted">{description}</p> : null}
    </div>
  )
}
