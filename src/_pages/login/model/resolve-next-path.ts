/** Защита от open redirect: разрешаем только относительные пути внутри сайта. */
export function resolveNextPath(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value

  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return '/admin'
  }

  return raw
}
