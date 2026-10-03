export interface University {
  id: string; // OpenAlex institution ID (e.g. "I12345")
  name: string;
  country: string;
  city: string | null;
  worksCount: number;
  homepage_url: string | null;
}

export interface ProfessorSearchResult {
  openAlexId: string;
  name: string;
  institution: string;
  country: string;
  worksCount: number;
  citedByCount: number;
  topConcepts: string[];
}

export interface ProfessorsByInstitutionResponse {
  professors: ProfessorSearchResult[];
  total: number;
  page: number;
  perPage: number;
  usedFallback?: boolean;
}

export interface RecentPaper {
  title: string;
  year: number | null;
  venue: string | null;
  url: string | null;
  citedByCount: number;
  source?: 'openalex' | 'semantic_scholar' | 'both';
}

export interface ProfessorProfile {
  openAlexId: string;
  name: string;
  institution: string;
  country: string;
  worksCount: number;
  citedByCount: number;
  topConcepts: string[];
  recentPapers: RecentPaper[];
}

export interface SelectProfessorResponse {
  professorId: string;
}
