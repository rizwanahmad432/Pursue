import { IsIn, IsOptional } from 'class-validator';

export class GetThemesQueryDto {
  @IsOptional()
  @IsIn(['cv', 'portfolio'])
  type?: 'cv' | 'portfolio';
}
