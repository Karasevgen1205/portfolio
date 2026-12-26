import type { Metadata } from 'next'
import { ProjectDetailPage } from '@/_pages/project-detail'
import { getLocaleConfig, listActiveLanguages } from '@/entities/language/api'
import { getLocalizedProjectBySlug } from '@/entities/project/api'
import { getDictionary } from '@/entities/translation/api'

type ProjectRouteProps = {
  params: Promise<{ locale: string; slug: string }>
}

/** Метаданные страницы проекта: переведённые title/description и hreflang по всем активным языкам. */
export async function generateMetadata({ params }: ProjectRouteProps): Promise<Metadata> {
  const { locale, slug } = await params
  const { defaultLocale } = await getLocaleConfig()
  const [project, dictionary, languages] = await Promise.all([
    getLocalizedProjectBySlug(slug, locale, defaultLocale),
    getDictionary(locale),
    listActiveLanguages(),
  ])

  if (!project) {
    return { title: dictionary['project.notFound'] ?? 'Not found' }
  }

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/${locale}/projects/${slug}`,
      languages: Object.fromEntries(
        languages.map((language) => [language.code, `/${language.code}/projects/${slug}`]),
      ),
    },
    openGraph: {
      type: 'article',
      title: project.title,
      description: project.summary,
      locale,
      url: `/${locale}/projects/${slug}`,
    },
  }
}

/** Страница проекта: /{locale}/projects/{slug}. */
export default async function ProjectRoute({ params }: ProjectRouteProps) {
  const { locale, slug } = await params

  return <ProjectDetailPage slug={slug} locale={locale} />
}
