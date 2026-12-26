import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { listActiveLanguages } from '@/entities/language/api'
import { getLocaleConfig } from '@/entities/language/api'
import { getDictionary } from '@/entities/translation/api'
import { siteConfig } from '@/shared/config/site'
import { createTranslator } from '@/shared/i18n'
import { DictionaryProvider } from '@/shared/i18n/context'
import { SiteFooter } from '@/widgets/site-footer'
import { SiteHeader } from '@/widgets/site-header'

type LocaleLayoutProps = {
  params: Promise<{ locale: string }>
  children: React.ReactNode
}

/**
 * Переведённые метаданные публичных страниц + hreflang на все активные языки.
 * title/description берутся из словаря (таблица translations) для текущей локали.
 */
export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params
  const [dictionary, languages] = await Promise.all([getDictionary(locale), listActiveLanguages()])
  const title = dictionary['meta.title'] ?? siteConfig.name
  const description = dictionary['meta.description'] ?? ''

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(languages.map((language) => [language.code, `/${language.code}`])),
    },
    openGraph: {
      type: 'website',
      title,
      description,
      siteName: siteConfig.name,
      locale,
      url: `/${locale}`,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

/**
 * Каркас публичной части для конкретного языка: проверка активности локали,
 * загрузка словаря из БД и провайдер словаря для клиентских компонентов.
 */
export default async function LocaleLayout({ params, children }: LocaleLayoutProps) {
  const { locale } = await params
  const [{ activeLocales }, languages, dictionary] = await Promise.all([
    getLocaleConfig(),
    listActiveLanguages(),
    getDictionary(locale),
  ])

  // Несуществующий или выключенный в админке язык — 404 (например /fr/...).
  if (!activeLocales.includes(locale)) {
    notFound()
  }

  const t = createTranslator(dictionary)

  return (
    <DictionaryProvider dictionary={dictionary} locale={locale}>
      <div className="flex min-h-screen flex-col">
        <SiteHeader t={t} locale={locale} languages={languages} />
        <main className="flex-1">{children}</main>
        <SiteFooter t={t} />
      </div>
    </DictionaryProvider>
  )
}
