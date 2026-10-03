import {
  Controller,
  Get,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { CvService } from './cv.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('cv')
export class CvController {
  constructor(private readonly cvService: CvService) {}

  private getStudentId(user: any): string {
    return typeof user === 'string' ? user : (user?.id || user?.sub);
  }

  @Get('preview')
  async getCvPreview(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    const html = await this.cvService.renderCvHtml(studentId);
    return { html };
  }

  @Get('html')
  async getCvRawHtml(@CurrentUser() user: any, @Res() res: Response) {
    const studentId = this.getStudentId(user);
    const html = await this.cvService.renderCvHtml(studentId);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  }

  @Get('download')
  async downloadCvPdf(@CurrentUser() user: any, @Res() res: Response) {
    const studentId = this.getStudentId(user);
    const pdfBuffer = await this.cvService.getCvDownloadBuffer(studentId);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="cv.pdf"',
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
  }
}
