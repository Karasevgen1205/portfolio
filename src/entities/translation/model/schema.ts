import { z } from 'zod'

/**
 * Ключ перевода: namespace.element (hero.title, nav.projects, skills.ai.rag.note).
 * Допустимы вложенные сегменты и сегменты в верхнем регистре (projects.category.FULLSTACK).
 */
export const translationKeySchema = z
  .string()
  .trim()
  .min(3, 'Минимум 3 символа')
  .max(120, 'Максимум 120 символов')
  .regex(
    /^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/,
    'Формат ключа: namespace.element, например hero.title',
  )

/** Текст перевода (пустая строка допустима: язык ещё не переведён). */
export const translationValueSchema = z.string().trim().max(4000, 'Максимум 4000 символов')

/** Подсказка администратору, где используется ключ. */
export const translationDescriptionSchema = z.string().trim().max(200, 'Максимум 200 символов')
