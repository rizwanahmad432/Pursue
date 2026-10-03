import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ExternalAcademicService } from './external-academic.service';
import {
  SearchProfessorsByInstitutionDto,
  SearchUniversitiesQueryDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('academic')
export class ExternalAcademicController {
  constructor(
    private readonly academicService: ExternalAcademicService,
  ) {}

  /**
   * Search universities by country and optional query string via OpenAlex.
   * Public lookup endpoint.
   * GET /academic/universities?country=DE&query=
   */
  @Get('universities')
  async searchUniversities(@Query() query: SearchUniversitiesQueryDto) {
    return this.academicService.searchUniversities(query.country, query.query);
  }

  /**
   * Search professors affiliated with an institution, optionally filtered by research field.
   * Public lookup endpoint.
   * GET /academic/professors?institutionId=I12345&field=Machine%20Learning&page=1&perPage=12
   */
  @Get('professors')
  async searchProfessorsByInstitution(
    @Query() query: SearchProfessorsByInstitutionDto,
  ) {
    return this.academicService.searchProfessorsByInstitution(
      query.institutionId,
      query.field,
      query.page,
      query.perPage,
    );
  }

  /**
   * Get complete professor profile including 10 most recent works from OpenAlex.
   * Public lookup endpoint.
   * GET /academic/professors/:openAlexId
   */
  @Get('professors/:openAlexId')
  async getProfessorProfile(@Param('openAlexId') openAlexId: string) {
    return this.academicService.getProfessorProfile(openAlexId);
  }

  /**
   * Caches a selected professor and their publications into the local PostgreSQL database
   * when a student moves forward to generate outreach.
   * Protected with JwtAuthGuard.
   * POST /academic/professors/:openAlexId/select
   */
  @UseGuards(JwtAuthGuard)
  @Post('professors/:openAlexId/select')
  async selectProfessor(@Param('openAlexId') openAlexId: string) {
    return this.academicService.cacheProfessor(openAlexId);
  }
}
