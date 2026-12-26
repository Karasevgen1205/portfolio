/**
 * Единая точка правки персональных данных сайта-визитки.
 * Замените значения-заглушки на свои.
 *
 * Здесь только языконезависимые данные: имя, email и ссылки на соцсети.
 * Все переводимые тексты (роль, tagline, метрики, подписи) живут в словаре —
 * таблица translations, правятся в админке /admin/translations.
 * Ссылка на резюме хранится у каждого языка (languages.resumeUrl).
 */
export const siteConfig = {
  name: 'Evgen Karas',
  email: 'hello@example.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/example', handle: 'github.com/example' },
    { label: 'Telegram', href: 'https://t.me/example', handle: 't.me/example' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/example', handle: 'in/example' },
  ],
} as const
