export interface ScholarshipMatch {
  id: string;
  title: string;
  description: string;
  aiSummary?: string | null;
  deadline?: string | null;
  scholarshipDegreeLevel?: string | null;
  sourceUrl: string;
  country?: string | null;
  field?: string | null;
  degree?: string | null;
  foundAt: string;
  isRead: boolean;
  isDismissed?: boolean;
}

export interface ScholarshipPreferences {
  degreeLevels: string[];
  preferencesSet: boolean;
}

export interface RefreshScholarshipsResponse {
  message: string;
  count: number;
  newMatches: ScholarshipMatch[];
}

export interface ScholarshipEmailDraft {
  id: string;
  studentId: string;
  scholarshipMatchId: string;
  scholarshipMatch?: ScholarshipMatch;
  subject: string;
  body: string;
  status: 'drafted' | 'sent';
  generatedAt: string;
  lastEditedAt: string;
}
