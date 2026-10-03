import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SearchUniversitiesQueryDto {
  @IsNotEmpty({ message: 'Country is required (e.g. US, DE, or country name)' })
  @IsString()
  country: string;

  @IsOptional()
  @IsString()
  query?: string;
}

export interface UniversitySearchResultDto {
  id: string;
  name: string;
  country: string;
  city: string | null;
  worksCount: number;
  homepage_url: string | null;
}
