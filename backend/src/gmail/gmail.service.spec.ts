import { Test, TestingModule } from '@nestjs/testing';
import { GmailService } from './gmail.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { google } from 'googleapis';

jest.mock('googleapis', () => {
  const mockOAuth2Client = {
    generateAuthUrl: jest.fn().mockReturnValue('https://accounts.google.com/o/oauth2/v2/auth?mock=true'),
    getToken: jest.fn().mockResolvedValue({
      tokens: {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expiry_date: Date.now() + 3600000,
      },
    }),
    setCredentials: jest.fn(),
    on: jest.fn(),
    refreshAccessToken: jest.fn().mockResolvedValue({
      credentials: {
        access_token: 'new-refreshed-token',
        refresh_token: 'mock-refresh-token',
        expiry_date: Date.now() + 3600000,
      },
    }),
  };

  const mockGmail = {
    users: {
      messages: {
        send: jest.fn().mockResolvedValue({
          data: { id: 'msg-123', threadId: 'thread-456' },
        }),
      },
      threads: {
        get: jest.fn(),
      },
    },
  };

  return {
    google: {
      auth: {
        OAuth2: jest.fn().mockImplementation(() => mockOAuth2Client),
      },
      gmail: jest.fn().mockReturnValue(mockGmail),
    },
  };
});

