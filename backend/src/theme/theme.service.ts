import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ThemeService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(type?: 'cv' | 'portfolio') {
    return this.prisma.theme.findMany({
      where: type ? { type } : undefined,
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });
  }

  async selectTheme(
    studentId: string,
    themeId: string,
    type: 'cv' | 'portfolio',
  ) {
    const theme = await this.prisma.theme.findUnique({
      where: { id: themeId },
    });

    if (!theme) {
      throw new BadRequestException(`Theme with id "${themeId}" not found`);
    }

    if (theme.type !== type) {
      throw new BadRequestException(
        `Theme "${theme.name}" has type "${theme.type}", but "${type}" was requested`,
      );
    }

    const updateData =
      type === 'cv'
        ? { selectedCvThemeId: themeId }
        : { selectedPortfolioThemeId: themeId };

    return this.prisma.student.update({
      where: { id: studentId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        selectedCvThemeId: true,
        selectedPortfolioThemeId: true,
        selectedCvTheme: true,
        selectedPortfolioTheme: true,
      },
    });
  }
}
