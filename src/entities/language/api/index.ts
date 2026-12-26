/**
 * Серверная публичная точка входа сущности «язык»: запросы в БД, инвалидация кэша
 * и конфигурация локалей для роутинга. Только серверный код.
 */
export {
  createLanguage,
  getDefaultLanguage,
  listActiveLanguages,
  listLanguages,
  setDefaultLanguage,
  setLanguageActive,
  updateLanguage,
} from './language-repository'
export { getLocaleConfig, invalidateLocaleConfig } from './locale-config'