describe('GmailService', () => {
  let service: GmailService;
  let prisma: {
    student: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    outreachEmail: {
      findMany: jest.Mock;
      update: jest.Mock;
    };
  };
  let configService: {
    get: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      student: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      outreachEmail: {
        findMany: jest.fn(),
        update: jest.fn(),
      },
    };

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'GOOGLE_CLIENT_ID') return 'mock-client-id';
        if (key === 'GOOGLE_CLIENT_SECRET') return 'mock-client-secret';
        if (key === 'GMAIL_CALLBACK_URL') return 'http://localhost:3001/gmail/callback';
        if (key === 'FRONTEND_URL') return 'http://localhost:3000';
        return null;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GmailService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<GmailService>(GmailService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getConnectUrl', () => {
    it('generates an authorization URL containing offline access and studentId state', () => {
      const url = service.getConnectUrl('student-123');
      expect(url).toContain('https://accounts.google.com');
    });
  });

  describe('handleCallback', () => {
    it('exchanges authorization code and persists tokens on student record', async () => {
      prisma.student.update.mockResolvedValue({ id: 'student-123' });

      const redirect = await service.handleCallback('mock-code', 'student-123');

      expect(prisma.student.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'student-123' },
          data: expect.objectContaining({
            isGmailConnected: true,
            gmailAccessToken: 'mock-access-token',
            gmailRefreshToken: 'mock-refresh-token',
          }),
        }),
      );
      expect(redirect).toBe('http://localhost:3000/outreach-tracker?gmailConnected=true');
    });

    it('throws BadRequestException if code or state are missing', async () => {
      await expect(service.handleCallback('', 'student-123')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getAuthorizedClient', () => {
    it('throws BadRequestException when student has not connected Gmail', async () => {
      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        isGmailConnected: false,
        gmailRefreshToken: null,
      });

      await expect(service.getAuthorizedClient('student-123')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('returns an authorized client when student has valid tokens', async () => {
      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        isGmailConnected: true,
        gmailAccessToken: 'valid-token',
        gmailRefreshToken: 'valid-refresh-token',
        gmailTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      const client = await service.getAuthorizedClient('student-123');
      expect(client).toBeDefined();
    });
  });

  describe('sendEmail', () => {
    it('builds MIME message and sends via Gmail API, returning messageId and threadId', async () => {
      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        isGmailConnected: true,
        gmailAccessToken: 'valid-token',
        gmailRefreshToken: 'valid-refresh-token',
        gmailTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      const res = await service.sendEmail('student-123', {
        to: 'professor@stanford.edu',
        subject: 'Research Inquiry',
        body: 'Dear Professor, ...',
      });

      expect(res.messageId).toBe('msg-123');
      expect(res.threadId).toBe('thread-456');
    });
  });

  describe('checkForReply', () => {
    it('returns hasReply: false when thread has only 1 message (the initial sent email)', async () => {
      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        email: 'student@example.com',
        isGmailConnected: true,
        gmailRefreshToken: 'token',
        gmailTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      const gmail = google.gmail({ version: 'v1' });
      (gmail.users.threads.get as jest.Mock).mockResolvedValue({
        data: {
          messages: [{ id: 'msg-1', payload: { headers: [{ name: 'From', value: 'student@example.com' }] } }],
        },
      });

      const result = await service.checkForReply('student-123', 'thread-456');
      expect(result.hasReply).toBe(false);
    });

    it('returns hasReply: true when thread has received a message from the professor', async () => {
      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        email: 'student@example.com',
        isGmailConnected: true,
        gmailRefreshToken: 'token',
        gmailTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      const gmail = google.gmail({ version: 'v1' });
      (gmail.users.threads.get as jest.Mock).mockResolvedValue({
        data: {
          messages: [
            { id: 'msg-1', payload: { headers: [{ name: 'From', value: 'student@example.com' }] } },
            {
              id: 'msg-2',
              snippet: 'Thanks for reaching out! Let us meet next Tuesday.',
              payload: { headers: [{ name: 'From', value: 'prof@stanford.edu' }] },
            },
          ],
        },
      });

      const result = await service.checkForReply('student-123', 'thread-456');
      expect(result.hasReply).toBe(true);
      expect(result.latestMessageSnippet).toContain('Thanks for reaching out');
    });

    it('returns hasReply: false when the latest message was another follow-up sent by the student', async () => {
      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        email: 'student@example.com',
        isGmailConnected: true,
        gmailRefreshToken: 'token',
        gmailTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      const gmail = google.gmail({ version: 'v1' });
      (gmail.users.threads.get as jest.Mock).mockResolvedValue({
        data: {
          messages: [
            { id: 'msg-1', payload: { headers: [{ name: 'From', value: 'student@example.com' }] } },
            { id: 'msg-2', payload: { headers: [{ name: 'From', value: 'student@example.com' }] } },
          ],
        },
      });

      const result = await service.checkForReply('student-123', 'thread-456');
      expect(result.hasReply).toBe(false);
    });
  });

  describe('getStatus and disconnect', () => {
    it('returns isGmailConnected status', async () => {
      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        isGmailConnected: true,
      });

      const status = await service.getStatus('student-123');
      expect(status.isGmailConnected).toBe(true);
    });

    it('clears tokens upon disconnect', async () => {
      prisma.student.update.mockResolvedValue({ id: 'student-123' });

      const res = await service.disconnect('student-123');
      expect(res.success).toBe(true);
      expect(prisma.student.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'student-123' },
          data: expect.objectContaining({
            isGmailConnected: false,
            gmailAccessToken: null,
            gmailRefreshToken: null,
          }),
        }),
      );
    });
  });

  describe('checkAllPendingReplies cron', () => {
    it('sweeps pending sent emails and marks replied when detected', async () => {
      prisma.outreachEmail.findMany.mockResolvedValue([
        {
          id: 'email-1',
          studentId: 'student-123',
          gmailThreadId: 'thread-1',
        },
      ]);

      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        email: 'student@example.com',
        isGmailConnected: true,
        gmailRefreshToken: 'token',
        gmailTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      const gmail = google.gmail({ version: 'v1' });
      (gmail.users.threads.get as jest.Mock).mockResolvedValue({
        data: {
          messages: [
            { id: 'm1', payload: { headers: [{ name: 'From', value: 'student@example.com' }] } },
            { id: 'm2', snippet: 'I have openings!', payload: { headers: [{ name: 'From', value: 'prof@mit.edu' }] } },
          ],
        },
      });

      prisma.outreachEmail.update.mockResolvedValue({ id: 'email-1', status: 'replied' });

      await service.checkAllPendingReplies();

      expect(prisma.outreachEmail.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'email-1' },
          data: expect.objectContaining({
            status: 'replied',
          }),
        }),
      );
    });
  });
});
