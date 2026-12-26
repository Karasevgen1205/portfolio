import type { Metadata } from 'next'
import { ProjectCreatePage } from '@/_pages/project-create'

export const metadata: Metadata = {
  title: 'Новый проект',
  robots: { index: false, follow: false },
}

export default function NewProjectRoute() {
  return <ProjectCreatePage />
}
