import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

export interface DashboardResponse {
  profileCompletion: { percentage: number; missingItems: string[] };
  cvPortfolioStatus: { hasCv: boolean; portfolioPublished: boolean; portfolioUrl: string | null };
  outreachSummary: { total: number; drafted: number; sent: number; replied: number; noResponse: number; followUpsDue: number };
  responseRate: number;
  recentActivity: Array<{ type: 'sent' | 'replied' | 'portfolio_published'; message: string; timestamp: string }>;
  upcomingFollowUps: Array<{ professorName: string; daysSinceSent: number; outreachEmailId: string }>;
}

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private get frontendUrl(): string {
    return this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
  }

  async getDashboardData(studentId: string): Promise<DashboardResponse> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        profile: {
          include: {
            education: true,
            experience: true,
            projects: true,
            publications: true,
          },
        },
        outreachEmails: {
          include: {
            professor: true,
          },
          orderBy: { generatedAt: 'desc' },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student account not found');
    }

    const profile = student.profile;
    const missingItems: string[] = [];
    let completedPoints = 0;
    const totalPoints = 5;

    // 1. Target goals
    if (profile?.targetDegree && profile?.targetField) {
      completedPoints += 1;
    } else {
      missingItems.push('Set target degree & research field');
    }

    // 2. Headline & Bio
    if (profile?.headline && profile?.bio) {
      completedPoints += 1;
    } else {
      missingItems.push('Add profile headline and research bio');
    }

    // 3. Education
    if (profile?.education && profile.education.length > 0) {
      completedPoints += 1;
    } else {
      missingItems.push('Add your education history');
    }

    // 4. Skills
    if (profile?.skills && profile.skills.length > 0) {
      completedPoints += 1;
    } else {
      missingItems.push('List your core research & technical skills');
    }

    // 5. Projects or Publications
    if (
      (profile?.projects && profile.projects.length > 0) ||
      (profile?.publications && profile.publications.length > 0)
    ) {
      completedPoints += 1;
    } else {
      missingItems.push('Add academic projects or publications');
    }

    const percentage = Math.round((completedPoints / totalPoints) * 100);

    // CV & Portfolio Status
    const hasCv = Boolean(
      student.selectedCvThemeId ||
        (profile?.education && profile.education.length > 0),
    );
    const portfolioPublished = Boolean(student.isPortfolioPublished);
    const portfolioUrl = student.portfolioSlug
      ? `${this.frontendUrl}/portfolio/${student.portfolioSlug}`
      : null;

    // Outreach summary & calculation
    const now = Date.now();
    const outreachEmails = student.outreachEmails || [];

    const total = outreachEmails.length;
    let drafted = 0;
    let sent = 0;
    let replied = 0;
    let noResponse = 0;
    let followUpsDue = 0;

    const upcomingFollowUps: Array<{
      professorName: string;
      daysSinceSent: number;
      outreachEmailId: string;
    }> = [];
    const activities: Array<{
      type: 'sent' | 'replied' | 'portfolio_published';
      message: string;
      timestamp: string;
    }> = [];

    outreachEmails.forEach((item) => {
      const profName = item.professor?.name || 'Professor';

      if (item.status === 'drafted') {
        drafted += 1;
      } else if (item.status === 'sent') {
        sent += 1;
        if (item.sentAt) {
          const diffMs = now - new Date(item.sentAt).getTime();
          const daysSinceSent = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          if (!item.repliedAt && daysSinceSent >= 3) {
            followUpsDue += 1;
            upcomingFollowUps.push({
              professorName: profName,
              daysSinceSent,
              outreachEmailId: item.id,
            });
          }
        }
      } else if (item.status === 'replied') {
        replied += 1;
      } else if (item.status === 'no_response') {
        noResponse += 1;
      }

      if (item.repliedAt) {
        activities.push({
          type: 'replied',
          message: `Reply received from ${profName}`,
          timestamp: item.repliedAt.toISOString(),
        });
      }

      if (item.sentAt) {
        activities.push({
          type: 'sent',
          message: `Outreach email sent to ${profName}`,
          timestamp: item.sentAt.toISOString(),
        });
      }
    });

    if (student.isPortfolioPublished) {
      activities.push({
        type: 'portfolio_published',
        message: 'Public academic portfolio published',
        timestamp: student.updatedAt.toISOString(),
      });
    }

    // Sort activities by timestamp desc and take top 5
    activities.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
    const recentActivity = activities.slice(0, 5);

    // Response rate: percentage of sent emails that received a reply
    const denominator = sent + replied + noResponse;
    const responseRate =
      denominator > 0 ? Math.round((replied / denominator) * 100) : 0;

    return {
      profileCompletion: {
        percentage,
        missingItems,
      },
      cvPortfolioStatus: {
        hasCv,
        portfolioPublished,
        portfolioUrl,
      },
      outreachSummary: {
        total,
        drafted,
        sent,
        replied,
        noResponse,
        followUpsDue,
      },
      responseRate,
      recentActivity,
      upcomingFollowUps: upcomingFollowUps.slice(0, 5),
    };
  }
}
