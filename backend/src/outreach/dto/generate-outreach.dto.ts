import { IsNotEmpty, IsString } from 'class-validator';

export class GenerateOutreachDto {
  @IsNotEmpty({ message: 'professorId is required' })
  @IsString()
  professorId: string;
}
