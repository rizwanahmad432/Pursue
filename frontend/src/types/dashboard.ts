export interface ProfileCompletion {
  percentage: number;
  missingItems: string[];
}

export interface CvPortfolioStatus {
  hasCv: boolean;
  portfolioPublished: boolean;
  portfolioUrl: string | null;
}

export interface OutreachSummary {
  total: number;
  drafted: number;
  sent: number;
  replied: number;
  noResponse: number;
  followUpsDue: number;
}

export interface RecentActivityItem {
  type: 'sent' | 'replied' | 'portfolio_published';
  message: string;
  timestamp: string;
}

export interface UpcomingFollowUpItem {
  professorName: string;
  daysSinceSent: number;
  outreachEmailId: string;
}

export interface DashboardData {
  profileCompletion: ProfileCompletion;
  cvPortfolioStatus: CvPortfolioStatus;
  outreachSummary: OutreachSummary;
  responseRate: number;
  recentActivity: RecentActivityItem[];
  upcomingFollowUps: UpcomingFollowUpItem[];
}
