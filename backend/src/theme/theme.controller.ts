import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ThemeService } from './theme.service';
import { SelectThemeDto } from './dto/select-theme.dto';
import { GetThemesQueryDto } from './dto/get-themes-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('themes')
export class ThemeController {
  constructor(private readonly themeService: ThemeService) {}

  @Get()
  async findAll(@Query() query: GetThemesQueryDto) {
    return this.themeService.findAll(query.type);
  }

  @Post('select')
  async selectTheme(
    @CurrentUser() user: any,
    @Body() dto: SelectThemeDto,
  ) {
    const studentId =
      typeof user === 'string' ? user : (user?.id || user?.sub);
    return this.themeService.selectTheme(studentId, dto.themeId, dto.type);
  }
}
