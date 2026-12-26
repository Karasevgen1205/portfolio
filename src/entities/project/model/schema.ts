import { z } from 'zod'
import { PROJECT_CATEGORIES } from './categories'

export const projectCategorySchema = z.enum(PROJECT_CATEGORIES, {
  message: 'Выберите направление проекта',
})

/** Необязательная http(s)-ссылка: пустая строка считается «поля нет». */
export const optionalHttpUrl = z
  .string()
  .trim()
  .max(500, 'Слишком длинная ссылка')
  .refine(
    (value) => value === '' || z.url({ protocol: /^https?$/ }).safeParse(value).success,
    'Нужна ссылка вида https://…',
  )

/** Переводимые поля проекта на одном языке. */
export const projectTranslationSchema = z.object({
  title: z.string().trim().min(2, 'Минимум 2 символа').max(140, 'Максимум 140 символов'),
  summary: z.string().trim().min(10, 'Минимум 10 символов').max(400, 'Максимум 400 символов'),
  architectureDetails: z.string().trim().max(8000, 'Максимум 8000 символов').nullable().optional(),
})

/**
 * Каноническая схема проекта (JSON-формат, используется в REST API и как выход формы).
 */
export const projectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .max(80, 'Максимум 80 символов')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Только латиница в нижнем регистре, цифры и дефисы')
    .nullable()
    .optional(),
  category: projectCategorySchema,
  techStack: z
    .array(z.string().trim().min(1).max(40, 'Название технологии — до 40 символов'))
    .min(1, 'Добавьте хотя бы одну технологию')
    .max(24, 'Не больше 24 технологий'),
  imageUrl: optionalHttpUrl.nullable().optional(),
  demoUrl: optionalHttpUrl.nullable().optional(),
  repoUrl: optionalHttpUrl.nullable().optional(),
  featured: z.boolean().default(false),
  order: z.number().int('Ожидается целое число').min(0, 'Минимум 0').max(9999, 'Максимум 9999').default(0),
  /** Переводы проекта: locale → { title, summary, architectureDetails }. */
  translations: z
    .record(z.string().min(2, 'Код языка — минимум 2 символа'), projectTranslationSchema)
    .refine((value) => Object.keys(value).length > 0, 'Добавьте перевод хотя бы для одного языка'),
})

export type ProjectInput = z.output<typeof projectInputSchema>

/** Хелпер: разделяет строку «Next.js, TypeScript» на массив уникальных значений. */
export function parseTechStack(raw: string): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const chunk of raw.split(/[,\n;]/)) {
    const value = chunk.trim()
    const key = value.toLowerCase()
    if (value.length > 0 && !seen.has(key)) {
      seen.add(key)
      result.push(value)
    }
  }

  return result
}

/** Схема для создания/обновления проекта через JSON API. */
export const projectApiSchema = projectInputSchema

/** Идентификатор проекта в API и URL. */
export const projectIdSchema = z.string().uuid('Некорректный идентификатор проекта')
