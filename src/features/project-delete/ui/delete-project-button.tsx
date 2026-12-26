'use client'

import { deleteProjectAction } from '../api/delete-project-action'

/** Кнопка удаления проекта с подтверждением (Server Action + confirm). */
export function DeleteProjectButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deleteProjectAction}
      onSubmit={(event) => {
        if (!window.confirm(`Удалить проект «${title}»? Действие необратимо.`)) {
          event.preventDefault()
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded-md border border-red-500/40 px-2.5 py-1 text-xs text-red-500 transition-colors hover:bg-red-500/10"
      >
        Удалить
      </button>
    </form>
  )
}
