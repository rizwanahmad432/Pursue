-- AlterTable
ALTER TABLE "Professor" ADD COLUMN IF NOT EXISTS "openAlexId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Professor_openAlexId_key" ON "Professor"("openAlexId");
