/**
 * Серверная публичная точка входа сущности «перевод»: словарь локали с кэшем
 * и CRUD ключей интерфейса. Только серверный код.
 */
export { getDictionary } from './dictionary'
export {
  createTranslationKey,
  deleteTranslationKey,
  getTranslationKeyRow,
  isTranslationKeyTaken,
  listTranslationKeyRows,
  updateTranslationKey,
} from './translation-repository'
