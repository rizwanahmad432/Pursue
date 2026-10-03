import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdatePortfolioSettingsDto } from './dto/update-portfolio-settings.dto';

@Injectable()
export class PortfolioService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicPortfolio(slug: string) {
    const student = await this.prisma.student.findFirst({
      where: {
        portfolioSlug: slug,
        isPortfolioPublished: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        portfolioSlug: true,
        isPortfolioPublished: true,
        selectedPortfolioTheme: true,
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
      throw new NotFoundException('Portfolio not found or is not published');
    }

    return student;
  }

  async getPortfolioSettings(studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      select: {
        portfolioSlug: true,
        isPortfolioPublished: true,
        selectedPortfolioThemeId: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return {
      slug: student.portfolioSlug,
      portfolioSlug: student.portfolioSlug,
      isPortfolioPublished: student.isPortfolioPublished,
      selectedPortfolioThemeId: student.selectedPortfolioThemeId,
    };
  }

  async updatePortfolioSettings(
    studentId: string,
    dto: UpdatePortfolioSettingsDto,
  ) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    let finalSlug = student.portfolioSlug;

    if (dto.slug !== undefined && dto.slug.trim().length > 0) {
      const sanitizedSlug = this.sanitizeSlug(dto.slug);
      const existing = await this.prisma.student.findFirst({
        where: {
          portfolioSlug: sanitizedSlug,
          id: { not: studentId },
        },
      });

      if (existing) {
        throw new ConflictException(
          `The slug "${sanitizedSlug}" is already taken by another student`,
        );
      }
      finalSlug = sanitizedSlug;
    } else if (!finalSlug) {
      // Auto-generate slug from student's name if none exists
      finalSlug = await this.generateUniqueSlug(student.name, studentId);
    }

    const isPublishedValue =
      dto.isPortfolioPublished !== undefined
        ? dto.isPortfolioPublished
        : dto.isPublished;

    const updated = await this.prisma.student.update({
      where: { id: studentId },
      data: {
        portfolioSlug: finalSlug,
        ...(isPublishedValue !== undefined
          ? { isPortfolioPublished: isPublishedValue }
          : {}),
      },
      select: {
        portfolioSlug: true,
        isPortfolioPublished: true,
        selectedPortfolioThemeId: true,
      },
    });

    return {
      slug: updated.portfolioSlug,
      portfolioSlug: updated.portfolioSlug,
      isPortfolioPublished: updated.isPortfolioPublished,
      selectedPortfolioThemeId: updated.selectedPortfolioThemeId,
    };
  }

  private sanitizeSlug(raw: string): string {
    return raw
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  private async generateUniqueSlug(
    name: string,
    studentId: string,
  ): Promise<string> {
    const baseSlug =
      this.sanitizeSlug(name) || `student-${Math.floor(Math.random() * 1000)}`;

    let candidate = baseSlug;
    let counter = 1;

    while (true) {
      const existing = await this.prisma.student.findFirst({
        where: {
          portfolioSlug: candidate,
          id: { not: studentId },
        },
      });

      if (!existing) {
        return candidate;
      }

      candidate = `${baseSlug}-${counter}`;
      counter++;
    }
  }
}
