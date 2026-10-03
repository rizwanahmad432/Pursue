import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    const user = process.env.GMAIL_USER || process.env.MAIL_USER || '';
    const pass = process.env.GMAIL_APP_PASSWORD || process.env.MAIL_PASS || '';

    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user,
        pass,
      },
    });
  }

  async sendOtpEmail(to: string, otp: string): Promise<void> {
    const fromUser = process.env.GMAIL_USER || process.env.MAIL_USER || 'no-reply@pursue.com';
    const mailOptions = {
      from: `"Pursue" <${fromUser}>`,
      to,
      subject: 'Verify your Pursue account',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
          <h2 style="color: #1e293b; margin-top: 0; text-align: center;">Welcome to Pursue</h2>
          <p style="color: #475569; font-size: 16px; line-height: 24px;">
            Thank you for registering. Please use the following 6-digit verification code to complete your account setup and verify your email address:
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <span style="display: inline-block; font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #4f46e5; background-color: #f1f5f9; padding: 12px 24px; border-radius: 8px;">
              ${otp}
            </span>
          </div>
          <p style="color: #64748b; font-size: 14px; text-align: center; margin-bottom: 0;">
            This verification code will expire in <strong>10 minutes</strong>.
          </p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
          <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">
            If you did not request this verification code, please disregard this message.
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`OTP email sent successfully to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send OTP email to ${to}`, error);
      throw error;
    }
  }

  async sendPasswordResetEmail(to: string, otp: string): Promise<void> {
    const fromUser = process.env.GMAIL_USER || process.env.MAIL_USER || 'no-reply@pursue.com';
    const mailOptions = {
      from: `"Pursue" <${fromUser}>`,
      to,
      subject: 'Reset your Pursue password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
          <h2 style="color: #1e293b; margin-top: 0; text-align: center;">Reset Your Password</h2>
          <p style="color: #475569; font-size: 16px; line-height: 24px;">
            We received a request to reset the password for your Pursue account. Use the 6-digit code below to proceed:
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <span style="display: inline-block; font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #4f46e5; background-color: #f1f5f9; padding: 12px 24px; border-radius: 8px;">
              ${otp}
            </span>
          </div>
          <p style="color: #64748b; font-size: 14px; text-align: center; margin-bottom: 0;">
            This password reset code will expire in <strong>10 minutes</strong>.
          </p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
          <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">
            If you didn't request a password reset, you can safely ignore this email.
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Password reset email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}`, error);
      throw error;
    }
  }
}
