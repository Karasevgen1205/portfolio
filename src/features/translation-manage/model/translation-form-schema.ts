import { z } from 'zod'
import {
  translationDescriptionSchema,
  translationKeySchema,
  translationValueSchema,
} from '@/entities/translation/model/schema'

/**
 * Схема формы ключа перевода (создание и редактирование).
 * Значения приходят полями values.<locale>; перевод языка по умолчанию обязателен,
 * остальные языки можно оставить пустыми — ключ попадёт в фильтр «непереведённые».
 * Ошибки приходят с вложенными путями: values.en.
 */
export function createTranslationKeyFormSchema(defaultLocale: string) {
  return z
    .object({
      key: translationKeySchema,
      description: translationDescriptionSchema.optional(),
      values: z.record(z.string(), translationValueSchema),
    })
    .superRefine((raw, ctx) => {
      const defaultValue = raw.values[defaultLocale] ?? ''

      if (defaultValue.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          message: `Заполните перевод для языка по умолчанию (${defaultLocale})`,
          path: ['values', defaultLocale],
        })
      }
    })
}
