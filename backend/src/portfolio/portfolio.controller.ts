import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UpdatePortfolioSettingsDto } from './dto/update-portfolio-settings.dto';

@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  private getStudentId(user: any): string {
    return typeof user === 'string' ? user : (user?.id || user?.sub);
  }

  // ─── Public Endpoint ────────────────────────────────────────────────────────
  @Get('p/:slug')
  async getPublicPortfolio(@Param('slug') slug: string) {
    return this.portfolioService.getPublicPortfolio(slug);
  }

  // ─── Authenticated Settings Endpoints ────────────────────────────────────────
  @UseGuards(JwtAuthGuard)
  @Get('settings')
  async getPortfolioSettings(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    return this.portfolioService.getPortfolioSettings(studentId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('settings')
  async updatePortfolioSettings(
    @CurrentUser() user: any,
    @Body() dto: UpdatePortfolioSettingsDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.portfolioService.updatePortfolioSettings(studentId, dto);
  }
}
