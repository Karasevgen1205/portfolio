import { NextResponse, type NextRequest } from 'next/server'
import { getLocaleConfig } from '@/entities/language/api'
import { LOCALE_COOKIE_NAME, LOCALE_HEADER_NAME, detectLocale, isLocaleCode } from '@/shared/lib/locale'
import { SESSION_COOKIE_NAME, verifySessionToken, type SessionPayload } from '@/shared/lib/session-token'

/**
 * Proxy (бывший middleware) — две задачи:
 *
 * 1. Защита админ-раздела и мутирующих API-запросов (JWT в httpOnly-cookie).
 * 2. Языковой роутинг публичной части: /[locale]/...
 *    Список активных языков и язык по умолчанию читаются из БД (getLocaleConfig
 *    с коротким TTL-кэшем), поэтому новый язык из админки начинает работать без редеплоя.
 *    Если префикса локали нет — редирект на /{locale}{pathname}, где локаль берётся
 *    из cookie NEXT_LOCALE → Accept-Language → язык по умолчанию.
 *
 * В Next.js 16 файл называется proxy.ts и по умолчанию выполняется в Node.js runtime.
 */

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

async function readSession(request: NextRequest): Promise<SessionPayload | null> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value

  return token ? verifySessionToken(token) : null
}

/** Прокидывает активную локаль в заголовок запроса — его читает root layout для <html lang>. */
function nextWithLocale(request: NextRequest, locale: string): NextResponse {
  const headers = new Headers(request.headers)
  headers.set(LOCALE_HEADER_NAME, locale)

  return NextResponse.next({ request: { headers } })
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // Эндпоинты входа/выхода должны быть доступны без сессии.
  if (pathname === '/api/auth/login' || pathname === '/api/auth/logout') {
    return NextResponse.next()
  }

  // API: чтение публично, изменения — только для администратора.
  if (pathname.startsWith('/api/')) {
    if (!MUTATING_METHODS.has(request.method)) {
      return NextResponse.next()
    }

    const session = await readSession(request)

    if (!session) {
      return NextResponse.json({ error: 'Требуется авторизация администратора' }, { status: 401 })
    }

    return NextResponse.next()
  }

  // Админка и вход живут без языкового префикса (интерфейс админки — на базовом языке).
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const session = await readSession(request)

    if (!session) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', `${pathname}${search}`)

      return NextResponse.redirect(loginUrl)
    }

    return NextResponse.next()
  }

  if (pathname === '/login') {
    return NextResponse.next()
  }

  // Публичные страницы: /[locale]/...
  const { activeLocales, defaultLocale } = await getLocaleConfig()
  const firstSegment = pathname.split('/').filter(Boolean)[0]

  // Активный префикс локали — отдаём страницу как есть, локаль уходит в заголовок.
  if (firstSegment && activeLocales.includes(firstSegment)) {
    return nextWithLocale(request, firstSegment)
  }

  // Префикс похож на код языка, но такого активного языка нет (например /fr/...):
  // не редиректим, чтобы layout сегмента [locale] отдал notFound().
  if (firstSegment && isLocaleCode(firstSegment)) {
    return nextWithLocale(request, defaultLocale)
  }

  const locale = detectLocale({
    cookie: request.cookies.get(LOCALE_COOKIE_NAME)?.value,
    acceptLanguage: request.headers.get('accept-language'),
    activeLocales,
    defaultLocale,
  })

  const redirectUrl = request.nextUrl.clone()
  redirectUrl.pathname = `/${locale}${pathname === '/' ? '' : pathname}`

  return NextResponse.redirect(redirectUrl)
}

export const config = {
  // Все пути, кроме статики Next и файлов с расширением (resume-ru.pdf, favicon.ico, …).
  matcher: ['/((?!_next/static|_next/image|.*\\..*).*)'],
}

