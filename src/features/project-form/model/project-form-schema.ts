import { z } from 'zod'
import {
  optionalHttpUrl,
  parseTechStack,
  projectCategorySchema,
  type ProjectInput,
} from '@/entities/project/model'

const emptyToNull = (value: string | null | undefined): string | null =>
  value === undefined || value === null || value.trim() === '' ? null : value.trim()

const checkboxFlag = z
  .union([z.literal('on'), z.literal('true'), z.literal('false'), z.literal(''), z.undefined()])
  .transform((value) => value === 'on' || value === 'true')

/** Черновик переводимых полей одного языка — приходит строками из FormData. */
const translationDraftSchema = z.object({
  title: z.string().trim().max(140, 'Максимум 140 символов'),
  summary: z.string().trim().max(400, 'Максимум 400 символов'),
  architectureDetails: z.string().trim().max(8000, 'Максимум 8000 символов'),
})

type TranslationDraft = z.output<typeof translationDraftSchema>

const isBlankDraft = (draft: TranslationDraft): boolean =>
  draft.title.length === 0 && draft.summary.length === 0 && draft.architectureDetails.length === 0

/**
 * Схема формы проекта: языконезависимые поля + переводы по языкам.
 *
 * Правила для переводов:
 *  - язык по умолчанию обязателен (title ≥ 2, summary ≥ 10 символов);
 *  - остальные языки можно оставить полностью пустыми — тогда перевод не сохраняется
 *    и публичная страница возьмёт текст языка по умолчанию;
 *  - если язык заполнен частично, он валидируется так же строго.
 *
 * Ошибки приходят с вложенными путями: translations.en.title.
 */
export function createProjectFormSchema(defaultLocale: string) {
  return z
    .object({
      slug: z
        .string()
        .trim()
        .max(80, 'Максимум 80 символов')
        .refine(
          (value) => value === '' || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
          'Только латиница в нижнем регистре, цифры и дефисы',
        )
        .optional(),
      category: projectCategorySchema,
      techStack: z
        .string()
        .trim()
        .min(1, 'Укажите хотя бы одну технологию')
        .max(600, 'Слишком длинный список'),
      imageUrl: optionalHttpUrl.optional(),
      demoUrl: optionalHttpUrl.optional(),
      repoUrl: optionalHttpUrl.optional(),
      featured: checkboxFlag,
      order: z
        .string()
        .trim()
        .regex(/^\d{0,4}$/, 'Целое число от 0 до 9999')
        .optional(),
      translations: z.record(z.string(), translationDraftSchema).default({}),
    })
    .superRefine((raw, ctx) => {
      const stack = parseTechStack(raw.techStack)

      if (stack.length < 1 || stack.length > 24) {
        ctx.addIssue({
          code: 'custom',
          message: 'Укажите от 1 до 24 технологий',
          path: ['techStack'],
        })
      }

      const locales = Object.keys(raw.translations)

      if (locales.length === 0 || !locales.includes(defaultLocale)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Заполните тексты на языке по умолчанию',
          path: ['translations', defaultLocale],
        })
      }

      for (const locale of locales) {
        const draft = raw.translations[locale]

        if (!draft) {
          continue
        }

        const required = locale === defaultLocale || !isBlankDraft(draft)

        if (!required) {
          continue
        }

        if (draft.title.length < 2) {
          ctx.addIssue({
            code: 'custom',
            message: 'Минимум 2 символа',
            path: ['translations', locale, 'title'],
          })
        }

        if (draft.summary.length < 10) {
          ctx.addIssue({
            code: 'custom',
            message: 'Минимум 10 символов',
            path: ['translations', locale, 'summary'],
          })
        }
      }
    })
    .transform((raw): ProjectInput => {
      const translations: ProjectInput['translations'] = {}

      for (const [locale, draft] of Object.entries(raw.translations)) {
        if (locale !== defaultLocale && isBlankDraft(draft)) {
          continue
        }

        translations[locale] = {
          title: draft.title,
          summary: draft.summary,
          architectureDetails: emptyToNull(draft.architectureDetails),
        }
      }

      return {
        slug: raw.slug ? raw.slug : null,
        category: raw.category,
        techStack: parseTechStack(raw.techStack),
        imageUrl: emptyToNull(raw.imageUrl),
        demoUrl: emptyToNull(raw.demoUrl),
        repoUrl: emptyToNull(raw.repoUrl),
        featured: raw.featured,
        order: raw.order ? Number(raw.order) : 0,
        translations,
      }
    })
}

