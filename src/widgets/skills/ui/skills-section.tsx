import type { Translator } from '@/shared/i18n'
import { SectionHeading } from '@/shared/ui/section-heading'
import { SKILL_COLUMNS } from '../model/skills'

/** Блок «Компетенции и стек»: три колонки с описанием практического опыта. */
export function SkillsSection({ t }: { t: Translator }) {
  return (
    <section id="skills" className="scroll-mt-20 border-b border-line py-20">
      <div className="container-page">
        <SectionHeading index="01" title={t('skills.title')} description={t('skills.description')} />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {SKILL_COLUMNS.map((column) => (
            <div key={column.id} className="flex flex-col rounded-xl border border-line bg-surface p-6">
              <h3 className="text-lg font-semibold tracking-tight">{t(column.titleKey)}</h3>
              <p className="mt-1.5 text-sm text-muted">{t(column.subtitleKey)}</p>

              <ul className="mt-6 space-y-4">
                {column.skills.map((skill) => (
                  <li key={skill.titleKey} className="border-l border-line pl-4">
                    <p className="font-mono text-sm text-fg">{t(skill.titleKey)}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">{t(skill.noteKey)}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
