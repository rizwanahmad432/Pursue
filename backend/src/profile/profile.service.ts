import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import 'multer';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';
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
  UpdateApplicationPreferencesDto,
  ImportParsedCvDto,
} from './dto';

export interface ParsedCvResult {
  headline: string | null;
  bio: string | null;
  education: Array<{
    institution: string;
    degree: string;
    fieldOfStudy: string | null;
    startDate: string | null;
    endDate: string | null;
  }>;
  experience: Array<{
    company: string;
    role: string;
    startDate: string | null;
    endDate: string | null;
    description: string | null;
  }>;
  projects: Array<{
    title: string;
    description: string | null;
    techStack: string[];
  }>;
  publications: Array<{
    title: string;
    venue: string | null;
    year: number | null;
  }>;
  skills: string[];
}

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly uploadService: UploadService,
  ) {}

  /**
   * Fetch StudentProfile with all relations; if it doesn't exist yet, creates an empty one first.
   */
  async getOrCreateProfile(studentId: string) {
    let profile = await this.prisma.studentProfile.findUnique({
      where: { studentId },
      include: {
        education: { orderBy: { startDate: 'desc' } },
        experience: { orderBy: { startDate: 'desc' } },
        projects: { orderBy: { createdAt: 'desc' } },
        publications: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!profile) {
      profile = await this.prisma.studentProfile.create({
        data: {
          studentId,
          currentStep: 1,
        },
        include: {
          education: true,
          experience: true,
          projects: true,
          publications: true,
        },
      });
    }

    return profile;
  }

  /**
   * Upsert headline, bio, photoUrl, linkedinUrl, githubUrl, websiteUrl, skills;
   * sets currentStep to max(currentStep, 2).
   */
  async updateBasicInfo(studentId: string, dto: UpdateBasicInfoDto) {
    const existing = await this.prisma.studentProfile.findUnique({
      where: { studentId },
      select: { currentStep: true },
    });

    const nextStep = existing ? Math.max(existing.currentStep, 2) : 2;

    return this.prisma.studentProfile.upsert({
      where: { studentId },
      create: {
        studentId,
        headline: dto.headline,
        bio: dto.bio,
        photoUrl: dto.photoUrl,
        linkedinUrl: dto.linkedinUrl,
        githubUrl: dto.githubUrl,
        websiteUrl: dto.websiteUrl,
        phone: dto.phone,
        address: dto.address,
        skills: dto.skills ?? [],
        currentStep: 2,
      },
      update: {
        ...(dto.headline !== undefined && { headline: dto.headline }),
        ...(dto.bio !== undefined && { bio: dto.bio }),
        ...(dto.photoUrl !== undefined && { photoUrl: dto.photoUrl }),
        ...(dto.linkedinUrl !== undefined && { linkedinUrl: dto.linkedinUrl }),
        ...(dto.githubUrl !== undefined && { githubUrl: dto.githubUrl }),
        ...(dto.websiteUrl !== undefined && { websiteUrl: dto.websiteUrl }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.skills !== undefined && { skills: dto.skills }),
        currentStep: nextStep,
      },
      include: {
        education: { orderBy: { startDate: 'desc' } },
        experience: { orderBy: { startDate: 'desc' } },
        projects: { orderBy: { createdAt: 'desc' } },
        publications: { orderBy: { createdAt: 'desc' } },
      },
    });
  }

  /**
   * Updates currentStep: only allow moving forward (at most currentStep + 1)
   * or returning to a previously-completed step.
   */
  async updateCurrentStep(studentId: string, step: number) {
    if (step < 1) {
      throw new BadRequestException('Step must be at least 1');
    }

    const profile = await this.getOrCreateProfile(studentId);

    if (step > profile.currentStep + 1) {
      throw new BadRequestException(
        `Cannot skip to step ${step}. Maximum allowed step is ${profile.currentStep + 1}.`,
      );
    }

    return this.prisma.studentProfile.update({
      where: { studentId },
      data: { currentStep: step },
      include: {
        education: { orderBy: { startDate: 'desc' } },
        experience: { orderBy: { startDate: 'desc' } },
        projects: { orderBy: { createdAt: 'desc' } },
        publications: { orderBy: { createdAt: 'desc' } },
      },
    });
  }

  // ─── Education CRUD ────────────────────────────────────────────────────────

  async addEducation(studentId: string, dto: CreateEducationDto) {
    const profile = await this.getOrCreateProfile(studentId);

    return this.prisma.education.create({
      data: {
        studentProfileId: profile.id,
        institution: dto.institution,
        degree: dto.degree,
        fieldOfStudy: dto.fieldOfStudy,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        description: dto.description,
      },
    });
  }

  async updateEducation(
    studentId: string,
    educationId: string,
    dto: UpdateEducationDto,
  ) {
    const education = await this.prisma.education.findUnique({
      where: { id: educationId },
      select: {
        studentProfile: {
          select: { studentId: true },
        },
      },
    });

    if (!education) {
      throw new NotFoundException(`Education record "${educationId}" not found`);
    }

    if (education.studentProfile.studentId !== studentId) {
      throw new ForbiddenException(
        'You do not have permission to modify this education record',
      );
    }

    return this.prisma.education.update({
      where: { id: educationId },
      data: {
        ...(dto.institution !== undefined && { institution: dto.institution }),
        ...(dto.degree !== undefined && { degree: dto.degree }),
        ...(dto.fieldOfStudy !== undefined && { fieldOfStudy: dto.fieldOfStudy }),
        ...(dto.startDate !== undefined && { startDate: new Date(dto.startDate) }),
        ...(dto.endDate !== undefined && {
          endDate: dto.endDate ? new Date(dto.endDate) : null,
        }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
    });
  }

  async deleteEducation(studentId: string, educationId: string) {
    const education = await this.prisma.education.findUnique({
      where: { id: educationId },
      select: {
        studentProfile: {
          select: { studentId: true },
        },
      },
    });

    if (!education) {
      throw new NotFoundException(`Education record "${educationId}" not found`);
    }

    if (education.studentProfile.studentId !== studentId) {
      throw new ForbiddenException(
        'You do not have permission to delete this education record',
      );
    }

    return this.prisma.education.delete({
      where: { id: educationId },
    });
  }

  // ─── Experience CRUD ───────────────────────────────────────────────────────

  async addExperience(studentId: string, dto: CreateExperienceDto) {
    const profile = await this.getOrCreateProfile(studentId);

    return this.prisma.experience.create({
      data: {
        studentProfileId: profile.id,
        company: dto.company,
        role: dto.role,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        description: dto.description,
      },
    });
  }

  async updateExperience(
    studentId: string,
    experienceId: string,
    dto: UpdateExperienceDto,
  ) {
    const experience = await this.prisma.experience.findUnique({
      where: { id: experienceId },
      select: {
        studentProfile: {
          select: { studentId: true },
        },
      },
    });

    if (!experience) {
      throw new NotFoundException(`Experience record "${experienceId}" not found`);
    }

    if (experience.studentProfile.studentId !== studentId) {
      throw new ForbiddenException(
        'You do not have permission to modify this experience record',
      );
    }

    return this.prisma.experience.update({
      where: { id: experienceId },
      data: {
        ...(dto.company !== undefined && { company: dto.company }),
        ...(dto.role !== undefined && { role: dto.role }),
        ...(dto.startDate !== undefined && { startDate: new Date(dto.startDate) }),
        ...(dto.endDate !== undefined && {
          endDate: dto.endDate ? new Date(dto.endDate) : null,
        }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
    });
  }

  async deleteExperience(studentId: string, experienceId: string) {
    const experience = await this.prisma.experience.findUnique({
      where: { id: experienceId },
      select: {
        studentProfile: {
          select: { studentId: true },
        },
      },
    });

    if (!experience) {
      throw new NotFoundException(`Experience record "${experienceId}" not found`);
    }

    if (experience.studentProfile.studentId !== studentId) {
      throw new ForbiddenException(
        'You do not have permission to delete this experience record',
      );
    }

    return this.prisma.experience.delete({
      where: { id: experienceId },
    });
  }

  // ─── Project CRUD ──────────────────────────────────────────────────────────

  async addProject(studentId: string, dto: CreateProjectDto) {
    const profile = await this.getOrCreateProfile(studentId);

    return this.prisma.project.create({
      data: {
        studentProfileId: profile.id,
        title: dto.title,
        description: dto.description,
        techStack: dto.techStack,
        projectUrl: dto.projectUrl,
      },
    });
  }

  async updateProject(
    studentId: string,
    projectId: string,
    dto: UpdateProjectDto,
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: {
        studentProfile: {
          select: { studentId: true },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project record "${projectId}" not found`);
    }

    if (project.studentProfile.studentId !== studentId) {
      throw new ForbiddenException(
        'You do not have permission to modify this project record',
      );
    }

    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.techStack !== undefined && { techStack: dto.techStack }),
        ...(dto.projectUrl !== undefined && { projectUrl: dto.projectUrl }),
      },
    });
  }

  async deleteProject(studentId: string, projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: {
        studentProfile: {
          select: { studentId: true },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project record "${projectId}" not found`);
    }

    if (project.studentProfile.studentId !== studentId) {
      throw new ForbiddenException(
        'You do not have permission to delete this project record',
      );
    }

    return this.prisma.project.delete({
      where: { id: projectId },
    });
  }

  // ─── Publication CRUD ──────────────────────────────────────────────────────

  async addPublication(studentId: string, dto: CreatePublicationDto) {
    const profile = await this.getOrCreateProfile(studentId);

    return this.prisma.publication.create({
      data: {
        studentProfileId: profile.id,
        title: dto.title,
        venue: dto.venue,
        year: dto.year,
        link: dto.link,
      },
    });
  }

  async updatePublication(
    studentId: string,
    publicationId: string,
    dto: UpdatePublicationDto,
  ) {
    const publication = await this.prisma.publication.findUnique({
      where: { id: publicationId },
      select: {
        studentProfile: {
          select: { studentId: true },
        },
      },
    });

    if (!publication) {
      throw new NotFoundException(
        `Publication record "${publicationId}" not found`,
      );
    }

    if (publication.studentProfile.studentId !== studentId) {
      throw new ForbiddenException(
        'You do not have permission to modify this publication record',
      );
    }

    return this.prisma.publication.update({
      where: { id: publicationId },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.venue !== undefined && { venue: dto.venue }),
        ...(dto.year !== undefined && { year: dto.year }),
        ...(dto.link !== undefined && { link: dto.link }),
      },
    });
  }

  async deletePublication(studentId: string, publicationId: string) {
    const publication = await this.prisma.publication.findUnique({
      where: { id: publicationId },
      select: {
        studentProfile: {
          select: { studentId: true },
        },
      },
    });

    if (!publication) {
      throw new NotFoundException(
        `Publication record "${publicationId}" not found`,
      );
    }

    if (publication.studentProfile.studentId !== studentId) {
      throw new ForbiddenException(
        'You do not have permission to delete this publication record',
      );
    }

    return this.prisma.publication.delete({
      where: { id: publicationId },
    });
  }

  /**
   * Updates application preferences (targetDegree, targetField, targetCountry) for the student's profile.
   * Performs an upsert so it works even if profile has not been fully initialized yet.
   */
  async updateApplicationPreferences(
    studentId: string,
    dto: UpdateApplicationPreferencesDto,
  ) {
    return this.prisma.studentProfile.upsert({
      where: { studentId },
      create: {
        studentId,
        targetDegree: dto.targetDegree,
        targetField: dto.targetField,
        targetCountry: dto.targetCountry,
      },
      update: {
        ...(dto.targetDegree !== undefined && { targetDegree: dto.targetDegree }),
        ...(dto.targetField !== undefined && { targetField: dto.targetField }),
        ...(dto.targetCountry !== undefined && { targetCountry: dto.targetCountry }),
      },
      include: {
        education: { orderBy: { startDate: 'desc' } },
        experience: { orderBy: { startDate: 'desc' } },
        projects: { orderBy: { createdAt: 'desc' } },
        publications: { orderBy: { createdAt: 'desc' } },
      },
    });
  }

  /**
   * Uploads profile photo to Cloudinary and deletes old photo if present.
   */
  async uploadPhoto(studentId: string, file: Express.Multer.File) {
    if (!file || !file.buffer) {
      throw new BadRequestException('No image file provided');
    }

    const profile = await this.getOrCreateProfile(studentId);

    // Remove previous photo from Cloudinary if one exists
    if (profile.photoPublicId) {
      await this.uploadService.deleteFile(profile.photoPublicId, 'image');
    }

    const result = await this.uploadService.uploadFile(
      file.buffer,
      'photos',
      'image',
    );

    await this.prisma.studentProfile.update({
      where: { id: profile.id },
      data: {
        photoUrl: result.url,
        photoPublicId: result.publicId,
      },
    });

    return { photoUrl: result.url };
  }

  /**
   * Uploads existing student CV PDF to Cloudinary and deletes old uploaded CV if present.
   */
  async uploadCv(studentId: string, file: Express.Multer.File) {
    if (!file || !file.buffer) {
      throw new BadRequestException('No PDF file provided');
    }

    const profile = await this.getOrCreateProfile(studentId);

    // Remove previous uploaded CV from Cloudinary if one exists
    if (profile.uploadedCvPublicId) {
      await this.uploadService.deleteFile(profile.uploadedCvPublicId, 'raw');
    }

    const result = await this.uploadService.uploadFile(
      file.buffer,
      'cvs',
      'raw',
    );

    await this.prisma.studentProfile.update({
      where: { id: profile.id },
      data: {
        uploadedCvUrl: result.url,
        uploadedCvPublicId: result.publicId,
      },
    });

    return { uploadedCvUrl: result.url };
  }

  /**
   * Deletes uploaded CV PDF from Cloudinary and clears it from studentProfile.
   */
  async deleteCv(studentId: string) {
    const profile = await this.getOrCreateProfile(studentId);

    if (profile.uploadedCvPublicId) {
      try {
        await this.uploadService.deleteFile(profile.uploadedCvPublicId, 'raw');
      } catch (err: any) {
        this.logger.warn(`Could not delete CV file from Cloudinary: ${err?.message || err}`);
      }
    }

    await this.prisma.studentProfile.update({
      where: { id: profile.id },
      data: {
        uploadedCvUrl: null,
        uploadedCvPublicId: null,
        useUploadedCv: false,
      },
    });

    return { message: 'Uploaded CV deleted successfully' };
  }

  /**
   * Resets/clears profile CV content (education, experience, projects, publications, skills, bio, headline).
   * If deleteUploadedCv is true, also deletes uploaded CV file from Cloudinary and clears its reference.
   */
  async clearProfileCv(studentId: string, deleteUploadedCv = false) {
    const profile = await this.getOrCreateProfile(studentId);

    await this.prisma.$transaction([
      this.prisma.education.deleteMany({ where: { studentProfileId: profile.id } }),
      this.prisma.experience.deleteMany({ where: { studentProfileId: profile.id } }),
      this.prisma.project.deleteMany({ where: { studentProfileId: profile.id } }),
      this.prisma.publication.deleteMany({ where: { studentProfileId: profile.id } }),
      this.prisma.studentProfile.update({
        where: { id: profile.id },
        data: {
          headline: null,
          bio: null,
          skills: [],
          ...(deleteUploadedCv
            ? {
                uploadedCvUrl: null,
                uploadedCvPublicId: null,
                useUploadedCv: false,
              }
            : {}),
        },
      }),
    ]);

    if (deleteUploadedCv && profile.uploadedCvPublicId) {
      try {
        await this.uploadService.deleteFile(profile.uploadedCvPublicId, 'raw');
      } catch (err: any) {
        this.logger.warn(`Could not delete CV file from Cloudinary: ${err?.message || err}`);
      }
    }

    return { message: 'Profile CV data cleared successfully' };
  }

  /**
   * Toggles whether the uploaded CV or the platform-generated CV is used for downloads/outreach.
   */
  async updateCvPreference(studentId: string, useUploadedCv: boolean) {
    const profile = await this.getOrCreateProfile(studentId);

    if (useUploadedCv && !profile.uploadedCvUrl) {
      throw new BadRequestException(
        'Cannot set preference to uploaded CV before uploading a CV file. Please upload a CV first.',
      );
    }

    const updated = await this.prisma.studentProfile.update({
      where: { id: profile.id },
      data: { useUploadedCv },
    });

    return { useUploadedCv: updated.useUploadedCv };
  }

  /**
   * Extracts text from PDF buffer using pdf-parse.
   */
  private async extractTextFromPdf(pdfBuffer: Buffer): Promise<string> {
    try {
      // Handle both CJS function export and v2 PDFParse class
      const pdfModule = require('pdf-parse');
      if (typeof pdfModule === 'function') {
        const data = await pdfModule(pdfBuffer);
        return data?.text || '';
      }
      if (pdfModule?.PDFParse) {
        const parser = new pdfModule.PDFParse({ data: pdfBuffer });
        try {
          const res = await parser.getText();
          return res?.text || '';
        } finally {
          await parser.destroy();
        }
      }
      throw new Error('Unsupported pdf-parse interface');
    } catch (err: any) {
      this.logger.error(`Error parsing PDF text: ${err?.message || err}`);
      throw new BadRequestException(
        `Failed to parse PDF document: ${err?.message || 'Invalid or unreadable PDF'}`,
      );
    }
  }

  /**
   * Parses LLM JSON response for structured CV data.
   */
  private parseModelJsonResponse(rawText: string): ParsedCvResult {
    if (!rawText || typeof rawText !== 'string') {
      throw new Error('Empty response from model');
    }

    let cleaned = rawText
      .replace(/```(?:json)?/gi, '')
      .replace(/```/g, '')
      .trim();

    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    const parsed = JSON.parse(cleaned);

    return {
      headline:
        typeof parsed.headline === 'string' && parsed.headline.trim().length > 0
          ? parsed.headline.trim()
          : null,
      bio:
        typeof parsed.bio === 'string' && parsed.bio.trim().length > 0
          ? parsed.bio.trim()
          : null,
      education: Array.isArray(parsed.education)
        ? parsed.education
            .map((item: any) => ({
              institution: String(item?.institution || '').trim(),
              degree: String(item?.degree || '').trim(),
              fieldOfStudy:
                item?.fieldOfStudy ? String(item.fieldOfStudy).trim() : null,
              startDate: item?.startDate ? String(item.startDate).trim() : null,
              endDate: item?.endDate ? String(item.endDate).trim() : null,
            }))
            .filter((e: any) => e.institution.length > 0 && e.degree.length > 0)
        : [],
      experience: Array.isArray(parsed.experience)
        ? parsed.experience
            .map((item: any) => ({
              company: String(item?.company || '').trim(),
              role: String(item?.role || '').trim(),
              startDate: item?.startDate ? String(item.startDate).trim() : null,
              endDate: item?.endDate ? String(item.endDate).trim() : null,
              description:
                item?.description ? String(item.description).trim() : null,
            }))
            .filter((e: any) => e.company.length > 0 && e.role.length > 0)
        : [],
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
            .map((item: any) => ({
              title: String(item?.title || '').trim(),
              description:
                item?.description ? String(item.description).trim() : null,
              techStack: Array.isArray(item?.techStack)
                ? item.techStack.map(String).map((s: string) => s.trim()).filter(Boolean)
                : [],
            }))
            .filter((p: any) => p.title.length > 0)
        : [],
      publications: Array.isArray(parsed.publications)
        ? parsed.publications
            .map((item: any) => {
              let yearNum: number | null = null;
              if (item?.year) {
                const parsedYear = parseInt(String(item.year).trim(), 10);
                if (!isNaN(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100) {
                  yearNum = parsedYear;
                }
              }
              return {
                title: String(item?.title || '').trim(),
                venue: item?.venue ? String(item.venue).trim() : null,
                year: yearNum,
              };
            })
            .filter((pub: any) => pub.title.length > 0)
        : [],
      skills: Array.isArray(parsed.skills)
        ? parsed.skills
            .map((s: any) => String(s || '').trim())
            .filter((s: string) => s.length > 0)
        : [],
    };
  }

  private get geminiApiKey(): string | null {
    const key = this.configService.get<string>('GEMINI_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get groqApiKey(): string | null {
    const key = this.configService.get<string>('GROQ_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get openRouterApiKey(): string | null {
    const key = this.configService.get<string>('OPENROUTER_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get huggingFaceApiKey(): string | null {
    const key = this.configService.get<string>('HUGGINGFACE_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get ollamaBaseUrl(): string {
    const url = this.configService.get<string>('OLLAMA_BASE_URL');
    return url && url.trim().length > 0 ? url.trim() : 'http://localhost:11434';
  }

  private get ollamaModel(): string {
    const model = this.configService.get<string>('OLLAMA_MODEL');
    return model && model.trim().length > 0 ? model.trim() : 'llama3.1';
  }

  /**
   * Primary Provider: Google Gemini for CV extraction.
   */
  private async callGeminiCvParser(prompt: string): Promise<ParsedCvResult> {
    const apiKey = this.geminiApiKey;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-flash-latest',
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    });

    let timeoutId: any;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(
        () => reject(new Error('Gemini API call timed out after 20s')),
        20000,
      );
    });

    try {
      const result = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise,
      ]);

      const response = await result.response;
      const text = response.text();
      return this.parseModelJsonResponse(text);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Fallback Provider: Groq for CV extraction.
   */
  private async callGroqCvParser(prompt: string): Promise<ParsedCvResult> {
    const apiKey = this.groqApiKey;
    if (!apiKey) {
      throw new Error('GROQ_API_KEY not configured');
    }

    const candidateModels = [
      'llama-3.3-70b-versatile',
      'openai/gpt-oss-120b',
      'openai/gpt-oss-20b',
      'qwen/qwen3.8-27b',
    ];

    let lastError = '';
    for (const modelName of candidateModels) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);

      try {
        const response = await fetch(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: modelName,
              messages: [
                {
                  role: 'system',
                  content:
                    'You are an expert academic resume parser. Output ONLY valid JSON matching the exact schema with no markdown or narrative commentary.',
                },
                {
                  role: 'user',
                  content: prompt,
                },
              ],
              temperature: 0.2,
              response_format: { type: 'json_object' },
            }),
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          const errorText = await response.text();
          lastError = `Model ${modelName} failed (${response.status}): ${errorText}`;
          continue;
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        return this.parseModelJsonResponse(content);
      } catch (err: any) {
        lastError = err?.message || String(err);
      } finally {
        clearTimeout(timeout);
      }
    }

    throw new Error(`All Groq candidate models failed: ${lastError}`);
  }

  /**
   * Layer 3 Provider: OpenRouter for CV extraction.
   */
  private async callOpenRouterCvParser(prompt: string): Promise<ParsedCvResult> {
    const apiKey = this.openRouterApiKey;
    if (!apiKey) {
      throw new Error('OPENROUTER_API_KEY not configured');
    }

    const candidateModels = [
      'meta-llama/llama-3.3-70b-instruct:free',
      'qwen/qwen3.8-27b:free',
      'google/gemma-4-31b-it:free',
    ];

    let lastError = '';
    for (const modelName of candidateModels) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);

      try {
        const response = await fetch(
          'https://openrouter.ai/api/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: modelName,
              messages: [
                {
                  role: 'system',
                  content:
                    'You are an expert academic resume parser. Output ONLY valid JSON matching the exact schema with no markdown or narrative commentary.',
                },
                {
                  role: 'user',
                  content: prompt,
                },
              ],
              temperature: 0.2,
            }),
            signal: controller.signal,
          },
        );

        if (response.status === 429) {
          lastError = `OpenRouter rate limited (429) for model ${modelName}`;
          this.logger.warn(lastError);
          continue;
        }

        if (!response.ok) {
          const errorText = await response.text();
          lastError = `OpenRouter model ${modelName} failed (${response.status}): ${errorText}`;
          continue;
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        return this.parseModelJsonResponse(content);
      } catch (err: any) {
        lastError = err?.message || String(err);
      } finally {
        clearTimeout(timeout);
      }
    }

    throw new Error(`All OpenRouter candidate models failed: ${lastError}`);
  }

  /**
   * Layer 4 Provider: Hugging Face Inference API for CV extraction.
   */
  private async callHuggingFaceCvParser(prompt: string): Promise<ParsedCvResult> {
    const apiKey = this.huggingFaceApiKey;
    if (!apiKey) {
      throw new Error('HUGGINGFACE_API_KEY not configured');
    }

    const url =
      'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3';

    const makeRequest = async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: {
              temperature: 0.2,
              max_new_tokens: 1500,
              return_full_text: false,
            },
          }),
          signal: controller.signal,
        });

        return response;
      } finally {
        clearTimeout(timeout);
      }
    };

    let response = await makeRequest();

    // If 503 with estimated_time (model cold-starting), wait and retry once
    if (response.status === 503) {
      try {
        const errJson = await response.clone().json();
        if (errJson?.estimated_time && typeof errJson.estimated_time === 'number') {
          const waitMs = Math.min(Math.ceil(errJson.estimated_time * 1000), 10000);
          this.logger.warn(
            `Hugging Face model cold-starting, waiting ${waitMs}ms before retry...`,
          );
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          response = await makeRequest();
        }
      } catch {
        // Fall through to standard error handling
      }
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Hugging Face inference failed (${response.status}): ${errorText}`,
      );
    }

    const data = await response.json();
    const generatedText = Array.isArray(data)
      ? data[0]?.generated_text
      : data?.generated_text || data;

    return this.parseModelJsonResponse(generatedText);
  }

  /**
   * Layer 5 Provider: Ollama (local inference) for CV extraction.
   */
  private async callOllamaCvParser(prompt: string): Promise<ParsedCvResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(`${this.ollamaBaseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.ollamaModel,
          prompt,
          stream: false,
          options: {
            temperature: 0.2,
          },
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama failed (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      if (!data?.response) {
        throw new Error('Ollama returned empty response');
      }

      return this.parseModelJsonResponse(data.response);
    } catch (err: any) {
      this.logger.warn(`Ollama CV parsing failed: ${err?.message || err}`);
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * 5-layer fallback chain for CV parsing:
   * Gemini -> Groq -> OpenRouter -> Hugging Face -> Ollama
   */
  private async parseWithLlm(prompt: string): Promise<ParsedCvResult> {
    // 1. Try Gemini
    try {
      this.logger.log('Attempting CV parsing with Layer 1 (Gemini)...');
      const result = await this.callGeminiCvParser(prompt);
      this.logger.log('CV successfully parsed via Gemini');
      return result;
    } catch (geminiErr: any) {
      this.logger.warn(
        `Layer 1 (Gemini) failed: ${geminiErr?.message || geminiErr}. Attempting Layer 2 (Groq)...`,
      );
    }

    // 2. Fallback to Groq
    try {
      this.logger.log('Attempting CV parsing with Layer 2 (Groq)...');
      const result = await this.callGroqCvParser(prompt);
      this.logger.log('CV successfully parsed via Groq');
      return result;
    } catch (groqErr: any) {
      this.logger.warn(
        `Layer 2 (Groq) failed: ${groqErr?.message || groqErr}. Attempting Layer 3 (OpenRouter)...`,
      );
    }

    // 3. Fallback to OpenRouter
    try {
      this.logger.log('Attempting CV parsing with Layer 3 (OpenRouter)...');
      const result = await this.callOpenRouterCvParser(prompt);
      this.logger.log('CV successfully parsed via OpenRouter');
      return result;
    } catch (openRouterErr: any) {
      this.logger.warn(
        `Layer 3 (OpenRouter) failed: ${openRouterErr?.message || openRouterErr}. Attempting Layer 4 (Hugging Face)...`,
      );
    }

    // 4. Fallback to Hugging Face
    try {
      this.logger.log('Attempting CV parsing with Layer 4 (Hugging Face)...');
      const result = await this.callHuggingFaceCvParser(prompt);
      this.logger.log('CV successfully parsed via Hugging Face');
      return result;
    } catch (hfErr: any) {
      this.logger.warn(
        `Layer 4 (Hugging Face) failed: ${hfErr?.message || hfErr}. Attempting Layer 5 (Ollama)...`,
      );
    }

    // 5. Fallback to Ollama
    try {
      this.logger.log('Attempting CV parsing with Layer 5 (Ollama)...');
      const result = await this.callOllamaCvParser(prompt);
      this.logger.log('CV successfully parsed via Ollama');
      return result;
    } catch (ollamaErr: any) {
      this.logger.warn(
        `Layer 5 (Ollama) failed: ${ollamaErr?.message || ollamaErr}`,
      );
    }

    this.logger.error('All 5 LLM providers failed to parse CV');
    throw new BadRequestException(
      'AI Resume parsing service is currently unavailable. Please verify API keys or fill in profile fields manually.',
    );
  }

  /**
   * Parses an uploaded CV (from request file or from current profile's uploadedCvUrl)
   * into structured preview data. Does NOT save to database yet.
   */
  async parseUploadedCv(
    studentId: string,
    file?: Express.Multer.File,
  ): Promise<ParsedCvResult> {
    let pdfBuffer: Buffer;

    if (file && file.buffer) {
      pdfBuffer = file.buffer;
    } else {
      const profile = await this.getOrCreateProfile(studentId);
      if (!profile.uploadedCvUrl) {
        throw new BadRequestException(
          'No CV file uploaded yet. Please provide a PDF file or upload one first.',
        );
      }

      try {
        const res = await fetch(profile.uploadedCvUrl);
        if (!res.ok) {
          throw new BadRequestException('Could not retrieve uploaded CV file from Cloudinary');
        }
        const arrayBuf = await res.arrayBuffer();
        pdfBuffer = Buffer.from(arrayBuf);
      } catch (fetchErr: any) {
        throw new BadRequestException(
          `Failed to download CV file: ${fetchErr?.message || fetchErr}`,
        );
      }
    }

    // 1. Extract raw text from PDF
    const extractedText = await this.extractTextFromPdf(pdfBuffer);
    const cleanedText = extractedText.trim();

    if (cleanedText.length < 20) {
      throw new BadRequestException(
        'Could not extract readable text from the uploaded PDF. Please make sure the PDF contains selectable text (not scanned images).',
      );
    }

    // 2. Construct extraction prompt (limit to first 25000 chars to avoid token overflows)
    const truncatedText = cleanedText.slice(0, 25000);

    const prompt = `You are an expert academic resume and CV parser.
Extract structured profile data from the following student/researcher CV text.

CV TEXT:
"""
${truncatedText}
"""

Return a STRICT, VALID JSON object with EXACTLY this shape:
{
  "headline": string or null,
  "bio": string or null,
  "education": [
    {
      "institution": "University / College name",
      "degree": "Degree name, e.g. Bachelor of Science in Computer Science",
      "fieldOfStudy": "Field of study or major, or null",
      "startDate": "YYYY-MM-DD or YYYY or null",
      "endDate": "YYYY-MM-DD or YYYY or null if ongoing/present"
    }
  ],
  "experience": [
    {
      "company": "Company / Organization / Research Lab name",
      "role": "Title / Position",
      "startDate": "YYYY-MM-DD or YYYY or null",
      "endDate": "YYYY-MM-DD or YYYY or null if ongoing/present",
      "description": "Short summary of work and achievements or null"
    }
  ],
  "projects": [
    {
      "title": "Project Title",
      "description": "Short description of project or null",
      "techStack": ["Technology1", "Technology2"]
    }
  ],
  "publications": [
    {
      "title": "Publication / Paper Title",
      "venue": "Conference or Journal or arXiv, or null",
      "year": 2024
    }
  ],
  "skills": ["Skill1", "Skill2"]
}`;

    return this.parseWithLlm(prompt);
  }

  private parseSafeDate(dateVal: any, defaultDate = new Date()): Date {
    if (!dateVal) return defaultDate;
    if (dateVal instanceof Date && !isNaN(dateVal.getTime())) return dateVal;
    if (typeof dateVal === 'number') {
      if (dateVal >= 1970 && dateVal <= 2100) {
        return new Date(dateVal, 8, 1);
      }
    }
    if (typeof dateVal === 'string') {
      const trimmed = dateVal.trim();
      if (/^\d{4}$/.test(trimmed)) {
        return new Date(parseInt(trimmed, 10), 8, 1);
      }
      if (/^\d{4}-\d{2}$/.test(trimmed)) {
        const parsed = new Date(`${trimmed}-01`);
        if (!isNaN(parsed.getTime())) return parsed;
      }
      const parsed = new Date(trimmed);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return defaultDate;
  }

  private parseOptionalDate(dateVal: any): Date | null {
    if (!dateVal) return null;
    if (
      typeof dateVal === 'string' &&
      /present|current|ongoing|now/i.test(dateVal.trim())
    ) {
      return null;
    }
    const parsed = this.parseSafeDate(dateVal, null as any);
    return parsed && !isNaN(parsed.getTime()) ? parsed : null;
  }

  /**
   * Imports reviewed/edited parsed CV data into the database.
   * Additive: appends new education, experience, project, publication rows.
   */
  async importParsedCv(studentId: string, dto: ImportParsedCvDto) {
    const profile = await this.getOrCreateProfile(studentId);

    // 1. Update basic fields if not already populated or if provided
    const updateData: any = {};
    if (dto.headline && !profile.headline) {
      updateData.headline = dto.headline.trim();
    }
    if (dto.bio && !profile.bio) {
      updateData.bio = dto.bio.trim();
    }
    if (dto.skills && Array.isArray(dto.skills) && dto.skills.length > 0) {
      const currentSkills = new Set(profile.skills || []);
      for (const skill of dto.skills) {
        if (typeof skill === 'string' && skill.trim().length > 0) {
          currentSkills.add(skill.trim());
        }
      }
      updateData.skills = Array.from(currentSkills);
    }

    if (Object.keys(updateData).length > 0) {
      await this.prisma.studentProfile.update({
        where: { id: profile.id },
        data: updateData,
      });
    }

    // 2. Add education entries (additive)
    if (dto.education && Array.isArray(dto.education)) {
      for (const edu of dto.education) {
        if (edu.institution && edu.degree) {
          const startDate = this.parseSafeDate(edu.startDate);
          const endDate = this.parseOptionalDate(edu.endDate);
          await this.prisma.education.create({
            data: {
              studentProfileId: profile.id,
              institution: edu.institution.trim(),
              degree: edu.degree.trim(),
              fieldOfStudy: edu.fieldOfStudy ? edu.fieldOfStudy.trim() : null,
              startDate,
              endDate,
              description: edu.description ? edu.description.trim() : null,
            },
          });
        }
      }
    }

    // 3. Add experience entries (additive)
    if (dto.experience && Array.isArray(dto.experience)) {
      for (const exp of dto.experience) {
        if (exp.company && exp.role) {
          const startDate = this.parseSafeDate(exp.startDate);
          const endDate = this.parseOptionalDate(exp.endDate);
          await this.prisma.experience.create({
            data: {
              studentProfileId: profile.id,
              company: exp.company.trim(),
              role: exp.role.trim(),
              startDate,
              endDate,
              description: exp.description ? exp.description.trim() : null,
            },
          });
        }
      }
    }

    // 4. Add project entries (additive)
    if (dto.projects && Array.isArray(dto.projects)) {
      for (const proj of dto.projects) {
        if (proj.title) {
          await this.prisma.project.create({
            data: {
              studentProfileId: profile.id,
              title: proj.title.trim(),
              description: proj.description ? proj.description.trim() : null,
              techStack: Array.isArray(proj.techStack)
                ? proj.techStack.map(String).map((s) => s.trim()).filter(Boolean)
                : [],
              projectUrl: proj.projectUrl ? proj.projectUrl.trim() : null,
            },
          });
        }
      }
    }

    // 5. Add publication entries (additive)
    if (dto.publications && Array.isArray(dto.publications)) {
      for (const pub of dto.publications) {
        if (pub.title) {
          let yearNum: number | null = null;
          if (pub.year) {
            const y = parseInt(String(pub.year).trim(), 10);
            if (!isNaN(y) && y >= 1900 && y <= 2100) {
              yearNum = y;
            }
          }
          await this.prisma.publication.create({
            data: {
              studentProfileId: profile.id,
              title: pub.title.trim(),
              venue: pub.venue ? pub.venue.trim() : null,
              year: yearNum,
              link: pub.link ? pub.link.trim() : null,
            },
          });
        }
      }
    }

    // Return the refreshed full profile with all relations
    return this.getOrCreateProfile(studentId);
  }
}

