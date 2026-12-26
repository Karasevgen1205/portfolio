import { NextResponse } from 'next/server'
import { listActiveLanguages } from '@/entities/language/api'

/** Список языков меняется из админки — читаем его на каждый запрос. */
export const dynamic = 'force-dynamic'

/**
 * GET /api/languages — публичный список активных языков сайта.
 * Используется как лёгкий справочник для клиентов и проверок; proxy.ts читает
 * те же данные напрямую из БД с коротким TTL-кэшем (getLocaleConfig).
 */
export async function GET() {
  const languages = await listActiveLanguages()
  const defaultLocale = languages.find((language) => language.isDefault)?.code ?? languages[0]?.code ?? null

  return NextResponse.json({
    defaultLocale,
    data: languages.map((language) => ({
      code: language.code,
      name: language.name,
      resumeUrl: language.resumeUrl,
      isDefault: language.isDefault,
    })),
  })
}
