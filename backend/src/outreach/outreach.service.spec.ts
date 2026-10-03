import { Test, TestingModule } from '@nestjs/testing';
import { OutreachService } from './outreach.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, ForbiddenException, HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { GmailService } from '../gmail/gmail.service';

jest.mock('@google/generative-ai');

describe('OutreachService', () => {
  let service: OutreachService;
  let prisma: {
    student: { findUnique: jest.Mock };
    professor: { findUnique: jest.Mock; findFirst: jest.Mock };
    outreachEmail: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
    };
  };
  let configService: {
    get: jest.Mock;
  };
  let gmailService: {
    sendEmail: jest.Mock;
  };

  const originalFetch = global.fetch;

  beforeEach(async () => {
    prisma = {
      student: { findUnique: jest.fn() },
      professor: { findUnique: jest.fn(), findFirst: jest.fn() },
      outreachEmail: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'GEMINI_API_KEY') return 'mock-gemini-key';
        if (key === 'GROQ_API_KEY') return 'mock-groq-key';
        if (key === 'OPENROUTER_API_KEY') return 'mock-openrouter-key';
        if (key === 'HUGGINGFACE_API_KEY') return 'mock-hf-key';
        if (key === 'OLLAMA_BASE_URL') return 'http://localhost:11434';
        if (key === 'OLLAMA_MODEL') return 'llama3.1';
        return null;
      }),
    };

    gmailService = {
      sendEmail: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OutreachService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
        { provide: GmailService, useValue: gmailService },
      ],
    }).compile();

    service = module.get<OutreachService>(OutreachService);
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.clearAllMocks();
  });

  const mockStudent = {
    id: 'student-123',
    name: 'Alice Johnson',
    profile: {
      targetDegree: 'PhD',
      targetField: 'Machine Learning',
      headline: 'Aspiring AI Researcher',
      education: [
        {
          degree: 'BS in Computer Science',
          institution: 'State University',
          fieldOfStudy: 'Computer Science',
        },
      ],
      projects: [{ title: 'Autonomous Drone Navigation', description: 'Deep RL for obstacle avoidance' }],
      publications: [],
      skills: ['Python', 'PyTorch', 'ROS'],
    },
  };

  const mockProfessor = {
    id: 'prof-456',
    name: 'Prof. John Doe',
    title: 'Dr.',
    university: 'MIT',
    country: 'United States',
    department: 'EECS',
    researchInterests: ['Robotics', 'Reinforcement Learning'],
    papers: [
      {
        id: 'paper-1',
        title: 'Deep Reinforcement Learning in Physical Systems',
        year: 2024,
        venue: 'ICRA',
        citations: 120,
      },
    ],
  };

  describe('generateEmailDraft', () => {
    it('generates an email draft using Gemini and saves to database', async () => {
      prisma.student.findUnique.mockResolvedValue(mockStudent);
      prisma.professor.findUnique.mockResolvedValue(mockProfessor);

      const mockGeminiJson = JSON.stringify({
        subject: 'Prospective PhD Student Inquiry - Robotics & RL',
        body: 'Dear Dr. Doe,\n\nI recently read your paper on Deep Reinforcement Learning in Physical Systems with great interest...',
      });

      // Mock Gemini SDK response
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.prototype.getGenerativeModel = jest.fn().mockReturnValue({
        generateContent: jest.fn().mockResolvedValue({
          response: {
            text: () => mockGeminiJson,
          },
        }),
      });

      prisma.outreachEmail.create.mockResolvedValue({
        id: 'email-1',
        studentId: 'student-123',
        professorId: 'prof-456',
        subject: 'Prospective PhD Student Inquiry - Robotics & RL',
        body: 'Dear Dr. Doe,\n\nI recently read your paper...',
        status: 'drafted',
        generatedAt: new Date(),
        professor: mockProfessor,
      });

      const result = await service.generateEmailDraft('student-123', 'prof-456');

      expect(result.id).toBe('email-1');
      expect(result.subject).toContain('PhD');
      expect(prisma.outreachEmail.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            studentId: 'student-123',
            professorId: 'prof-456',
            status: 'drafted',
          }),
        }),
      );
    });

    it('falls back to Groq when Gemini throws an error or fails', async () => {
      prisma.student.findUnique.mockResolvedValue(mockStudent);
      prisma.professor.findUnique.mockResolvedValue(mockProfessor);

      // Force Gemini to throw
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.prototype.getGenerativeModel = jest.fn().mockReturnValue({
        generateContent: jest.fn().mockRejectedValue(new Error('Gemini rate limit 429')),
      });

      // Mock Groq fetch
      const mockGroqResponse = {
        choices: [
          {
            message: {
              content: JSON.stringify({
                subject: 'Inquiry regarding PhD Opportunities in Your Group',
                body: 'Dear Dr. Doe,\n\nI hope this email finds you well. Having read your publication...',
              }),
            },
          },
        ],
      };

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => mockGroqResponse,
      } as any);

      prisma.outreachEmail.create.mockResolvedValue({
        id: 'email-groq-1',
        studentId: 'student-123',
        professorId: 'prof-456',
        subject: 'Inquiry regarding PhD Opportunities in Your Group',
        body: 'Dear Dr. Doe...',
        status: 'drafted',
        generatedAt: new Date(),
        professor: mockProfessor,
      });

      const result = await service.generateEmailDraft('student-123', 'prof-456');

      expect(result.id).toBe('email-groq-1');
      expect(result.subject).toContain('PhD Opportunities');
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.groq.com/openai/v1/chat/completions',
        expect.objectContaining({ method: 'POST' }),
      );
    });

    it('falls back to OpenRouter when Gemini and Groq fail', async () => {
      prisma.student.findUnique.mockResolvedValue(mockStudent);
      prisma.professor.findUnique.mockResolvedValue(mockProfessor);

      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.prototype.getGenerativeModel = jest.fn().mockReturnValue({
        generateContent: jest.fn().mockRejectedValue(new Error('Gemini rate limit 429')),
      });

      const mockOpenRouterResponse = {
        choices: [
          {
            message: {
              content: JSON.stringify({
                subject: 'Inquiry regarding PhD Opportunities via OpenRouter',
                body: 'Dear Dr. Doe,\n\nI am reaching out via OpenRouter...',
              }),
            },
          },
        ],
      };

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('groq.com')) {
          return Promise.resolve({ ok: false, status: 500, text: async () => 'Groq down' });
        }
        if (url.includes('openrouter.ai')) {
          return Promise.resolve({ ok: true, json: async () => mockOpenRouterResponse });
        }
        return Promise.reject(new Error(`Unexpected url: ${url}`));
      });

      prisma.outreachEmail.create.mockResolvedValue({
        id: 'email-openrouter-1',
        studentId: 'student-123',
        professorId: 'prof-456',
        subject: 'Inquiry regarding PhD Opportunities via OpenRouter',
        body: 'Dear Dr. Doe...',
        status: 'drafted',
        generatedAt: new Date(),
        professor: mockProfessor,
      });

      const result = await service.generateEmailDraft('student-123', 'prof-456');

      expect(result.id).toBe('email-openrouter-1');
      expect(result.subject).toContain('OpenRouter');
    });

    it('falls back to Hugging Face when Gemini, Groq, and OpenRouter fail', async () => {
      prisma.student.findUnique.mockResolvedValue(mockStudent);
      prisma.professor.findUnique.mockResolvedValue(mockProfessor);

      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.prototype.getGenerativeModel = jest.fn().mockReturnValue({
        generateContent: jest.fn().mockRejectedValue(new Error('Gemini error')),
      });

      const mockHfText = JSON.stringify({
        subject: 'Inquiry regarding PhD Opportunities via Hugging Face',
        body: 'Dear Dr. Doe,\n\nI am reaching out via Hugging Face...',
      });

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('groq.com') || url.includes('openrouter.ai')) {
          return Promise.resolve({ ok: false, status: 500, text: async () => 'Error' });
        }
        if (url.includes('huggingface.co')) {
          return Promise.resolve({
            ok: true,
            json: async () => [{ generated_text: mockHfText }],
          });
        }
        return Promise.reject(new Error(`Unexpected url: ${url}`));
      });

      prisma.outreachEmail.create.mockResolvedValue({
        id: 'email-hf-1',
        studentId: 'student-123',
        professorId: 'prof-456',
        subject: 'Inquiry regarding PhD Opportunities via Hugging Face',
        body: 'Dear Dr. Doe...',
        status: 'drafted',
        generatedAt: new Date(),
        professor: mockProfessor,
      });

      const result = await service.generateEmailDraft('student-123', 'prof-456');

      expect(result.id).toBe('email-hf-1');
      expect(result.subject).toContain('Hugging Face');
    });

    it('falls back to Ollama when Gemini, Groq, OpenRouter, and Hugging Face fail', async () => {
      prisma.student.findUnique.mockResolvedValue(mockStudent);
      prisma.professor.findUnique.mockResolvedValue(mockProfessor);

      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.prototype.getGenerativeModel = jest.fn().mockReturnValue({
        generateContent: jest.fn().mockRejectedValue(new Error('Gemini error')),
      });

      const mockOllamaResponse = {
        response: JSON.stringify({
          subject: 'Inquiry regarding PhD Opportunities via Ollama',
          body: 'Dear Dr. Doe,\n\nI am reaching out via local Ollama...',
        }),
      };

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('groq.com') || url.includes('openrouter.ai') || url.includes('huggingface.co')) {
          return Promise.resolve({ ok: false, status: 500, text: async () => 'Provider error' });
        }
        if (url.includes(':11434/api/generate')) {
          return Promise.resolve({ ok: true, json: async () => mockOllamaResponse });
        }
        return Promise.reject(new Error(`Unexpected url: ${url}`));
      });

      prisma.outreachEmail.create.mockResolvedValue({
        id: 'email-ollama-1',
        studentId: 'student-123',
        professorId: 'prof-456',
        subject: 'Inquiry regarding PhD Opportunities via Ollama',
        body: 'Dear Dr. Doe...',
        status: 'drafted',
        generatedAt: new Date(),
        professor: mockProfessor,
      });

      const result = await service.generateEmailDraft('student-123', 'prof-456');

      expect(result.id).toBe('email-ollama-1');
      expect(result.subject).toContain('Ollama');
    });

    it('throws 503 SERVICE_UNAVAILABLE when all 5 providers fail', async () => {
      prisma.student.findUnique.mockResolvedValue(mockStudent);
      prisma.professor.findUnique.mockResolvedValue(mockProfessor);

      // Gemini fails
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.prototype.getGenerativeModel = jest.fn().mockReturnValue({
        generateContent: jest.fn().mockRejectedValue(new Error('Gemini quota exceeded')),
      });

      // Groq, OpenRouter, Hugging Face, Ollama fail
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => 'Service error',
      } as any);

      await expect(service.generateEmailDraft('student-123', 'prof-456')).rejects.toThrow(
        HttpException,
      );
      await expect(service.generateEmailDraft('student-123', 'prof-456')).rejects.toMatchObject({
        status: HttpStatus.SERVICE_UNAVAILABLE,
      });
    });
  });

  describe('regenerateEmail', () => {
    it('verifies ownership and re-generates an existing draft with updated timestamp', async () => {
      const existingDraft = {
        id: 'draft-99',
        studentId: 'student-123',
        professorId: 'prof-456',
        subject: 'Old Subject',
        body: 'Old Body',
        status: 'drafted',
        professor: mockProfessor,
      };

      prisma.outreachEmail.findUnique.mockResolvedValue(existingDraft);
      prisma.student.findUnique.mockResolvedValue(mockStudent);

      const { GoogleGenerativeAI } = require('@google/generative-ai');
      GoogleGenerativeAI.prototype.getGenerativeModel = jest.fn().mockReturnValue({
        generateContent: jest.fn().mockResolvedValue({
          response: {
            text: () =>
              JSON.stringify({
                subject: 'Fresh Subject Variation',
                body: 'Fresh body variation with novel angle...',
              }),
          },
        }),
      });

      prisma.outreachEmail.update.mockResolvedValue({
        ...existingDraft,
        subject: 'Fresh Subject Variation',
        body: 'Fresh body variation with novel angle...',
        generatedAt: new Date(),
        lastEditedAt: new Date(),
      });

      const result = await service.regenerateEmail('draft-99', 'student-123');

      expect(result.id).toBe('draft-99');
      expect(result.subject).toBe('Fresh Subject Variation');
      expect(prisma.outreachEmail.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'draft-99' },
          data: expect.objectContaining({
            subject: 'Fresh Subject Variation',
          }),
        }),
      );
    });

    it('throws ForbiddenException if studentId does not match existing draft', async () => {
      prisma.outreachEmail.findUnique.mockResolvedValue({
        id: 'draft-99',
        studentId: 'other-student-456',
        professor: mockProfessor,
      });

      await expect(service.regenerateEmail('draft-99', 'student-123')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('updateDraft', () => {
    it('updates subject and body for the owning student', async () => {
      prisma.outreachEmail.findUnique.mockResolvedValue({
        id: 'draft-1',
        studentId: 'student-123',
      });

      prisma.outreachEmail.update.mockResolvedValue({
        id: 'draft-1',
        subject: 'Manually Edited Subject',
        body: 'Manually edited body',
        professor: mockProfessor,
      });

      const res = await service.updateDraft('draft-1', 'student-123', {
        subject: 'Manually Edited Subject',
        body: 'Manually edited body',
      });

      expect(res.subject).toBe('Manually Edited Subject');
      expect(prisma.outreachEmail.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'draft-1' },
          data: {
            subject: 'Manually Edited Subject',
            body: 'Manually edited body',
          },
        }),
      );
    });
  });

  describe('markAsSent', () => {
    it('sets status to sent and sets sentAt date', async () => {
      prisma.outreachEmail.findUnique.mockResolvedValue({
        id: 'draft-1',
        studentId: 'student-123',
      });

      prisma.outreachEmail.update.mockResolvedValue({
        id: 'draft-1',
        status: 'sent',
        sentAt: new Date(),
        professor: mockProfessor,
      });

      const res = await service.markAsSent('draft-1', 'student-123');

      expect(res.status).toBe('sent');
      expect(prisma.outreachEmail.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'draft-1' },
          data: expect.objectContaining({
            status: 'sent',
          }),
        }),
      );
    });
  });

  describe('sendViaGmail', () => {
    it('sends email via Gmail API and records messageId and threadId', async () => {
      const mockProfWithEmail = {
        ...mockProfessor,
        email: 'prof.doe@mit.edu',
      };

      prisma.outreachEmail.findUnique.mockResolvedValue({
        id: 'draft-1',
        studentId: 'student-123',
        subject: 'Research Inquiry',
        body: 'Email Body',
        professor: mockProfWithEmail,
      });

      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        isGmailConnected: true,
      });

      gmailService.sendEmail.mockResolvedValue({
        messageId: 'msg-abc',
        threadId: 'thread-xyz',
      });

      prisma.outreachEmail.update.mockResolvedValue({
        id: 'draft-1',
        status: 'sent',
        gmailThreadId: 'thread-xyz',
        gmailMessageId: 'msg-abc',
        professor: mockProfWithEmail,
      });

      const res = await service.sendViaGmail('draft-1', 'student-123');

      expect(gmailService.sendEmail).toHaveBeenCalledWith('student-123', {
        to: 'prof.doe@mit.edu',
        subject: 'Research Inquiry',
        body: 'Email Body',
      });
      expect(res.status).toBe('sent');
      expect(res.gmailThreadId).toBe('thread-xyz');
    });

    it('throws BadRequestException if professor has no public email', async () => {
      const mockProfWithoutEmail = {
        ...mockProfessor,
        email: null,
      };

      prisma.outreachEmail.findUnique.mockResolvedValue({
        id: 'draft-1',
        studentId: 'student-123',
        professor: mockProfWithoutEmail,
      });

      await expect(service.sendViaGmail('draft-1', 'student-123')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws BadRequestException if student has not connected Gmail', async () => {
      const mockProfWithEmail = {
        ...mockProfessor,
        email: 'prof.doe@mit.edu',
      };

      prisma.outreachEmail.findUnique.mockResolvedValue({
        id: 'draft-1',
        studentId: 'student-123',
        professor: mockProfWithEmail,
      });

      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        isGmailConnected: false,
      });

      await expect(service.sendViaGmail('draft-1', 'student-123')).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});

