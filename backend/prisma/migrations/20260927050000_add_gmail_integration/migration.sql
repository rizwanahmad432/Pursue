-- AlterTable
ALTER TABLE "Student" ADD COLUMN "gmailAccessToken" TEXT,
ADD COLUMN "gmailRefreshToken" TEXT,
ADD COLUMN "gmailTokenExpiresAt" TIMESTAMP(3),
ADD COLUMN "isGmailConnected" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "OutreachEmail" ADD COLUMN "gmailThreadId" TEXT,
ADD COLUMN "gmailMessageId" TEXT,
ADD COLUMN "repliedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "OutreachEmail_gmailThreadId_idx" ON "OutreachEmail"("gmailThreadId");
