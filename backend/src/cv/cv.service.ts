import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import puppeteer from 'puppeteer';
import { CvData, renderCvByTheme } from './templates';

@Injectable()
export class CvService {
  constructor(private readonly prisma: PrismaService) {}

  async renderCvHtml(studentId: string): Promise<string> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        selectedCvTheme: true,
        profile: {
          include: {
            education: { orderBy: { startDate: 'desc' } },
            experience: { orderBy: { startDate: 'desc' } },
            projects: { orderBy: { createdAt: 'desc' } },
            publications: { orderBy: { year: 'desc' } },
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    let themeName = student.selectedCvTheme?.name;
    if (!themeName) {
      const defaultTheme = await this.prisma.theme.findFirst({
        where: { type: 'cv', isDefault: true },
      });
      themeName = defaultTheme?.name || 'Minimal';
    }

    const profile = student.profile;
    const cvData: CvData = {
      name: student.name,
      email: student.email,
      headline: profile?.headline || null,
      bio: profile?.bio || null,
      photoUrl: profile?.photoUrl || null,
      linkedinUrl: profile?.linkedinUrl || null,
      githubUrl: profile?.githubUrl || null,
      websiteUrl: profile?.websiteUrl || null,
      skills: profile?.skills || [],
      education: profile?.education || [],
      experience: profile?.experience || [],
      projects: profile?.projects || [],
      publications: profile?.publications || [],
    };

    return renderCvByTheme(themeName, cvData);
  }

  async renderCvPdf(studentId: string): Promise<Buffer> {
    const html = await this.renderCvHtml(studentId);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, {
        waitUntil: ['load', 'domcontentloaded'],
      });

      // Ensure all web fonts are fully loaded before capturing PDF
      try {
        await page.evaluateHandle('document.fonts.ready');
      } catch {
        // Continue if document.fonts is unavailable
      }

      const pdfData = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      });

      return Buffer.from(pdfData);
    } finally {
      await browser.close();
    }
  }

  /**
   * Retrieves the CV PDF buffer for download.
   * If studentProfile.useUploadedCv is true and uploadedCvUrl exists,
   * downloads the uploaded PDF directly from Cloudinary instead of running Puppeteer.
   */
  async getCvDownloadBuffer(studentId: string): Promise<Buffer> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        profile: {
          select: {
            useUploadedCv: true,
            uploadedCvUrl: true,
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    if (student.profile?.useUploadedCv && student.profile?.uploadedCvUrl) {
      const response = await fetch(student.profile.uploadedCvUrl);
      if (!response.ok) {
        throw new NotFoundException('Could not retrieve uploaded CV file');
      }
      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    }

    return this.renderCvPdf(studentId);
  }
}

