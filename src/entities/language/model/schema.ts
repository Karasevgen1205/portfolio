import { z } from 'zod'

/** Код языка: 2–3 буквы ISO 639 + необязательный регион (ru, en, pt-BR). */
export const languageCodeSchema = z
  .string()
  .trim()
  .regex(/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/, 'Код языка: 2–3 латинские буквы, например ru или en')

/** Ссылка на резюме: путь от корня сайта или абсолютный http(s)-URL. */
const resumeUrlSchema = z
  .string()
  .trim()
  .max(300, 'Максимум 300 символов')
  .refine(
    (value) => value === '' || value.startsWith('/') || z.url({ protocol: /^https?$/ }).safeParse(value).success,
    'Укажите путь от корня (/resume-ru.pdf) или ссылку https://…',
  )

/** Форма «Добавить язык» в админке. */
export const languageCreateSchema = z.object({
  code: languageCodeSchema,
  name: z.string().trim().min(2, 'Минимум 2 символа').max(60, 'Максимум 60 символов'),
  resumeUrl: resumeUrlSchema,
})

/** Форма «Сохранить язык» в админке (код языка не меняется — это первичный ключ и префикс URL). */
export const languageUpdateSchema = z.object({
  code: languageCodeSchema,
  name: z.string().trim().min(2, 'Минимум 2 символа').max(60, 'Максимум 60 символов'),
  resumeUrl: resumeUrlSchema,
})

export type LanguageCreateInput = z.output<typeof languageCreateSchema>
export type LanguageUpdateInput = z.output<typeof languageUpdateSchema>
