import { IsOptional, IsString } from 'class-validator';

export class UpdateOutreachDraftDto {
  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  body?: string;
}
