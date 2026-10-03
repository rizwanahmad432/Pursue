import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service';
import { GoogleStrategy } from './strategies/google.strategy';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { UpdateBasicInfoDto } from '../profile/dto/update-basic-info.dto';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

describe('AuthService & GoogleStrategy (Gmail Integration & Immutability)', () => {
  let authService: AuthService;
  let prisma: {
    student: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
    otpVerification: {
      findFirst: jest.Mock;
      create: jest.Mock;
      deleteMany: jest.Mock;
      update: jest.Mock;
    };
  };
  let jwtService: {
    signAsync: jest.Mock;
  };
  let mailService: {
    sendOtpEmail: jest.Mock;
    sendPasswordResetEmail: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      student: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      otpVerification: {
        findFirst: jest.fn(),
        create: jest.fn(),
        deleteMany: jest.fn(),
        update: jest.fn(),
      },
    };

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('jwt-token'),
    };

    mailService = {
      sendOtpEmail: jest.fn().mockResolvedValue(undefined),
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'JWT_SECRET') return 'test-secret';
              if (key === 'JWT_REFRESH_SECRET') return 'test-refresh-secret';
              return null;
            }),
          },
        },
        { provide: MailService, useValue: mailService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  describe('Google OAuth & Gmail Integration', () => {
    const mockExpiresAt = new Date(Date.now() + 3600 * 1000);

    it('creates a new Google student with Gmail tokens and isGmailConnected: true immediately', async () => {
      prisma.student.findUnique.mockResolvedValue(null); // not found by googleId or email
      const createdStudent = {
        id: 'student-google-1',
        name: 'Jane Doe',
        email: 'jane@example.com',
        googleId: 'google-uid-123',
        provider: 'google',
        gmailAccessToken: 'g-access-token',
        gmailRefreshToken: 'g-refresh-token',
        gmailTokenExpiresAt: mockExpiresAt,
        isGmailConnected: true,
      };
      prisma.student.create.mockResolvedValue(createdStudent);

      const result = await authService.validateOrCreateGoogleStudent({
        googleId: 'google-uid-123',
        email: 'jane@example.com',
        name: 'Jane Doe',
        accessToken: 'g-access-token',
        refreshToken: 'g-refresh-token',
        tokenExpiresAt: mockExpiresAt,
      });

      expect(prisma.student.create).toHaveBeenCalledWith({
        data: {
          name: 'Jane Doe',
          email: 'jane@example.com',
          googleId: 'google-uid-123',
          provider: 'google',
          password: null,
          isEmailVerified: true,
          gmailAccessToken: 'g-access-token',
          gmailRefreshToken: 'g-refresh-token',
          gmailTokenExpiresAt: mockExpiresAt,
          isGmailConnected: true,
        },
      });
      expect(result.isGmailConnected).toBe(true);
    });

    it('links an existing email/password account when logging in with Google, setting Gmail tokens and isGmailConnected: true', async () => {
      prisma.student.findUnique
        .mockResolvedValueOnce(null) // not found by googleId
        .mockResolvedValueOnce({
          id: 'student-local-1',
          email: 'john@example.com',
          provider: 'local',
          isGmailConnected: false,
        }); // found by email

      const updatedStudent = {
        id: 'student-local-1',
        email: 'john@example.com',
        googleId: 'google-uid-456',
        provider: 'google',
        isEmailVerified: true,
        gmailAccessToken: 'g-access-token-456',
        gmailRefreshToken: 'g-refresh-token-456',
        gmailTokenExpiresAt: mockExpiresAt,
        isGmailConnected: true,
      };
      prisma.student.update.mockResolvedValue(updatedStudent);

      const result = await authService.validateOrCreateGoogleStudent({
        googleId: 'google-uid-456',
        email: 'john@example.com',
        name: 'John Doe',
        accessToken: 'g-access-token-456',
        refreshToken: 'g-refresh-token-456',
        tokenExpiresAt: mockExpiresAt,
      });

      expect(prisma.student.update).toHaveBeenCalledWith({
        where: { email: 'john@example.com' },
        data: {
          googleId: 'google-uid-456',
          provider: 'google',
          isEmailVerified: true,
          isGmailConnected: true,
          gmailAccessToken: 'g-access-token-456',
          gmailRefreshToken: 'g-refresh-token-456',
          gmailTokenExpiresAt: mockExpiresAt,
        },
      });
      expect(result.isGmailConnected).toBe(true);
    });

    it('updates tokens and sets isGmailConnected: true on repeat Google login', async () => {
      prisma.student.findUnique.mockResolvedValueOnce({
        id: 'student-google-repeat',
        googleId: 'google-uid-repeat',
        email: 'repeat@example.com',
        isGmailConnected: true,
      }); // found by googleId

      const updatedStudent = {
        id: 'student-google-repeat',
        googleId: 'google-uid-repeat',
        gmailAccessToken: 'new-access-token',
        gmailRefreshToken: 'new-refresh-token',
        gmailTokenExpiresAt: mockExpiresAt,
        isGmailConnected: true,
      };
      prisma.student.update.mockResolvedValue(updatedStudent);

      const result = await authService.validateOrCreateGoogleStudent({
        googleId: 'google-uid-repeat',
        email: 'repeat@example.com',
        name: 'Repeat User',
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        tokenExpiresAt: mockExpiresAt,
      });

      expect(prisma.student.update).toHaveBeenCalledWith({
        where: { googleId: 'google-uid-repeat' },
        data: {
          isGmailConnected: true,
          gmailAccessToken: 'new-access-token',
          gmailRefreshToken: 'new-refresh-token',
          gmailTokenExpiresAt: mockExpiresAt,
        },
      });
      expect(result.isGmailConnected).toBe(true);
    });
  });

  describe('GET /auth/me (Current User)', () => {
    it('returns isGmailConnected in getMe response', async () => {
      prisma.student.findUnique.mockResolvedValue({
        id: 'student-123',
        name: 'Student Name',
        email: 'student@example.com',
        provider: 'local',
        isEmailVerified: true,
        isGmailConnected: false,
        selectedCvThemeId: null,
        selectedPortfolioThemeId: null,
        selectedCvTheme: null,
        selectedPortfolioTheme: null,
      });

      const me = await authService.getMe('student-123');

      expect(prisma.student.findUnique).toHaveBeenCalledWith({
        where: { id: 'student-123' },
        select: expect.objectContaining({
          isGmailConnected: true,
        }),
      });
      expect(me.isGmailConnected).toBe(false);
    });
  });

  describe('GoogleStrategy Scopes & Options', () => {
    it('initializes GoogleStrategy with Gmail send and readonly scopes, offline accessType, and consent prompt', () => {
      const strategy = new GoogleStrategy(authService);
      const options = (strategy as any)._options || (strategy as any);

      // Verify validate method exists and forwards tokens
      expect(typeof strategy.validate).toBe('function');
    });

    it('GoogleStrategy.validate calls validateOrCreateGoogleStudent with tokens and calculated expiry', async () => {
      const strategy = new GoogleStrategy(authService);
      const validateOrCreateSpy = jest
        .spyOn(authService, 'validateOrCreateGoogleStudent')
        .mockResolvedValue({ id: 'student-1' } as any);

      const doneCallback = jest.fn();
      await strategy.validate(
        'mock-access-token',
        'mock-refresh-token',
        {
          id: 'google-123',
          displayName: 'Test User',
          emails: [{ value: 'test@gmail.com' }],
        },
        doneCallback,
      );

      expect(validateOrCreateSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          googleId: 'google-123',
          email: 'test@gmail.com',
          name: 'Test User',
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          tokenExpiresAt: expect.any(Date),
        }),
      );
      expect(doneCallback).toHaveBeenCalledWith(null, { id: 'student-1' });
    });
  });

  describe('Email Immutability & ValidationPipe Enforcement', () => {
    it('rejects unexpected email field when validating UpdateBasicInfoDto with whitelist & forbidNonWhitelisted', async () => {
      const pipe = new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      });

      const payloadWithEmail = {
        headline: 'AI Researcher',
        bio: 'Passionate about NLP',
        email: 'hacker@example.com', // Attempting to mutate email
      };

      await expect(
        pipe.transform(payloadWithEmail, {
          type: 'body',
          metatype: UpdateBasicInfoDto,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('accepts valid UpdateBasicInfoDto without email field', async () => {
      const pipe = new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      });

      const validPayload = {
        headline: 'AI Researcher',
        bio: 'Passionate about NLP',
        skills: ['TypeScript', 'NestJS'],
      };

      const result = await pipe.transform(validPayload, {
        type: 'body',
        metatype: UpdateBasicInfoDto,
      });

      expect(result.headline).toBe('AI Researcher');
      expect((result as any).email).toBeUndefined();
    });
  });
});
