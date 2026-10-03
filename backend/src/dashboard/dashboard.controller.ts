import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  private getStudentId(user: any): string {
    return typeof user === 'string' ? user : (user?.id || user?.sub);
  }

  @Get()
  async getDashboard(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    return this.dashboardService.getDashboardData(studentId);
  }
}
