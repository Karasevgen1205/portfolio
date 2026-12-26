'use server'

import { redirect } from 'next/navigation'
import { destroySession } from '@/entities/session/api'

/** Выход из админ-панели: удаляем cookie и возвращаем на страницу входа. */
export async function logoutAction(): Promise<void> {
  await destroySession()
  redirect('/login')
}
