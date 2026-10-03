import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SendGmailDto {
  @IsNotEmpty({ message: 'Recipient email is required' })
  @IsEmail({}, { message: 'Valid recipient email is required' })
  to: string;

  @IsNotEmpty({ message: 'Subject is required' })
  @IsString()
  subject: string;

  @IsNotEmpty({ message: 'Body is required' })
  @IsString()
  body: string;
}
