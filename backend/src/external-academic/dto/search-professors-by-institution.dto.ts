import { IsNotEmpty, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchProfessorsByInstitutionDto {
  @IsNotEmpty({ message: 'institutionId is required (e.g. I12345)' })
  @IsString()
  institutionId: string;

  @IsOptional()
  @IsString()
  field?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  perPage?: number = 12;
}

export interface ProfessorSearchResultItemDto {
  openAlexId: string;
  name: string;
  institution: string;
  country: string;
  worksCount: number;
  citedByCount: number;
  topConcepts: string[];
}

export interface SearchProfessorsByInstitutionResultDto {
  professors: ProfessorSearchResultItemDto[];
  total: number;
  page: number;
  perPage: number;
  usedFallback?: boolean;
}

export interface RecentPaperDto {
  title: string;
  year: number | null;
  venue: string | null;
  url: string | null;
  citedByCount: number;
  source?: 'openalex' | 'semantic_scholar' | 'both';
}

export interface ProfessorProfileDto {
  openAlexId: string;
  name: string;
  institution: string;
  country: string;
  websiteUrl?: string | null;
  worksCount: number;
  citedByCount: number;
  topConcepts: string[];
  recentPapers: RecentPaperDto[];
}

