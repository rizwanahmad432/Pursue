import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import 'multer';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import {
  CreateEducationDto,
  CreateExperienceDto,
  CreateProjectDto,
  CreatePublicationDto,
  UpdateBasicInfoDto,
  UpdateEducationDto,
  UpdateExperienceDto,
  UpdateProjectDto,
  UpdatePublicationDto,
  UpdateStepDto,
  UpdateApplicationPreferencesDto,
  UpdateCvPreferenceDto,
  ImportParsedCvDto,
} from './dto';

const photoUploadOptions = {
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req: any, file: any, cb: any) => {
    if (!file?.mimetype || !file.mimetype.match(/^image\/(jpeg|png|webp|gif|jpg)$/i)) {
      return cb(
        new BadRequestException(
          'Invalid file type. Only image files (JPEG, PNG, WebP, GIF) are allowed for profile photos.',
        ),
        false,
      );
    }
    cb(null, true);
  },
};

const cvUploadOptions = {
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req: any, file: any, cb: any) => {
    if (!file?.mimetype || file.mimetype !== 'application/pdf') {
      return cb(
        new BadRequestException(
          'Invalid file type. Only PDF documents (application/pdf) are allowed for CV upload.',
        ),
        false,
      );
    }
    cb(null, true);
  },
};

@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  private getStudentId(user: any): string {
    return typeof user === 'string' ? user : (user?.id || user?.sub);
  }

  // ─── Photo & CV Upload / Preference Endpoints ──────────────────────────────

  @Post('upload-photo')
  @UseInterceptors(FileInterceptor('file', photoUploadOptions))
  async uploadPhoto(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.uploadPhoto(studentId, file);
  }

  @Post('upload-cv')
  @UseInterceptors(FileInterceptor('file', cvUploadOptions))
  async uploadCv(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.uploadCv(studentId, file);
  }

  @Delete('uploaded-cv')
  async deleteCv(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    return this.profileService.deleteCv(studentId);
  }

  @Delete('profile-cv')
  async clearProfileCv(
    @CurrentUser() user: any,
    @Query('deleteUploaded') deleteUploaded?: string,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.clearProfileCv(studentId, deleteUploaded === 'true');
  }

  @Patch('cv-preference')
  async updateCvPreference(
    @CurrentUser() user: any,
    @Body() dto: UpdateCvPreferenceDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.updateCvPreference(studentId, dto.useUploadedCv);
  }

  // ─── AI CV Parsing & Import Endpoints ─────────────────────────────────────

  @Post('parse-uploaded-cv')
  @UseInterceptors(FileInterceptor('file', cvUploadOptions))
  async parseUploadedCv(
    @CurrentUser() user: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.parseUploadedCv(studentId, file);
  }

  @Post('import-parsed-cv')
  async importParsedCv(
    @CurrentUser() user: any,
    @Body() dto: ImportParsedCvDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.importParsedCv(studentId, dto);
  }


  // ─── Profile Overview & Basic Info ─────────────────────────────────────────

  @Get()
  async getProfile(@CurrentUser() user: any) {
    const studentId = this.getStudentId(user);
    return this.profileService.getOrCreateProfile(studentId);
  }

  @Patch('basic-info')
  async updateBasicInfo(
    @CurrentUser() user: any,
    @Body() dto: UpdateBasicInfoDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.updateBasicInfo(studentId, dto);
  }

  @Patch('step')
  async updateStep(
    @CurrentUser() user: any,
    @Body() dto: UpdateStepDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.updateCurrentStep(studentId, dto.step);
  }

  @Patch('application-preferences')
  async updateApplicationPreferences(
    @CurrentUser() user: any,
    @Body() dto: UpdateApplicationPreferencesDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.updateApplicationPreferences(studentId, dto);
  }

  // ─── Education Endpoints ───────────────────────────────────────────────────

  @Post('education')
  async addEducation(
    @CurrentUser() user: any,
    @Body() dto: CreateEducationDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.addEducation(studentId, dto);
  }

  @Patch('education/:id')
  async updateEducation(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() dto: UpdateEducationDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.updateEducation(studentId, id, dto);
  }

  @Delete('education/:id')
  async deleteEducation(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.deleteEducation(studentId, id);
  }

  // ─── Experience Endpoints ──────────────────────────────────────────────────

  @Post('experience')
  async addExperience(
    @CurrentUser() user: any,
    @Body() dto: CreateExperienceDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.addExperience(studentId, dto);
  }

  @Patch('experience/:id')
  async updateExperience(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() dto: UpdateExperienceDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.updateExperience(studentId, id, dto);
  }

  @Delete('experience/:id')
  async deleteExperience(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.deleteExperience(studentId, id);
  }

  // ─── Projects Endpoints ────────────────────────────────────────────────────

  @Post('projects')
  async addProject(
    @CurrentUser() user: any,
    @Body() dto: CreateProjectDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.addProject(studentId, dto);
  }

  @Patch('projects/:id')
  async updateProject(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.updateProject(studentId, id, dto);
  }

  @Delete('projects/:id')
  async deleteProject(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.deleteProject(studentId, id);
  }

  // ─── Publications Endpoints ────────────────────────────────────────────────

  @Post('publications')
  async addPublication(
    @CurrentUser() user: any,
    @Body() dto: CreatePublicationDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.addPublication(studentId, dto);
  }

  @Patch('publications/:id')
  async updatePublication(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() dto: UpdatePublicationDto,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.updatePublication(studentId, id, dto);
  }

  @Delete('publications/:id')
  async deletePublication(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    const studentId = this.getStudentId(user);
    return this.profileService.deletePublication(studentId, id);
  }
}
