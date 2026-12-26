'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { projectIdSchema } from '@/entities/project/model'
import { deleteProject } from '@/entities/project/api'
import { getSession } from '@/entities/session/api'

function formValue(formData: FormData, key: string): string {
  const value = formData.get(key)

  return typeof value === 'string' ? value : ''
}

/** Удаление проекта из таблицы админки. */
export async function deleteProjectAction(formData: FormData): Promise<void> {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  const parsedId = projectIdSchema.safeParse(formValue(formData, 'id'))

  if (!parsedId.success) {
    redirect('/admin?notice=error')
  }

  let deleted = false

  try {
    deleted = await deleteProject(parsedId.data)
  } catch (error) {
    console.error('[deleteProjectAction]', error)
  }

  revalidatePath('/admin')
  redirect(deleted ? '/admin?notice=deleted' : '/admin?notice=error')
}
