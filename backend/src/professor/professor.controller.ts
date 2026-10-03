import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProfessorService } from './professor.service';
import { SearchProfessorsDto, SuggestUniversitiesQueryDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('professors')
export class ProfessorController {
  constructor(private readonly professorService: ProfessorService) {}

  @Get()
  async search(@Query() query: SearchProfessorsDto) {
    return this.professorService.search(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get('suggest-universities')
  async suggestUniversities(
    @CurrentUser() user: any,
    @Query() query: SuggestUniversitiesQueryDto,
  ) {
    const studentId = typeof user === 'string' ? user : (user?.id || user?.sub);
    return this.professorService.suggestUniversitiesForStudent(studentId, query);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.professorService.findById(id);
  }
}
