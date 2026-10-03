import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateCvPreferenceDto {
  @IsBoolean()
  useUploadedCv: boolean;
}

export class ParsedEducationDto {
  @IsString()
  institution: string;

  @IsString()
  degree: string;

  @IsOptional()
  @IsString()
  fieldOfStudy?: string;

  @IsOptional()
  startDate?: string | null;

  @IsOptional()
  endDate?: string | null;

  @IsOptional()
  @IsString()
  description?: string;
}

export class ParsedExperienceDto {
  @IsString()
  company: string;

  @IsString()
  role: string;

  @IsOptional()
  startDate?: string | null;

  @IsOptional()
  endDate?: string | null;

  @IsOptional()
  @IsString()
  description?: string;
}

export class ParsedProjectDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  techStack?: string[];

  @IsOptional()
  @IsString()
  projectUrl?: string;
}

export class ParsedPublicationDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  venue?: string;

  @IsOptional()
  year?: number | string | null;

  @IsOptional()
  @IsString()
  link?: string;
}

export class ImportParsedCvDto {
  @IsOptional()
  @IsString()
  headline?: string | null;

  @IsOptional()
  @IsString()
  bio?: string | null;

  @IsOptional()
  @IsArray()
  skills?: string[];

  @IsOptional()
  @IsArray()
  education?: ParsedEducationDto[];

  @IsOptional()
  @IsArray()
  experience?: ParsedExperienceDto[];

  @IsOptional()
  @IsArray()
  projects?: ParsedProjectDto[];

  @IsOptional()
  @IsArray()
  publications?: ParsedPublicationDto[];
}
