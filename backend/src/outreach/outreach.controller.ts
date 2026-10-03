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
import { OutreachService } from './outreach.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { GenerateOutreachDto, UpdateOutreachDraftDto } from './dto';

@UseGuards(JwtAuthGuard)
@Controller('outreach')
export class OutreachController {
  constructor(private readonly outreachService: OutreachService) {}

  private getStudentId(user: any): string {
    return typeof user === 'string' ? user : (user?.id || user?.sub);
  }

  /**
   * POST /outreach/generate
   * Generates a new personalized email draft.
   */
  @Post('generate')
  async generateDraft(
    @CurrentUser() user: any,
    @Body() dto: GenerateOutreachDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.generateEmailDraft(studentId, dto.professorId);
  }

  /**
   * POST /outreach/:id/regenerate
   * Re-generates an existing email draft with a fresh angle.
   */
  @Post(':id/regenerate')
  async regenerateDraft(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.regenerateEmail(id, studentId);
  }

  /**
   * PATCH /outreach/:id
   * Updates student edits to subject or body.
   */
  @Patch(':id')
  async updateDraft(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateOutreachDraftDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.updateDraft(id, studentId, dto);
  }

  /**
   * GET /outreach/:id
   * Retrieves single outreach draft by ID with professor details.
   */
  @Get(':id')
  async getDraft(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.getDraft(id, studentId);
  }

  /**
   * GET /outreach
   * Lists student outreach emails with summary counts.
   */
  @Get()
  async listOutreach(
    @CurrentUser() user: any,
    @Query('status') status?: string,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.listOutreach(studentId, status);
  }

  /**
   * POST /outreach/:id/mark-sent
   * Marks draft as sent with current timestamp (manual tracking).
   */
  @Post(':id/mark-sent')
  async markAsSent(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.markAsSent(id, studentId);
  }

  /**
   * POST /outreach/:id/send-via-gmail
   * Sends the outreach email directly from the student's connected Gmail account.
   */
  @Post(':id/send-via-gmail')
  async sendViaGmail(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.sendViaGmail(id, studentId);
  }

  /**
   * POST /outreach/:id/mark-replied
   * Manually marks outreach as replied.
   */
  @Post(':id/mark-replied')
  async markReplied(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.markReplied(id, studentId);
  }

  /**
   * POST /outreach/:id/mark-no-response
   * Marks outreach as no response.
   */
  @Post(':id/mark-no-response')
  async markNoResponse(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.markNoResponse(id, studentId);
  }

  /**
   * POST /outreach/:id/mark-follow-up-sent
   * Marks follow-up as sent and resets follow-up timer.
   */
  @Post(':id/mark-follow-up-sent')
  async markFollowUpSent(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const studentId = this.getStudentId(user);
    return this.outreachService.markFollowUpSent(id, studentId);
  }
}

