-- Мультиязычность: языки сайта, словарь интерфейса и переводы проектов.
-- Данные не теряются: тексты существующих проектов переносятся в project_translations
-- под ISO-кодом языка по умолчанию (ru), после чего колонки удаляются из projects.

-- CreateTable
CREATE TABLE "languages" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "resumeUrl" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "languages_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "translations" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_translations" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "locale" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "architectureDetails" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_translations_pkey" PRIMARY KEY ("id")
);

-- Базовые языки: ru — язык по умолчанию, en — второй активный язык.
INSERT INTO "languages" ("code", "name", "resumeUrl", "isDefault", "isActive", "createdAt", "updatedAt")
VALUES
    ('ru', 'Русский', '/resume-ru.pdf', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('en', 'English', '/resume-en.pdf', false, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Переносим тексты существующих проектов в project_translations (ru — дефолтный язык).
INSERT INTO "project_translations" ("id", "projectId", "locale", "title", "summary", "architectureDetails", "createdAt", "updatedAt")
SELECT gen_random_uuid(), "id", 'ru', "title", "summary", "architectureDetails", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "projects";

-- Переводимые поля больше не хранятся в основной таблице проектов.
ALTER TABLE "projects"
    DROP COLUMN "title",
    DROP COLUMN "summary",
    DROP COLUMN "architectureDetails";

-- CreateIndex
CREATE INDEX "languages_isActive_idx" ON "languages"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "translations_key_locale_key" ON "translations"("key", "locale");

-- CreateIndex
CREATE INDEX "translations_locale_idx" ON "translations"("locale");

-- CreateIndex
CREATE UNIQUE INDEX "project_translations_projectId_locale_key" ON "project_translations"("projectId", "locale");

-- CreateIndex
CREATE INDEX "project_translations_locale_idx" ON "project_translations"("locale");

-- AddForeignKey
ALTER TABLE "translations" ADD CONSTRAINT "translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "languages"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_translations" ADD CONSTRAINT "project_translations_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_translations" ADD CONSTRAINT "project_translations_locale_fkey" FOREIGN KEY ("locale") REFERENCES "languages"("code") ON DELETE CASCADE ON UPDATE CASCADE;
