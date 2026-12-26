export type Skill = { titleKey: string; noteKey: string }

export type SkillColumn = {
  id: string
  titleKey: string
  subtitleKey: string
  skills: Skill[]
}

/**
 * Структура блока «Компетенции»: три колонки по пять навыков.
 * Тексты (названия и описания) не хранятся в коде — это ключи словаря из БД
 * (таблица translations), которые администратор правит в /admin/translations.
 */
export const SKILL_COLUMNS: SkillColumn[] = [
  {
    id: 'frontend',
    titleKey: 'skills.frontend.title',
    subtitleKey: 'skills.frontend.subtitle',
    skills: [
      { titleKey: 'skills.frontend.react.title', noteKey: 'skills.frontend.react.note' },
      { titleKey: 'skills.frontend.typescript.title', noteKey: 'skills.frontend.typescript.note' },
      { titleKey: 'skills.frontend.state.title', noteKey: 'skills.frontend.state.note' },
      { titleKey: 'skills.frontend.tailwind.title', noteKey: 'skills.frontend.tailwind.note' },
      { titleKey: 'skills.frontend.performance.title', noteKey: 'skills.frontend.performance.note' },
    ],
  },
  {
    id: 'backend',
    titleKey: 'skills.backend.title',
    subtitleKey: 'skills.backend.subtitle',
    skills: [
      { titleKey: 'skills.backend.node.title', noteKey: 'skills.backend.node.note' },
      { titleKey: 'skills.backend.postgres.title', noteKey: 'skills.backend.postgres.note' },
      { titleKey: 'skills.backend.prisma.title', noteKey: 'skills.backend.prisma.note' },
      { titleKey: 'skills.backend.redis.title', noteKey: 'skills.backend.redis.note' },
      { titleKey: 'skills.backend.docker.title', noteKey: 'skills.backend.docker.note' },
    ],
  },
  {
    id: 'ai',
    titleKey: 'skills.ai.title',
    subtitleKey: 'skills.ai.subtitle',
    skills: [
      { titleKey: 'skills.ai.models.title', noteKey: 'skills.ai.models.note' },
      { titleKey: 'skills.ai.rag.title', noteKey: 'skills.ai.rag.note' },
      { titleKey: 'skills.ai.agents.title', noteKey: 'skills.ai.agents.note' },
      { titleKey: 'skills.ai.sdk.title', noteKey: 'skills.ai.sdk.note' },
      { titleKey: 'skills.ai.prompts.title', noteKey: 'skills.ai.prompts.note' },
    ],
  },
]

