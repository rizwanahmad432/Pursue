export interface OutreachProfessor {
  id?: string;
  name: string;
  university: string;
  country: string;
  department?: string | null;
  email?: string | null;
  photoUrl?: string | null;
  papers?: Array<{ title: string; year?: number | null; venue?: string | null }>;
}

export interface OutreachDraft {
  id: string;
  subject: string;
  body: string;
  status: 'drafted' | 'sent' | 'replied' | 'no_response';
  professorId: string;
  generatedAt: string;
  sentAt?: string | null;
  repliedAt?: string | null;
  lastEditedAt?: string;
  gmailThreadId?: string | null;
  gmailMessageId?: string | null;
  daysSinceSent?: number | null;
  followUpDue?: boolean;
  professor?: OutreachProfessor;
}

export type OutreachItem = OutreachDraft;

export interface OutreachListResponse {
  list: OutreachItem[];
  total: number;
  drafted: number;
  sent: number;
  replied: number;
  noResponse: number;
  followUpsDue: number;
}

export interface GenerateOutreachPayload {
  professorId: string;
}

export interface UpdateOutreachPayload {
  subject?: string;
  body?: string;
}
