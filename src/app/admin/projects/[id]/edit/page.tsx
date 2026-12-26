import type { Metadata } from 'next'
import { ProjectEditPage } from '@/_pages/project-edit'

export const metadata: Metadata = {
  title: 'Редактирование проекта',
  robots: { index: false, follow: false },
}

export default async function EditProjectRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <ProjectEditPage id={id} />
}
