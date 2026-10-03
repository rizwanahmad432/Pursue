-- CreateTable
CREATE TABLE IF NOT EXISTS "ScholarshipMatch" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "country" TEXT,
    "field" TEXT,
    "degree" TEXT,
    "foundAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isDismissed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ScholarshipMatch_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ScholarshipMatch_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ScholarshipMatch_studentId_idx" ON "ScholarshipMatch"("studentId");
CREATE INDEX IF NOT EXISTS "ScholarshipMatch_foundAt_idx" ON "ScholarshipMatch"("foundAt");
CREATE INDEX IF NOT EXISTS "ScholarshipMatch_studentId_isDismissed_idx" ON "ScholarshipMatch"("studentId", "isDismissed");
