import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { RegisterDto, VerifyOtpDto, ResetPasswordDto } from './dto/auth.dto';

export interface GoogleStudentPayload {
  googleId: string;
  email: string;
  name: string;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly mailService: MailService,
  ) {}

  // ─── Email / Password ─────────────────────────────────────────────────────

  async register(dto: RegisterDto) {
    const existing = await this.prisma.student.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const fullName =
      dto.name ||
      `${dto.firstName || ''} ${dto.lastName || ''}`.trim() ||
      'Student';

    await this.prisma.student.create({
      data: {
        name: fullName,
        email: dto.email,
        password: hashedPassword,
        provider: 'local',
        isEmailVerified: false,
      },
    });

    // Generate random 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Delete any previous OTP rows for this email
    await this.prisma.otpVerification.deleteMany({
      where: { email: dto.email },
    });

    // Save new OTP record valid for 10 minutes
    await this.prisma.otpVerification.create({
      data: {
        email: dto.email,
        otp: hashedOtp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    // Send plain OTP via email
    await this.mailService.sendOtpEmail(dto.email, otp);

    return {
      message: 'OTP sent to email',
      email: dto.email,
    };
  }

  async validateStudent(email: string, password: string) {
    const student = await this.prisma.student.findUnique({
      where: { email },
    });
    if (!student || !student.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return student;
  }

  async login(student: { id: string; email: string; isEmailVerified: boolean }) {
    if (!student.isEmailVerified) {
      throw new ForbiddenException('Please verify your email first');
    }

    return this.generateTokens(student.id, student.email);
  }

  // ─── OTP Verification ──────────────────────────────────────────────────────

  async verifyOtp(dto: VerifyOtpDto) {
    const { email, otp } = dto;

    const verification = await this.prisma.otpVerification.findFirst({
      where: { email },
      orderBy: { createdAt: 'desc' },
    });

    if (!verification) {
      throw new BadRequestException('OTP expired or not found');
    }

    if (new Date() > verification.expiresAt) {
      throw new BadRequestException('OTP expired');
    }

    if (verification.attempts >= 5) {
      throw new BadRequestException('Too many attempts, request a new OTP');
    }

    const isMatch = await bcrypt.compare(otp, verification.otp);
    if (!isMatch) {
      await this.prisma.otpVerification.update({
        where: { id: verification.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid OTP');
    }

    const student = await this.prisma.student.findUnique({
      where: { email },
    });
    if (!student) {
      throw new NotFoundException('Student account not found');
    }

    // Mark email as verified
    await this.prisma.student.update({
      where: { email },
      data: { isEmailVerified: true },
    });

    // Delete used OTP record
    await this.prisma.otpVerification.deleteMany({
      where: { email },
    });

    // Issue tokens for automatic login
    return this.generateTokens(student.id, student.email);
  }

  async resendOtp(email: string) {
    const student = await this.prisma.student.findUnique({
      where: { email },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    if (student.isEmailVerified) {
      throw new BadRequestException('Email already verified');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await this.prisma.otpVerification.deleteMany({
      where: { email },
    });

    await this.prisma.otpVerification.create({
      data: {
        email,
        otp: hashedOtp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    await this.mailService.sendOtpEmail(email, otp);

    return {
      message: 'OTP sent to email',
      email,
    };
  }

  // ─── Password Reset ────────────────────────────────────────────────────────

  async forgotPassword(email: string) {
    const student = await this.prisma.student.findUnique({
      where: { email },
    });

    if (!student) {
      throw new NotFoundException('No account found with this email address');
    }

    if (student.provider === 'google' && !student.password) {
      throw new BadRequestException(
        'This account was registered using Google Sign-in. Please log in with Google.',
      );
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await this.prisma.otpVerification.deleteMany({
      where: { email },
    });

    await this.prisma.otpVerification.create({
      data: {
        email,
        otp: hashedOtp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    await this.mailService.sendPasswordResetEmail(email, otp);

    return {
      message: 'Password reset code sent to email',
      email,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const { email, otp, newPassword } = dto;

    const verification = await this.prisma.otpVerification.findFirst({
      where: { email },
      orderBy: { createdAt: 'desc' },
    });

    if (!verification) {
      throw new BadRequestException('Reset code expired or not found');
    }

    if (new Date() > verification.expiresAt) {
      throw new BadRequestException('Reset code expired');
    }

    if (verification.attempts >= 5) {
      throw new BadRequestException(
        'Too many attempts. Please request a new code.',
      );
    }

    const isMatch = await bcrypt.compare(otp, verification.otp);
    if (!isMatch) {
      await this.prisma.otpVerification.update({
        where: { id: verification.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid reset code');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await this.prisma.student.update({
      where: { email },
      data: {
        password: hashedPassword,
        isEmailVerified: true,
      },
    });

    await this.prisma.otpVerification.deleteMany({
      where: { email },
    });

    return {
      message: 'Password reset successfully. You can now log in.',
    };
  }

  // ─── Google OAuth ──────────────────────────────────────────────────────────

  async validateOrCreateGoogleStudent(payload: GoogleStudentPayload) {
    const { googleId, email, name, accessToken, refreshToken, tokenExpiresAt } =
      payload;

    const gmailUpdateData: {
      gmailAccessToken?: string;
      gmailRefreshToken?: string;
      gmailTokenExpiresAt?: Date;
      isGmailConnected: boolean;
    } = {
      isGmailConnected: true,
      ...(accessToken ? { gmailAccessToken: accessToken } : {}),
      ...(refreshToken ? { gmailRefreshToken: refreshToken } : {}),
      ...(tokenExpiresAt ? { gmailTokenExpiresAt: tokenExpiresAt } : {}),
    };

    // 1. Look up by googleId first
    const byGoogleId = await this.prisma.student.findUnique({
      where: { googleId },
    });
    if (byGoogleId) {
      return this.prisma.student.update({
        where: { googleId },
        data: {
          ...gmailUpdateData,
        },
      });
    }

    // 2. Look up by email
    const byEmail = await this.prisma.student.findUnique({
      where: { email },
    });

    if (byEmail) {
      // Link googleId to existing account and verify email
      return this.prisma.student.update({
        where: { email },
        data: {
          googleId,
          provider: 'google',
          isEmailVerified: true,
          ...gmailUpdateData,
        },
      });
    }

    // 3. Brand new Google student — Google already verifies emails
    return this.prisma.student.create({
      data: {
        name,
        email,
        googleId,
        provider: 'google',
        password: null,
        isEmailVerified: true,
        gmailAccessToken: accessToken || null,
        gmailRefreshToken: refreshToken || null,
        gmailTokenExpiresAt: tokenExpiresAt || null,
        isGmailConnected: true,
      },
    });
  }

  // ─── JWT ──────────────────────────────────────────────────────────────────

  async generateTokens(studentId: string, email: string) {
    const payload = { sub: studentId, email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:
          this.config.get<string>('JWT_SECRET') ||
          process.env.JWT_SECRET ||
          'secret',
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret:
          this.config.get<string>('JWT_REFRESH_SECRET') ||
          process.env.JWT_REFRESH_SECRET ||
          'refresh-secret',
        expiresIn: '7d',
      }),
    ]);

    // Store hashed refresh token for rotation / revocation
    const hashedRefresh = await bcrypt.hash(refreshToken, 10);
    await this.prisma.student.update({
      where: { id: studentId },
      data: { refreshToken: hashedRefresh },
    });

    return { accessToken, refreshToken };
  }

  // ─── Profile ──────────────────────────────────────────────────────────────

  async getMe(studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
        email: true,
        provider: true,
        isEmailVerified: true,
        isGmailConnected: true,
        selectedCvThemeId: true,
        selectedPortfolioThemeId: true,
        selectedCvTheme: true,
        selectedPortfolioTheme: true,
      },
    });
    if (!student) throw new UnauthorizedException();
    return student;
  }
}
