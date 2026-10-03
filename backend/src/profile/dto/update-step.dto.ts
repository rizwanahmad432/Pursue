import { IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateStepDto {
  @IsInt()
  @Min(1)
  @Type(() => Number)
  step: number;
}
