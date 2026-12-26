import { z } from 'zod'

/**
 * Единая валидация пары email/пароль: используется и формой входа (клиент),
 * и эндпоинтом POST /api/auth/login.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ message: 'Введите корректный email' })),
  password: z.string().min(1, 'Введите пароль').max(200, 'Слишком длинный пароль'),
})

export type LoginInput = z.output<typeof loginSchema>
