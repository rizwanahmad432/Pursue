import { IsArray, IsString } from 'class-validator';

export class SetScholarshipPreferencesDto {
  @IsArray()
  @IsString({ each: true })
  degreeLevels: string[];
}
