'use client'

import { useCallback, useMemo, useState } from 'react'
import { PROJECT_CATEGORIES, type ProjectCardData, type ProjectCategoryValue } from '@/entities/project'

/** Значение таба направления: конкретная категория или «все». */
export type CategoryFilter = ProjectCategoryValue | 'ALL'

/** Технология в облаке тегов: ключ в нижнем регистре, подпись и частота. */
export type TechTag = { key: string; label: string; count: number }

export const CATEGORY_FILTERS: CategoryFilter[] = ['ALL', ...PROJECT_CATEGORIES]

const MAX_VISIBLE_TAGS = 16

export type ProjectFiltersState = {
  category: CategoryFilter
  activeTags: string[]
  /** Количество проектов по каждому направлению (подписи на табах). */
  counts: Record<CategoryFilter, number>
  /** Уникальные технологии, отсортированные по частоте использования. */
  tags: TechTag[]
  /** Проекты, прошедшие оба фильтра. */
  filtered: ProjectCardData[]
  /** Активен хотя бы один фильтр. */
  isFiltered: boolean
  setCategory: (category: CategoryFilter) => void
  toggleTag: (tagKey: string) => void
  reset: () => void
}

/**
 * Состояние фильтров каталога проектов: направление + выбранные технологии.
 * Логика фильтрации живёт здесь, UI-компоненты фичи получают готовые значения и колбэки.
 */
export function useProjectFilters(projects: ProjectCardData[]): ProjectFiltersState {
  const [category, setCategory] = useState<CategoryFilter>('ALL')
  const [activeTags, setActiveTags] = useState<string[]>([])

  const counts = useMemo(() => {
    const result: Record<CategoryFilter, number> = {
      ALL: projects.length,
      FULLSTACK: 0,
      FRONTEND: 0,
      BACKEND: 0,
      AI: 0,
    }

    for (const project of projects) {
      result[project.category] += 1
    }

    return result
  }, [projects])

  const tags = useMemo(() => {
    const counter = new Map<string, { label: string; count: number }>()

    for (const project of projects) {
      for (const tech of project.techStack) {
        const key = tech.toLowerCase()
        const entry = counter.get(key)
        if (entry) {
          entry.count += 1
        } else {
          counter.set(key, { label: tech, count: 1 })
        }
      }
    }

    return [...counter.entries()]
      .sort((a, b) => b[1].count - a[1].count || a[1].label.localeCompare(b[1].label, 'ru'))
      .slice(0, MAX_VISIBLE_TAGS)
      .map(([key, value]) => ({ key, ...value }))
  }, [projects])

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      if (category !== 'ALL' && project.category !== category) {
        return false
      }
      if (activeTags.length === 0) {
        return true
      }

      const stack = new Set(project.techStack.map((tech) => tech.toLowerCase()))
      return activeTags.every((tag) => stack.has(tag))
    })
  }, [projects, category, activeTags])

  const toggleTag = useCallback((tagKey: string) => {
    setActiveTags((current) =>
      current.includes(tagKey) ? current.filter((item) => item !== tagKey) : [...current, tagKey],
    )
  }, [])

  const reset = useCallback(() => {
    setCategory('ALL')
    setActiveTags([])
  }, [])

  return {
    category,
    activeTags,
    counts,
    tags,
    filtered,
    isFiltered: category !== 'ALL' || activeTags.length > 0,
    setCategory,
    toggleTag,
    reset,
  }
}
