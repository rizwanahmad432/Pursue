import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ScholarshipService } from './scholarship.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SetScholarshipPreferencesDto } from './dto/scholarship-preferences.dto';
import {
  UpdateScholarshipEmailDraftDto,
  SendScholarshipEmailViaGmailDto,
} from './dto/scholarship-email.dto';

@UseGuards(JwtAuthGuard)
@Controller('scholarships')
export class ScholarshipController {
  constructor(private readonly scholarshipService: ScholarshipService) {}

  private getStudentId(user: any): string {
    return typeof user === 'string' ? user : (user?.id || user?.sub);
  }

  /**
   * GET /scholarships/preferences
   * Returns current student's scholarship degree level preferences.
   */
  @Get('preferences')
  async getPreferences(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.getPreferences(studentId);
  }

  /**
   * POST /scholarships/preferences
   * Updates current student's scholarship degree level preferences and marks preferencesSet = true.
   */
  @Post('preferences')
  async setPreferences(
    @CurrentUser() user: any,
    @Body() dto: SetScholarshipPreferencesDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.setPreferences(studentId, dto?.degreeLevels || []);
  }

  /**
   * GET /scholarships
   * Returns current student's scholarship matches, newest first.
   * Optional query parameter: includeDismissed=true
   */
  @Get()
  async getStudentMatches(
    @CurrentUser() user: any,
    @Query('includeDismissed') includeDismissed?: string,
  ) {
    const studentId = this.getStudentId(user);
    const shouldIncludeDismissed = includeDismissed === 'true' || includeDismissed === '1';
    return this.scholarshipService.getStudentMatches(studentId, shouldIncludeDismissed);
  }

  /**
   * POST /scholarships/refresh
   * Manually triggers on-demand web search and matching for the current student.
   */
  @Post('refresh')
  async refreshMatches(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    const newMatches = await this.scholarshipService.findMatchesForStudent(studentId);
    return {
      message: `Refreshed scholarships. Found and added ${newMatches.length} new match(es).`,
      count: newMatches.length,
      newMatches,
    };
  }

  /**
   * POST /scholarships/:id/mark-read
   * Marks a specific scholarship match as read.
   */
  @Post(':id/mark-read')
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.markAsRead(id, studentId);
  }

  /**
   * POST /scholarships/:id/dismiss
   * Dismisses a specific scholarship match.
   */
  @Post(':id/dismiss')
  async dismiss(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.dismiss(id, studentId);
  }

  // ─── SCHOLARSHIP EMAIL DRAFTS ──────────────────────────────────────────────

  /**
   * POST /scholarships/:scholarshipMatchId/generate-email
   * Generates a new AI email draft for a specific scholarship match.
   */
  @Post(':scholarshipMatchId/generate-email')
  async generateEmail(
    @Param('scholarshipMatchId') scholarshipMatchId: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.generateScholarshipEmail(studentId, scholarshipMatchId);
  }

  /**
   * POST /scholarships/email/:id/regenerate
   * Regenerates an existing scholarship email draft.
   */
  @Post('email/:id/regenerate')
  async regenerateEmail(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.regenerateScholarshipEmail(id, studentId);
  }

  /**
   * GET /scholarships/email/:id
   * Fetches a specific scholarship email draft.
   */
  @Get('email/:id')
  async getEmailDraft(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.getScholarshipEmailDraft(id, studentId);
  }

  /**
   * PATCH /scholarships/email/:id
   * Updates subject and/or body of a scholarship email draft.
   */
  @Patch('email/:id')
  async updateEmailDraft(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateScholarshipEmailDraftDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.updateScholarshipEmailDraft(id, studentId, dto);
  }

  /**
   * POST /scholarships/email/:id/mark-sent
   * Manually marks a scholarship email draft as sent.
   */
  @Post('email/:id/mark-sent')
  async markEmailSent(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.markScholarshipEmailSent(id, studentId);
  }

  /**
   * POST /scholarships/email/:id/send-via-gmail
   * Sends the scholarship email draft via connected Gmail to recipient in body.
   */
  @Post('email/:id/send-via-gmail')
  async sendEmailViaGmail(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: SendScholarshipEmailViaGmailDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.scholarshipService.sendViaGmail(id, studentId, dto.to);
  }
}
