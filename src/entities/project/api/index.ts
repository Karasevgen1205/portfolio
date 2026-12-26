/**
 * Серверная публичная точка входа сущности «проект»: запросы в БД и инвалидация кэша.
 * Вынесена отдельно от корневого index.ts, чтобы клиентские компоненты
 * (карточки, фильтры, модалка) не тянули Prisma и next/cache в бандл браузера.
 */
export {
  createProject,
  deleteProject,
  getLocalizedProjectBySlug,
  getProjectById,
  getProjectBySlug,
  listLocalizedProjects,
  listProjects,
  pickProjectTranslation,
  toProjectCardData,
  updateProject,
} from './project-repository'
