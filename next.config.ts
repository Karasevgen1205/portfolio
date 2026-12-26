import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Описание архитектуры проекта (architectureDetails) может быть объёмным.
    serverActions: {
      bodySizeLimit: '2mb',
    },
    // Не дописывать в AGENTS.md инструкции по апгрейду Next.js.
    agentUpgrade: false,
  },
  // Не генерировать AGENTS.md с инструкциями для ИИ-агентов при `next dev`.
  agentRules: false,
}

export default nextConfig
