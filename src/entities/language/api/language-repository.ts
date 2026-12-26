import { revalidateTranslationsCache } from '@/shared/lib/cache'
import { normalizeLocaleCode } from '@/shared/lib/locale'
import { prisma } from '@/shared/lib/prisma'
import type { LanguageCreateInput, LanguageUpdateInput } from '../model/schema'
import type { LanguageItem } from '../model/types'
import { invalidateLocaleConfig } from './locale-config'

/**
 * Доступ к языкам сайта (серверный слой сущности).
 * Любое изменение списка языков сбрасывает кэш словаря, страниц с локалью
 * и TTL-кэш конфигурации, которым пользуется proxy.ts.
 */

const languageSelect = {
  code: true,
  name: true,
  resumeUrl: true,
  isDefault: true,
  isActive: true,
} as const

/** Язык по умолчанию — первым, остальные по алфавиту кода. */
function sortLanguages(languages: LanguageItem[]): LanguageItem[] {
  return [...languages].sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault) || a.code.localeCompare(b.code),
  )
}

/** Все языки (включая выключенные) — для админки. */
export async function listLanguages(): Promise<LanguageItem[]> {
  const languages = await prisma.language.findMany({ select: languageSelect })

  return sortLanguages(languages)
}

/** Только активные языки — для публичной части сайта. */
export async function listActiveLanguages(): Promise<LanguageItem[]> {
  const languages = await prisma.language.findMany({ where: { isActive: true }, select: languageSelect })

  return sortLanguages(languages)
}

/** Язык по умолчанию (он же источник фоллбэков для переводов). */
export async function getDefaultLanguage(): Promise<LanguageItem | null> {
  return prisma.language.findFirst({ where: { isDefault: true }, select: languageSelect })
}

function revalidateLanguageCaches(): void {
  invalidateLocaleConfig()
  revalidateTranslationsCache()
}

/**
 * Добавляет язык и сразу создаёт пустые записи переводов по всем существующим ключам:
 * новый язык появляется в матрице админки с незаполненными ячейками.
 */
export async function createLanguage(input: LanguageCreateInput): Promise<LanguageItem> {
  const code = normalizeLocaleCode(input.code)
  const resumeUrl = input.resumeUrl.length > 0 ? input.resumeUrl : null
  const existingKeys = await prisma.translation.findMany({
    distinct: ['key'],
    orderBy: { key: 'asc' },
    select: { key: true, description: true },
  })

  const language = await prisma.$transaction(async (tx) => {
    const created = await tx.language.create({
      data: { code, name: input.name, resumeUrl, isActive: true, isDefault: false },
      select: languageSelect,
    })

    if (existingKeys.length > 0) {
      await tx.translation.createMany({
        data: existingKeys.map((entry) => ({
          key: entry.key,
          locale: code,
          value: '',
          description: entry.description,
        })),
        skipDuplicates: true,
      })
    }

    return created
  })

  revalidateLanguageCaches()

  return language
}

/** Обновляет название и ссылку на резюме. Код языка (первичный ключ и префикс URL) не меняется. */
export async function updateLanguage(input: LanguageUpdateInput): Promise<LanguageItem | null> {
  const code = normalizeLocaleCode(input.code)
  const existing = await prisma.language.findUnique({ where: { code }, select: { code: true } })

  if (!existing) {
    return null
  }

  const language = await prisma.language.update({
    where: { code },
    data: { name: input.name, resumeUrl: input.resumeUrl.length > 0 ? input.resumeUrl : null },
    select: languageSelect,
  })

  revalidateLanguageCaches()

  return language
}

/** Включает/выключает язык. Язык по умолчанию выключить нельзя. */
export async function setLanguageActive(code: string, isActive: boolean): Promise<LanguageItem | null> {
  const normalized = normalizeLocaleCode(code)
  const existing = await prisma.language.findUnique({
    where: { code: normalized },
    select: { isDefault: true },
  })

  if (!existing) {
    return null
  }

  if (!isActive && existing.isDefault) {
    throw new Error('Нельзя отключить язык по умолчанию — сначала назначьте основной другой язык')
  }

  const language = await prisma.language.update({
    where: { code: normalized },
    data: { isActive },
    select: languageSelect,
  })

  revalidateLanguageCaches()

  return language
}

/** Делает язык основным: снимает флаг со всех остальных в одной транзакции. */
export async function setDefaultLanguage(code: string): Promise<LanguageItem | null> {
  const normalized = normalizeLocaleCode(code)
  const existing = await prisma.language.findUnique({ where: { code: normalized }, select: { code: true } })

  if (!existing) {
    return null
  }

  const language = await prisma.$transaction(async (tx) => {
    await tx.language.updateMany({ where: { isDefault: true }, data: { isDefault: false } })

    return tx.language.update({
      where: { code: normalized },
      // Язык по умолчанию всегда активен — иначе на сайте не останется фоллбэков.
      data: { isDefault: true, isActive: true },
      select: languageSelect,
    })
  })

  revalidateLanguageCaches()

  return language
}
