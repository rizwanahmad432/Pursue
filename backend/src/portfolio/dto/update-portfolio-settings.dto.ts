import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator';

export class UpdatePortfolioSettingsDto {
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  isPortfolioPublished?: boolean;
}
