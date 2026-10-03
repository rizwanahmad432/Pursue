import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { google } from 'googleapis';

type OAuth2Client = InstanceType<typeof google.auth.OAuth2>;
import { PrismaService } from '../prisma/prisma.service';
import { SendGmailDto } from './dto/send-email.dto';

export interface SendEmailResult {
  messageId: string;
  threadId: string;
}

export interface CheckReplyResult {
  hasReply: boolean;
  latestMessageSnippet?: string;
}

@Injectable()
export class GmailService {
  private readonly logger = new Logger(GmailService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private get clientId(): string {
    return (
      this.configService.get<string>('GOOGLE_CLIENT_ID') ||
      '340754129726-mh3tfh3vfctovslvas86i10bfa8ch1q0.apps.googleusercontent.com'
    );
  }

  private get clientSecret(): string {
    return (
      this.configService.get<string>('GOOGLE_CLIENT_SECRET') ||
      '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'
    );
  }

  private get callbackUrl(): string {
    return (
      this.configService.get<string>('GMAIL_CALLBACK_URL') ||
      'http://localhost:3001/gmail/callback'
    );
  }

  private get frontendUrl(): string {
    return (
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000'
    );
  }

  private createOAuthClient(): OAuth2Client {
    return new google.auth.OAuth2(
      this.clientId,
      this.clientSecret,
      this.callbackUrl,
    );
  }

  /**
   * Generates authorization URL for Google's OAuth consent screen with Gmail scopes.
   */
  getConnectUrl(studentId: string, returnUrl?: string): string {
    const oauth2Client = this.createOAuthClient();
    const state = returnUrl ? `${studentId}:::${returnUrl}` : studentId;
    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: [
        'https://www.googleapis.com/auth/gmail.send',
        'https://www.googleapis.com/auth/gmail.readonly',
        'https://www.googleapis.com/auth/userinfo.email',
      ],
      state,
    });
  }

  /**
   * Handles OAuth callback from Google: exchanges code for tokens and persists to Student.
   */
  async handleCallback(code: string, state: string): Promise<string> {
    if (!code || !state) {
      throw new BadRequestException('Authorization code and state are required');
    }

    let studentId = state;
    let redirectPath = '/outreach-tracker';
    if (state.includes(':::')) {
      const parts = state.split(':::');
      studentId = parts[0];
      redirectPath = parts[1] || '/outreach-tracker';
    }

    const oauth2Client = this.createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);

    await this.prisma.student.update({
      where: { id: studentId },
      data: {
        gmailAccessToken: tokens.access_token || null,
        ...(tokens.refresh_token && { gmailRefreshToken: tokens.refresh_token }),
        gmailTokenExpiresAt: tokens.expiry_date
          ? new Date(tokens.expiry_date)
          : null,
        isGmailConnected: true,
      },
    });

    this.logger.log(`Successfully connected Gmail for student ${studentId}`);
    const separator = redirectPath.includes('?') ? '&' : '?';
    return `${this.frontendUrl}${redirectPath}${separator}gmailConnected=true`;
  }

  /**
   * Returns an authorized OAuth2Client for the student, refreshing the access token if expired.
   */
  async getAuthorizedClient(studentId: string): Promise<OAuth2Client> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        email: true,
        gmailAccessToken: true,
        gmailRefreshToken: true,
        gmailTokenExpiresAt: true,
        isGmailConnected: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student account not found');
    }

    if (!student.isGmailConnected || !student.gmailRefreshToken) {
      throw new BadRequestException(
        'Gmail is not connected. Please connect your Gmail account first.',
      );
    }

    const client = this.createOAuthClient();
    client.setCredentials({
      access_token: student.gmailAccessToken || undefined,
      refresh_token: student.gmailRefreshToken,
      expiry_date: student.gmailTokenExpiresAt
        ? student.gmailTokenExpiresAt.getTime()
        : undefined,
    });

    // Listen for automatic token refresh events from googleapis
    client.on('tokens', async (newTokens: any) => {
      try {
        await this.prisma.student.update({
          where: { id: studentId },
          data: {
            gmailAccessToken: newTokens.access_token,
            ...(newTokens.refresh_token && {
              gmailRefreshToken: newTokens.refresh_token,
            }),
            gmailTokenExpiresAt: newTokens.expiry_date
              ? new Date(newTokens.expiry_date)
              : null,
          },
        });
      } catch (err: any) {
        this.logger.warn(`Failed persisting refreshed Gmail tokens: ${err?.message || err}`);
      }
    });

    // Proactively refresh if token has expired or is expiring within 60s
    const now = Date.now();
    const expiry = student.gmailTokenExpiresAt?.getTime() || 0;
    if (expiry <= now + 60000) {
      try {
        const { credentials } = await client.refreshAccessToken();
        if (credentials.access_token) {
          await this.prisma.student.update({
            where: { id: studentId },
            data: {
              gmailAccessToken: credentials.access_token,
              ...(credentials.refresh_token && {
                gmailRefreshToken: credentials.refresh_token,
              }),
              gmailTokenExpiresAt: credentials.expiry_date
                ? new Date(credentials.expiry_date)
                : null,
            },
          });
        }
      } catch (refreshErr: any) {
        this.logger.error(
          `Failed to refresh Gmail token for student ${studentId}: ${refreshErr?.message || refreshErr}`,
        );
        throw new BadRequestException(
          'Your Gmail session has expired or been revoked. Please reconnect Gmail.',
        );
      }
    }

    return client;
  }

  /**
   * Constructs an RFC 2822 MIME email and sends it via Gmail API.
   */
  async sendEmail(
    studentId: string,
    dto: SendGmailDto,
  ): Promise<SendEmailResult> {
    const auth = await this.getAuthorizedClient(studentId);
    const gmail = google.gmail({ version: 'v1', auth });

    // Format RFC 2822 message with UTF-8 base64 encoding
    const encodedSubject = `=?UTF-8?B?${Buffer.from(dto.subject).toString('base64')}?=`;
    const utf8Body = Buffer.from(dto.body, 'utf-8').toString('base64');

    const mimeMessage = [
      `To: ${dto.to}`,
      `Subject: ${encodedSubject}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      'MIME-Version: 1.0',
      '',
      utf8Body,
    ].join('\r\n');

    const rawBase64Url = Buffer.from(mimeMessage)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const response = await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: rawBase64Url,
      },
    });

    const messageId = response.data.id || '';
    const threadId = response.data.threadId || '';

    this.logger.log(
      `Sent email via Gmail for student ${studentId} to ${dto.to}. MessageId=${messageId}, ThreadId=${threadId}`,
    );

    return {
      messageId,
      threadId,
    };
  }

  /**
   * Checks if an email thread has received a reply from the recipient.
   */
  async checkForReply(
    studentId: string,
    threadId: string,
  ): Promise<CheckReplyResult> {
    const auth = await this.getAuthorizedClient(studentId);
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      select: { email: true },
    });

    const gmail = google.gmail({ version: 'v1', auth });

    const threadRes = await gmail.users.threads.get({
      userId: 'me',
      id: threadId,
      format: 'metadata',
      metadataHeaders: ['From', 'To', 'Subject', 'Date'],
    });

    const messages = threadRes.data.messages || [];
    if (messages.length <= 1) {
      return { hasReply: false };
    }

    // Inspect the latest message in the thread
    const latestMessage = messages[messages.length - 1];
    const fromHeader =
      latestMessage.payload?.headers?.find(
        (h) => h.name?.toLowerCase() === 'from',
      )?.value || '';

    const studentEmail = (student?.email || '').toLowerCase();
    const isFromStudent =
      Boolean(studentEmail) && fromHeader.toLowerCase().includes(studentEmail);

    // If the latest message was NOT sent by the student, it's a professor reply
    if (!isFromStudent) {
      return {
        hasReply: true,
        latestMessageSnippet: latestMessage.snippet || undefined,
      };
    }

    return { hasReply: false };
  }

  /**
   * Returns current Gmail connection status for the authenticated student.
   */
  async getStatus(studentId: string): Promise<{ isGmailConnected: boolean }> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      select: { isGmailConnected: true },
    });

    return {
      isGmailConnected: Boolean(student?.isGmailConnected),
    };
  }

  /**
   * Disconnects Gmail by clearing stored tokens.
   */
  async disconnect(studentId: string): Promise<{ success: boolean; message: string }> {
    await this.prisma.student.update({
      where: { id: studentId },
      data: {
        gmailAccessToken: null,
        gmailRefreshToken: null,
        gmailTokenExpiresAt: null,
        isGmailConnected: false,
      },
    });

    this.logger.log(`Disconnected Gmail for student ${studentId}`);
    return { success: true, message: 'Gmail disconnected successfully' };
  }

  /**
   * Scheduled cron job: sweeps all active, unreplied sent emails every 15 minutes.
   * Processes sequentially with delays to respect Gmail API quotas.
   */
  @Cron('*/15 * * * *')
  async checkAllPendingReplies(): Promise<void> {
    this.logger.log('Starting automated Gmail reply detection sweep...');

    const pendingEmails = await this.prisma.outreachEmail.findMany({
      where: {
        status: 'sent',
        gmailThreadId: { not: null },
        repliedAt: null,
      },
      select: {
        id: true,
        studentId: true,
        gmailThreadId: true,
      },
    });

    if (pendingEmails.length === 0) {
      this.logger.log('No pending sent outreach emails to check for replies.');
      return;
    }

    this.logger.log(
      `Found ${pendingEmails.length} active outreach threads to check for replies.`,
    );

    for (const item of pendingEmails) {
      if (!item.gmailThreadId) continue;

      try {
        const { hasReply } = await this.checkForReply(
          item.studentId,
          item.gmailThreadId,
        );

        if (hasReply) {
          this.logger.log(
            `Reply detected for outreach email ${item.id} (thread ${item.gmailThreadId})! Updating status to 'replied'.`,
          );

          await this.prisma.outreachEmail.update({
            where: { id: item.id },
            data: {
              status: 'replied',
              repliedAt: new Date(),
            },
          });
        }
      } catch (err: any) {
        this.logger.warn(
          `Skipping reply check for outreach email ${item.id} (student ${item.studentId}): ${err?.message || err}`,
        );
      }

      // 350ms delay between sequential checks to avoid bursting Gmail rate limits
      await new Promise((resolve) => setTimeout(resolve, 350));
    }

    this.logger.log('Completed automated Gmail reply detection sweep.');
  }
}
