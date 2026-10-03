-- AlterTable
ALTER TABLE "Student" ADD COLUMN     "selectedCvThemeId" TEXT,
ADD COLUMN     "selectedPortfolioThemeId" TEXT;

-- CreateTable
CREATE TABLE "Theme" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "previewImageUrl" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Theme_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_selectedCvThemeId_fkey" FOREIGN KEY ("selectedCvThemeId") REFERENCES "Theme"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_selectedPortfolioThemeId_fkey" FOREIGN KEY ("selectedPortfolioThemeId") REFERENCES "Theme"("id") ON DELETE SET NULL ON UPDATE CASCADE;
