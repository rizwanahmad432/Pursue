import {
  Controller,
  Get,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { GmailService } from './gmail.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('gmail')
export class GmailController {
  constructor(private readonly gmailService: GmailService) {}

  private getStudentId(user: any): string {
    return typeof user === 'string' ? user : (user?.id || user?.sub);
  }

  /**
   * GET /gmail/connect
   * Initiates Google OAuth consent flow for Gmail send & readonly scopes.
   */
  @UseGuards(JwtAuthGuard)
  @Get('connect')
  connect(
    @CurrentUser() user: any,
    @Req() req: Request,
    @Res() res: Response,
    @Query('redirect') redirect?: string,
    @Query('returnUrl') returnUrl?: string,
  ) {
    const studentId = this.getStudentId(user);
    const authUrl = this.gmailService.getConnectUrl(studentId, returnUrl);

    // If client requested JSON URL response
    const wantsJson =
      redirect === 'false' ||
      req.headers.accept?.includes('application/json');

    if (wantsJson) {
      return res.json({ url: authUrl });
    }

    return res.redirect(authUrl);
  }

  /**
   * GET /gmail/callback
   * OAuth callback endpoint from Google: exchanges code and marks Gmail connected.
   */
  @Get('callback')
  async callback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    const redirectUrl = await this.gmailService.handleCallback(code, state);
    return res.redirect(redirectUrl);
  }

  /**
   * GET /gmail/status
   * Returns Gmail connection status for the authenticated student.
   */
  @UseGuards(JwtAuthGuard)
  @Get('status')
  async getStatus(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    return this.gmailService.getStatus(studentId);
  }

  /**
   * POST /gmail/disconnect
   * Clears stored tokens and disconnects Gmail integration.
   */
  @UseGuards(JwtAuthGuard)
  @Post('disconnect')
  async disconnect(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    return this.gmailService.disconnect(studentId);
  }
}
