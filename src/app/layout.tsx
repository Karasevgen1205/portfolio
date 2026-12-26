import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { headers } from 'next/headers'
import './globals.css'
import { siteConfig } from '@/shared/config/site'
import { FALLBACK_LOCALE, LOCALE_HEADER_NAME } from '@/shared/lib/locale'

/**
 * Все страницы рендерятся по запросу: контент и переводы читаются из БД в момент
 * запроса, а сборка не зависит от доступности базы данных.
 */
export const dynamic = 'force-dynamic'

const geistSans = Geist({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-geist-sans',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-geist-mono',
  display: 'swap',
})

/**
 * Базовые метаданные. Переведённые title/description и hreflang задаёт
 * `app/[locale]/layout.tsx` (языконезависимые разделы — /admin и /login — остаются на них).
 */
export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  authors: [{ name: siteConfig.name }],
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f7f9' },
    { media: '(prefers-color-scheme: dark)', color: '#070b12' },
  ],
}

/**
 * Применяет тему до первой отрисовки, чтобы не было «мигания» светлой темы.
 * По умолчанию — тёмная (если в системе явно не задана светлая).
 */
const themeInitScript = `(function(){try{var stored=localStorage.getItem('theme');var dark=stored?stored==='dark':!window.matchMedia('(prefers-color-scheme: light)').matches;if(dark){document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})();`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Активную локаль в заголовок запроса кладёт proxy.ts (для /admin и /login — не кладёт).
  const requestHeaders = await headers()
  const locale = requestHeaders.get(LOCALE_HEADER_NAME) ?? FALLBACK_LOCALE

  return (
    <html lang={locale} suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-bg font-sans text-fg antialiased">{children}</body>
    </html>
  )
}
