/**
 * Публичный API локализации (клиент-безопасная часть): типы словаря и чистые функции.
 *
 * Клиентские компоненты дополнительно используют React-контекст словаря —
 * он вынесен в отдельную точку входа `@/shared/i18n/context` ('use client'),
 * чтобы серверные компоненты могли импортировать чистые функции без клиентской границы.
 */
export { createTranslator, interpolate, translate } from './dictionary'
export type { Dictionary, TranslationVars, Translator } from './dictionary'
