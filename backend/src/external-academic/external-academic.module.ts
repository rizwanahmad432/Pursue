import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ExternalAcademicController } from './external-academic.controller';
import { ExternalAcademicService } from './external-academic.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, ConfigModule, AuthModule],
  controllers: [ExternalAcademicController],
  providers: [ExternalAcademicService],
  exports: [ExternalAcademicService],
})
export class ExternalAcademicModule {}
