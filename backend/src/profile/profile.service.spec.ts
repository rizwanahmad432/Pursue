import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { PrismaService } from '../prisma/prisma.service';

import { ConfigService } from '@nestjs/config';
import { UploadService } from '../upload/upload.service';

describe('ProfileService', () => {
  let service: ProfileService;
  let uploadService: {
    uploadFile: jest.Mock;
    deleteFile: jest.Mock;
  };
  let configService: {
    get: jest.Mock;
  };
  let prisma: {
    studentProfile: {
      findUnique: jest.Mock;
      create: jest.Mock;
      upsert: jest.Mock;
      update: jest.Mock;
    };
    education: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    experience: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    project: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    publication: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    uploadService = {
      uploadFile: jest.fn(),
      deleteFile: jest.fn(),
    };
    configService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'GEMINI_API_KEY') return 'mock-gemini-key';
        if (key === 'GROQ_API_KEY') return 'mock-groq-key';
        return null;
      }),
    };
    prisma = {
      studentProfile: {
        findUnique: jest.fn(),
        create: jest.fn(),
        upsert: jest.fn(),
        update: jest.fn(),
      },
      education: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      experience: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      project: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      publication: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfileService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
        { provide: UploadService, useValue: uploadService },
      ],
    }).compile();

    service = module.get<ProfileService>(ProfileService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getOrCreateProfile', () => {
    it('returns existing profile if found', async () => {
      const mockProfile = { id: 'prof-1', studentId: 'stud-1', currentStep: 1 };
      prisma.studentProfile.findUnique.mockResolvedValue(mockProfile);

      const result = await service.getOrCreateProfile('stud-1');
      expect(result).toEqual(mockProfile);
      expect(prisma.studentProfile.create).not.toHaveBeenCalled();
    });

    it('creates new profile if not found', async () => {
      prisma.studentProfile.findUnique.mockResolvedValue(null);
      const createdProfile = { id: 'prof-2', studentId: 'stud-2', currentStep: 1 };
      prisma.studentProfile.create.mockResolvedValue(createdProfile);

      const result = await service.getOrCreateProfile('stud-2');
      expect(result).toEqual(createdProfile);
      expect(prisma.studentProfile.create).toHaveBeenCalledWith({
        data: { studentId: 'stud-2', currentStep: 1 },
        include: {
          education: true,
          experience: true,
          projects: true,
          publications: true,
        },
      });
    });
  });

  describe('updateCurrentStep', () => {
    it('throws BadRequestException if step < 1', async () => {
      await expect(service.updateCurrentStep('stud-1', 0)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws BadRequestException if skipping beyond currentStep + 1', async () => {
      prisma.studentProfile.findUnique.mockResolvedValue({
        id: 'prof-1',
        studentId: 'stud-1',
        currentStep: 2,
      });

      await expect(service.updateCurrentStep('stud-1', 4)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('allows advancing to currentStep + 1 or returning to earlier step', async () => {
      prisma.studentProfile.findUnique.mockResolvedValue({
        id: 'prof-1',
        studentId: 'stud-1',
        currentStep: 2,
      });
      prisma.studentProfile.update.mockResolvedValue({
        id: 'prof-1',
        currentStep: 3,
      });

      const result = await service.updateCurrentStep('stud-1', 3);
      expect(result).toEqual({ id: 'prof-1', currentStep: 3 });
      expect(prisma.studentProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { studentId: 'stud-1' },
          data: { currentStep: 3 },
        }),
      );
    });
  });

  describe('ownership verification', () => {
    it('throws NotFoundException if education record does not exist', async () => {
      prisma.education.findUnique.mockResolvedValue(null);

      await expect(
        service.updateEducation('stud-1', 'edu-999', { institution: 'MIT' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException if education record belongs to another student', async () => {
      prisma.education.findUnique.mockResolvedValue({
        id: 'edu-1',
        studentProfile: { studentId: 'other-student' },
      });

      await expect(
        service.updateEducation('stud-1', 'edu-1', { institution: 'MIT' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('successfully deletes education if owned by requesting student', async () => {
      prisma.education.findUnique.mockResolvedValue({
        id: 'edu-1',
        studentProfile: { studentId: 'stud-1' },
      });
      prisma.education.delete.mockResolvedValue({ id: 'edu-1' });

      const result = await service.deleteEducation('stud-1', 'edu-1');
      expect(result).toEqual({ id: 'edu-1' });
      expect(prisma.education.delete).toHaveBeenCalledWith({
        where: { id: 'edu-1' },
      });
    });
  });

  describe('updateApplicationPreferences', () => {
    it('upserts student application preferences', async () => {
      const dto = {
        targetDegree: 'PhD',
        targetField: 'Machine Learning',
        targetCountry: 'United States',
      };

      prisma.studentProfile.upsert.mockResolvedValue({
        id: 'prof-1',
        studentId: 'stud-1',
        targetDegree: 'PhD',
        targetField: 'Machine Learning',
        targetCountry: 'United States',
      });

      const result = await service.updateApplicationPreferences('stud-1', dto);

      expect(prisma.studentProfile.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { studentId: 'stud-1' },
          create: expect.objectContaining({
            studentId: 'stud-1',
            targetDegree: 'PhD',
            targetField: 'Machine Learning',
            targetCountry: 'United States',
          }),
          update: expect.objectContaining({
            targetDegree: 'PhD',
            targetField: 'Machine Learning',
            targetCountry: 'United States',
          }),
        }),
      );
      expect(result.targetField).toBe('Machine Learning');
    });
  });

  describe('uploadPhoto', () => {
    it('uploads photo and deletes previous photo if publicId exists', async () => {
      prisma.studentProfile.findUnique.mockResolvedValue({
        id: 'prof-1',
        studentId: 'stud-1',
        photoPublicId: 'old-photo-id',
      });
      uploadService.uploadFile.mockResolvedValue({
        url: 'https://cloudinary.com/new-photo.jpg',
        publicId: 'new-photo-id',
      });
      prisma.studentProfile.update.mockResolvedValue({
        id: 'prof-1',
        photoUrl: 'https://cloudinary.com/new-photo.jpg',
        photoPublicId: 'new-photo-id',
      });

      const mockFile = {
        buffer: Buffer.from('fake-image-bytes'),
      } as any;

      const result = await service.uploadPhoto('stud-1', mockFile);

      expect(uploadService.deleteFile).toHaveBeenCalledWith('old-photo-id', 'image');
      expect(uploadService.uploadFile).toHaveBeenCalledWith(
        mockFile.buffer,
        'photos',
        'image',
      );
      expect(prisma.studentProfile.update).toHaveBeenCalledWith({
        where: { id: 'prof-1' },
        data: {
          photoUrl: 'https://cloudinary.com/new-photo.jpg',
          photoPublicId: 'new-photo-id',
        },
      });
      expect(result).toEqual({ photoUrl: 'https://cloudinary.com/new-photo.jpg' });
    });
  });

  describe('uploadCv', () => {
    it('uploads CV and deletes old uploaded CV if exists', async () => {
      prisma.studentProfile.findUnique.mockResolvedValue({
        id: 'prof-1',
        studentId: 'stud-1',
        uploadedCvPublicId: 'old-cv-id',
      });
      uploadService.uploadFile.mockResolvedValue({
        url: 'https://cloudinary.com/new-cv.pdf',
        publicId: 'new-cv-id',
      });
      prisma.studentProfile.update.mockResolvedValue({
        id: 'prof-1',
        uploadedCvUrl: 'https://cloudinary.com/new-cv.pdf',
        uploadedCvPublicId: 'new-cv-id',
      });

      const mockFile = {
        buffer: Buffer.from('fake-pdf-bytes'),
      } as any;

      const result = await service.uploadCv('stud-1', mockFile);

      expect(uploadService.deleteFile).toHaveBeenCalledWith('old-cv-id', 'raw');
      expect(uploadService.uploadFile).toHaveBeenCalledWith(
        mockFile.buffer,
        'cvs',
        'raw',
      );
      expect(result).toEqual({ uploadedCvUrl: 'https://cloudinary.com/new-cv.pdf' });
    });
  });

  describe('updateCvPreference', () => {
    it('throws BadRequestException if enabling uploaded CV without an uploaded CV file', async () => {
      prisma.studentProfile.findUnique.mockResolvedValue({
        id: 'prof-1',
        studentId: 'stud-1',
        uploadedCvUrl: null,
      });

      await expect(service.updateCvPreference('stud-1', true)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('toggles useUploadedCv successfully when uploaded CV exists', async () => {
      prisma.studentProfile.findUnique.mockResolvedValue({
        id: 'prof-1',
        studentId: 'stud-1',
        uploadedCvUrl: 'https://cloudinary.com/cv.pdf',
      });
      prisma.studentProfile.update.mockResolvedValue({
        id: 'prof-1',
        useUploadedCv: true,
      });

      const result = await service.updateCvPreference('stud-1', true);
      expect(result).toEqual({ useUploadedCv: true });
    });
  });

  describe('importParsedCv', () => {
    it('appends education, experience, project, publication and updates skills additively', async () => {
      const existingProfile = {
        id: 'prof-1',
        studentId: 'stud-1',
        headline: null,
        bio: 'Existing bio',
        skills: ['Python'],
      };
      prisma.studentProfile.findUnique.mockResolvedValue(existingProfile);
      prisma.studentProfile.update.mockResolvedValue({
        ...existingProfile,
        headline: 'AI Researcher',
        skills: ['Python', 'TypeScript', 'PyTorch'],
      });

      const importDto = {
        headline: 'AI Researcher',
        skills: ['TypeScript', 'PyTorch'],
        education: [
          {
            institution: 'MIT',
            degree: 'BS CS',
            fieldOfStudy: 'Computer Science',
            startDate: '2020-09-01',
            endDate: '2024-06-01',
          },
        ],
        experience: [
          {
            company: 'Google',
            role: 'Research Intern',
            startDate: '2023-06-01',
            endDate: null,
          },
        ],
        projects: [
          {
            title: 'Vision LLM',
            description: 'Transformer vision model',
            techStack: ['PyTorch'],
          },
        ],
        publications: [
          {
            title: 'Efficient Attention',
            venue: 'NeurIPS',
            year: 2024,
          },
        ],
      };

      await service.importParsedCv('stud-1', importDto);

      expect(prisma.studentProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'prof-1' },
          data: expect.objectContaining({
            headline: 'AI Researcher',
            skills: expect.arrayContaining(['Python', 'TypeScript', 'PyTorch']),
          }),
        }),
      );

      expect(prisma.education.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          studentProfileId: 'prof-1',
          institution: 'MIT',
          degree: 'BS CS',
        }),
      });

      expect(prisma.experience.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          studentProfileId: 'prof-1',
          company: 'Google',
          role: 'Research Intern',
        }),
      });

      expect(prisma.project.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          studentProfileId: 'prof-1',
          title: 'Vision LLM',
        }),
      });

      expect(prisma.publication.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          studentProfileId: 'prof-1',
          title: 'Efficient Attention',
          year: 2024,
        }),
      });
    });
  });
});
