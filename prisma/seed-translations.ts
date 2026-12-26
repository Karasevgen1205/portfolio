/**
 * Seed мультиязычности: базовые языки, словарь интерфейса и перенос текстов
 * существующих проектов в project_translations.
 *
 * Запуск отдельно: yarn db:seed:i18n
 * Запускается также из prisma/seed.ts (yarn db:seed).
 *
 * Идемпотентность: скрипт только добавляет недостающие записи и не перезаписывает
 * правки, сделанные администратором через /admin/translations (createMany + skipDuplicates).
 */
import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client'
import { DICTIONARY } from './dictionary'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

/** Языки, которые появляются вместе с миграцией: ru — по умолчанию, en — второй активный. */
export const BASE_LANGUAGES = [
  { code: 'ru', name: 'Русский', resumeUrl: '/resume-ru.pdf', isDefault: true, isActive: true },
  { code: 'en', name: 'English', resumeUrl: '/resume-en.pdf', isDefault: false, isActive: true },
] as const

/** Язык, под которым лежат тексты «старых» проектов до появления переводов. */
const LEGACY_LOCALE = 'ru'

/** Создаёт базовые языки (существующие записи не трогаем). */
export async function seedLanguages(): Promise<number> {
  const { count } = await prisma.language.createMany({
    data: BASE_LANGUAGES.map((language) => ({ ...language })),
    skipDuplicates: true,
  })

  console.log(`✓ Языки: добавлено ${count} (всего в БД: ${await prisma.language.count()})`)

  return count
}

/** Наполняет словарь всеми ключами из prisma/dictionary.ts на базовых языках. */
export async function seedTranslations(): Promise<number> {
  const data = DICTIONARY.flatMap((entry) =>
    BASE_LANGUAGES.map((language) => ({
      key: entry.key,
      locale: language.code,
      value: entry[language.code],
      description: entry.description,
    })),
  )

  const { count } = await prisma.translation.createMany({ data, skipDuplicates: true })
  const total = await prisma.translation.count()

  console.log(`✓ Словарь: добавлено ${count} переводов (ключей: ${DICTIONARY.length}, записей в БД: ${total})`)

  return count
}

/**
 * Переносит тексты проектов из ещё не удалённых колонок projects.title/summary/architectureDetails
 * в project_translations. На актуальной схеме (после миграции i18n) колонок уже нет —
 * функцию можно безопасно вызывать повторно, она превращается в no-op.
 */
export async function backfillProjectTranslations(): Promise<number> {
  const columns = await prisma.$queryRaw<{ column_name: string }[]>`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'projects'
      AND column_name IN ('title', 'summary', 'architectureDetails')
  `

  const hasLegacyColumns = columns.length === 3

  if (!hasLegacyColumns) {
    console.log('✓ Проекты: переводимые колонки уже перенесены миграцией')

    return 0
  }

  const inserted = await prisma.$executeRawUnsafe(
    `INSERT INTO project_translations ("id", "projectId", "locale", "title", "summary", "architectureDetails", "createdAt", "updatedAt")
     SELECT gen_random_uuid(), p."id", $1, p."title", p."summary", p."architectureDetails", NOW(), NOW()
     FROM projects p
     ON CONFLICT ("projectId", "locale") DO NOTHING`,
    LEGACY_LOCALE,
  )

  console.log(`✓ Проекты: перенесено переводов ${inserted}`)

  return inserted
}

export async function seedI18n(): Promise<void> {
  await seedLanguages()
  await seedTranslations()
  await backfillProjectTranslations()
}

const isDirectRun = process.argv[1]?.endsWith('seed-translations.ts') ?? false

if (isDirectRun) {
  seedI18n()
    .then(() => console.log('\nГотово: языки, словарь и переводы проектов в базе.'))
    .catch((error) => {
      console.error('Ошибка seed-скрипта переводов:', error)
      process.exitCode = 1
    })
    .finally(async () => {
      await prisma.$disconnect()
    })
}
