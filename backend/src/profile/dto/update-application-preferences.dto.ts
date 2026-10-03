import { IsOptional, IsString } from 'class-validator';

export class UpdateApplicationPreferencesDto {
  @IsOptional()
  @IsString()
  targetDegree?: string;

  @IsOptional()
  @IsString()
  targetField?: string;

  @IsOptional()
  @IsString()
  targetCountry?: string;
}
