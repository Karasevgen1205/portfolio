import { siteConfig } from '@/shared/config/site'
import type { Translator } from '@/shared/i18n'

const primaryButton =
  'inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90'
const secondaryButton =
  'inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium transition-colors hover:bg-surface-muted'

/** Ключи метрик hero-блока: значение и подпись берутся из словаря локали. */
const METRIC_KEYS = ['years', 'projects', 'load'] as const

export function Hero({ t, resumeUrl }: { t: Translator; resumeUrl: string | null }) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
        aria-hidden="true"
      />
      <div className="container-page relative py-20 sm:py-28">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{t('hero.eyebrow')}</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-6xl">{siteConfig.name}</h1>
        <p className="mt-3 font-mono text-base text-muted sm:text-lg">{t('hero.role')}</p>
        <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
          {t('hero.tagline')}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#projects" className={primaryButton}>
            {t('hero.cta.projects')}
          </a>
          {resumeUrl ? (
            <a href={resumeUrl} download className={secondaryButton}>
              {t('hero.cta.resume')}
            </a>
          ) : null}
          <a href={`mailto:${siteConfig.email}`} className={secondaryButton}>
            {t('hero.cta.email')}
          </a>
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
          {siteConfig.socials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-accent"
              >
                {social.label} ↗
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${siteConfig.email}`} className="text-muted transition-colors hover:text-accent">
              Email ↗
            </a>
          </li>
        </ul>

        <div className="mt-12 grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
          {METRIC_KEYS.map((metric) => (
            <div key={metric}>
              <p className="font-mono text-2xl text-fg">{t(`hero.metrics.${metric}.value`)}</p>
              <p className="mt-1 text-sm text-muted">{t(`hero.metrics.${metric}.label`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
