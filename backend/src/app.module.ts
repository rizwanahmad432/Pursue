import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { MailModule } from './mail/mail.module';
import { AuthModule } from './auth/auth.module';
import { ThemeModule } from './theme/theme.module';
import { ProfileModule } from './profile/profile.module';
import { CvModule } from './cv/cv.module';
import { PortfolioModule } from './portfolio/portfolio.module';
import { ProfessorModule } from './professor/professor.module';
import { ScheduleModule } from '@nestjs/schedule';
import { ExternalAcademicModule } from './external-academic/external-academic.module';
import { OutreachModule } from './outreach/outreach.module';
import { GmailModule } from './gmail/gmail.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UploadModule } from './upload/upload.module';
import { ScholarshipModule } from './scholarship/scholarship.module';
import { LlmModule } from './llm/llm.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    LlmModule,
    PrismaModule,
    MailModule,
    AuthModule,
    ThemeModule,
    ProfileModule,
    CvModule,
    PortfolioModule,
    ProfessorModule,
    ExternalAcademicModule,
    OutreachModule,
    GmailModule,
    DashboardModule,
    UploadModule,
    ScholarshipModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

