/**
 * Вторая публичная точка входа сущности «проект» — сегмент model (zod-схемы).
 * Вынесена отдельно от корневого index.ts, чтобы zod не попадал в клиентский бандл
 * страниц, которым нужны только типы и UI сущности.
 */
export { withLegacyProjectPayload } from './normalize'
export {
  optionalHttpUrl,
  parseTechStack,
  projectApiSchema,
  projectCategorySchema,
  projectIdSchema,
  projectInputSchema,
  projectTranslationSchema,
} from './schema'
export type { ProjectInput } from './schema'
