import { listActiveLanguages, getLocaleConfig } from '@/entities/language/api'
import { resolveResumeUrl } from '@/entities/language'
import { listLocalizedProjects } from '@/entities/project/api'
import { getDictionary } from '@/entities/translation/api'
import { createTranslator } from '@/shared/i18n'
import { ContactSection } from '@/widgets/contact'
import { Hero } from '@/widgets/hero'
import { ProjectsSection } from '@/widgets/projects'
import { SkillsSection } from '@/widgets/skills'

/**
 * Публичная главная страница для конкретного языка.
 * Словарь берётся из БД (кэш с тегом translations), проекты — с переводом на локаль
 * и фоллбэком на язык по умолчанию; ссылка на резюме — из languages.resumeUrl.
 */
export async function HomePage({ locale }: { locale: string }) {
  const { defaultLocale } = await getLocaleConfig()
  const [languages, dictionary, projects] = await Promise.all([
    listActiveLanguages(),
    getDictionary(locale),
    listLocalizedProjects(locale, defaultLocale),
  ])

  const t = createTranslator(dictionary)
  const resumeUrl = resolveResumeUrl(languages, locale)

  return (
    <>
      <Hero t={t} resumeUrl={resumeUrl} />
      <SkillsSection t={t} />
      <ProjectsSection projects={projects} t={t} />
      <ContactSection t={t} resumeUrl={resumeUrl} />
    </>
  )
}
