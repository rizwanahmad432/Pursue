export interface ProfessorRecentPaper {
  id: string;
  title: string;
  year?: number | null;
  venue?: string | null;
  link?: string | null;
}

export interface ProfessorPaper extends ProfessorRecentPaper {
  professorId?: string;
  abstract?: string | null;
  citations?: number | null;
}

export interface ProfessorListItem {
  id: string;
  name: string;
  email?: string | null;
  university: string;
  country: string;
  department?: string | null;
  title?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  websiteUrl?: string | null;
  googleScholarUrl?: string | null;
  researchInterests?: string[];
  researchFields: string[];
  recentPapers: ProfessorRecentPaper[]; // Array of top 2 most recent papers (by year desc)
  createdAt?: string;
  updatedAt?: string;
}

export interface ProfessorDetail extends ProfessorListItem {
  papers: ProfessorPaper[]; // ALL cached papers ordered by year desc
}

export interface SearchProfessorsResponse {
  professors: ProfessorListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SearchProfessorsQuery {
  query?: string;
  field?: string;
  university?: string;
  country?: string;
  department?: string;
  researchInterest?: string;
  page?: number;
  limit?: number;
}
