import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateScholarshipEmailDraftDto {
  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  body?: string;
}

export class SendScholarshipEmailViaGmailDto {
  @IsNotEmpty({ message: 'Recipient email address ("to") is required' })
  @IsEmail({}, { message: 'A valid recipient email address is required' })
  to: string;
}
