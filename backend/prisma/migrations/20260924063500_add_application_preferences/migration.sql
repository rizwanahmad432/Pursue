-- AlterTable
ALTER TABLE "StudentProfile" ADD COLUMN IF NOT EXISTS "targetDegree" TEXT;
ALTER TABLE "StudentProfile" ADD COLUMN IF NOT EXISTS "targetField" TEXT;
ALTER TABLE "StudentProfile" ADD COLUMN IF NOT EXISTS "targetCountry" TEXT;

-- CreateTable Professor if not exists
CREATE TABLE IF NOT EXISTS "Professor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "university" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "department" TEXT,
    "title" TEXT,
    "bio" TEXT,
    "photoUrl" TEXT,
    "websiteUrl" TEXT,
    "googleScholarUrl" TEXT,
    "researchInterests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "researchFields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Professor_pkey" PRIMARY KEY ("id")
);

-- CreateTable Paper if not exists
CREATE TABLE IF NOT EXISTS "Paper" (
    "id" TEXT NOT NULL,
    "professorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER,
    "venue" TEXT,
    "link" TEXT,
    "abstract" TEXT,
    "citations" INTEGER,
    "source" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Paper_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Paper_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES "Professor"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Professor_university_idx" ON "Professor"("university");
CREATE INDEX IF NOT EXISTS "Professor_country_idx" ON "Professor"("country");
CREATE INDEX IF NOT EXISTS "Professor_name_idx" ON "Professor"("name");
CREATE INDEX IF NOT EXISTS "Paper_professorId_idx" ON "Paper"("professorId");
CREATE INDEX IF NOT EXISTS "Paper_year_idx" ON "Paper"("year");



