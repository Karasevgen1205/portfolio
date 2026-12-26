'use client'

import { deleteTranslationKeyAction } from '../api/translation-actions'

/** Удаление ключа локализации с подтверждением (Server Action + confirm). */
export function DeleteTranslationKeyButton({ keyName }: { keyName: string }) {
  return (
    <form
      action={deleteTranslationKeyAction}
      onSubmit={(event) => {
        if (!window.confirm(`Удалить ключ «${keyName}» и все его переводы? Действие необратимо.`)) {
          event.preventDefault()
        }
      }}
    >
      <input type="hidden" name="key" value={keyName} />
      <button
        type="submit"
        className="rounded-md border border-red-500/40 px-2.5 py-1 text-xs text-red-500 transition-colors hover:bg-red-500/10"
      >
        Удалить
      </button>
    </form>
  )
}
