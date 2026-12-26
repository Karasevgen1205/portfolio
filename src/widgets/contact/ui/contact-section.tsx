import { siteConfig } from '@/shared/config/site'
import type { Translator } from '@/shared/i18n'
import { SectionHeading } from '@/shared/ui/section-heading'

export function ContactSection({ t, resumeUrl }: { t: Translator; resumeUrl: string | null }) {
  return (
    <section id="contact" className="scroll-mt-20 py-20">
      <div className="container-page">
        <SectionHeading index="03" title={t('contact.title')} description={t('contact.description')} />

        <div className="mt-12 rounded-xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-sm text-muted">{t('contact.direct')}</p>
              <a
                href={`mailto:${siteConfig.email}`}
                className="mt-1 inline-block text-xl font-semibold tracking-tight transition-colors hover:text-accent sm:text-2xl"
              >
                {siteConfig.email}
              </a>
              <p className="mt-3 flex items-center gap-2 font-mono text-xs text-muted">
                <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                {t('contact.location')}
              </p>
            </div>

            {resumeUrl ? (
              <a
                href={resumeUrl}
                download
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90"
              >
                {t('hero.cta.resume')}
              </a>
            ) : null}
          </div>

          <ul className="mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
            {siteConfig.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col rounded-lg border border-line px-4 py-3 transition-colors hover:border-accent/50 hover:bg-surface-muted"
                >
                  <span className="text-sm font-medium">{social.label} ↗</span>
                  <span className="mt-0.5 font-mono text-xs text-muted">{social.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
