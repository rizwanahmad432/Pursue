import { IsIn, IsUUID } from 'class-validator';

export class SelectThemeDto {
  @IsUUID()
  themeId: string;

  @IsIn(['cv', 'portfolio'])
  type: 'cv' | 'portfolio';
}
