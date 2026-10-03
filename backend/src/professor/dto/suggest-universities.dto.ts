import { IsOptional, IsString } from 'class-validator';

export class SuggestUniversitiesQueryDto {
  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  field?: string;
}

export interface SuggestedUniversityDto {
  university: string;
  matchingProfessorCount: number;
  topResearchFields: string[];
}
