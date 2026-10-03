export interface RecentPaperDto {
  id: string;
  title: string;
  year: number | null;
  venue: string | null;
  link: string | null;
}

export interface PaperDto extends RecentPaperDto {
  professorId: string;
  abstract?: string | null;
  citations?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProfessorListItemDto {
  id: string;
  name: string;
  email: string | null;
  university: string;
  country: string;
  department: string | null;
  title?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  websiteUrl?: string | null;
  googleScholarUrl?: string | null;
  researchInterests: string[];
  researchFields: string[];
  recentPapers: RecentPaperDto[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProfessorDetailDto extends ProfessorListItemDto {
  papers: PaperDto[];
}

export interface SearchProfessorsResultDto {
  professors: ProfessorListItemDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
