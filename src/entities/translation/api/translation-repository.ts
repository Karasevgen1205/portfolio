import { revalidateTranslationsCache } from '@/shared/lib/cache'
import { prisma } from '@/shared/lib/prisma'
import type { TranslationKeyRow, TranslationValues } from '../model/types'

/**
 * Доступ к словарю интерфейса (серверный слой сущности).
 * Ключ — строковое имя (hero.title); записи по локалям связаны с ним через поле key.
 * Любая мутация сбрасывает кэш словаря и страниц с локалью.
 */

/** Все ключи с переводами по локалям: locale → текст. */
export async function listTranslationKeyRows(): Promise<TranslationKeyRow[]> {
  const rows = await prisma.translation.findMany({
    orderBy: [{ key: 'asc' }, { locale: 'asc' }],
    select: { key: true, locale: true, value: true, description: true },
  })

  const byKey = new Map<string, TranslationKeyRow>()

  for (const row of rows) {
    const existing = byKey.get(row.key)

    if (existing) {
      existing.values[row.locale] = row.value
      existing.description ??= row.description
      continue
    }

    byKey.set(row.key, {
      key: row.key,
      description: row.description,
      values: { [row.locale]: row.value },
    })
  }

  return [...byKey.values()]
}

/** Один ключ со всеми переводами (для формы редактирования). */
export async function getTranslationKeyRow(key: string): Promise<TranslationKeyRow | null> {
  const rows = await prisma.translation.findMany({
    where: { key },
    orderBy: { locale: 'asc' },
    select: { key: true, locale: true, value: true, description: true },
  })

  const first = rows[0]

  if (!first) {
    return null
  }

  return {
    key: first.key,
    description: rows.find((row) => row.description)?.description ?? null,
    values: Object.fromEntries(rows.map((row) => [row.locale, row.value])),
  }
}

/** Занят ли ключ другим переводом (проверка уникальности при создании и переименовании). */
export async function isTranslationKeyTaken(key: string, exceptKey?: string): Promise<boolean> {
  const found = await prisma.translation.findFirst({
    where: { key, ...(exceptKey && exceptKey !== key ? { NOT: { key: exceptKey } } : {}) },
    select: { id: true },
  })

  return Boolean(found)
}

/**
 * Создаёт ключ и записи переводов для всех языков из БД.
 * Языки без текста получают пустое значение — ключ сразу виден в матрице админки.
 */
export async function createTranslationKey(input: {
  key: string
  description: string | null
  values: TranslationValues
}): Promise<TranslationKeyRow> {
  const languages = await prisma.language.findMany({ select: { code: true } })
  const description = input.description && input.description.length > 0 ? input.description : null

  await prisma.translation.createMany({
    data: languages.map((language) => ({
      key: input.key,
      locale: language.code,
      value: input.values[language.code] ?? '',
      description,
    })),
    skipDuplicates: true,
  })

  revalidateTranslationsCache()

  return {
    key: input.key,
    description,
    values: Object.fromEntries(languages.map((language) => [language.code, input.values[language.code] ?? ''])),
  }
}

/**
 * Обновляет ключ: переименование (с сохранением связей по всем языкам),
 * подсказку и переводы. Пустые значения сохраняются как '',
 * чтобы ключ отображался в фильтре «непереведённые».
 */
export async function updateTranslationKey(input: {
  currentKey: string
  key: string
  description: string | null
  values: TranslationValues
}): Promise<TranslationKeyRow | null> {
  const existing = await prisma.translation.findFirst({
    where: { key: input.currentKey },
    select: { id: true },
  })

  if (!existing) {
    return null
  }

  const languages = await prisma.language.findMany({ select: { code: true } })
  const description = input.description && input.description.length > 0 ? input.description : null

  await prisma.$transaction(async (tx) => {
    if (input.key !== input.currentKey) {
      await tx.translation.updateMany({ where: { key: input.currentKey }, data: { key: input.key } })
    }

    await tx.translation.updateMany({ where: { key: input.key }, data: { description } })

    for (const language of languages) {
      const value = input.values[language.code] ?? ''

      await tx.translation.upsert({
        where: { key_locale: { key: input.key, locale: language.code } },
        update: { value },
        create: { key: input.key, locale: language.code, value, description },
      })
    }
  })

  revalidateTranslationsCache()

  return {
    key: input.key,
    description,
    values: Object.fromEntries(languages.map((language) => [language.code, input.values[language.code] ?? ''])),
  }
}

/** Удаляет ключ и все его переводы по всем языкам. */
export async function deleteTranslationKey(key: string): Promise<boolean> {
  const { count } = await prisma.translation.deleteMany({ where: { key } })

  if (count === 0) {
    return false
  }

  revalidateTranslationsCache()

  return true
}
