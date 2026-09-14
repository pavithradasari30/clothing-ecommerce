import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  /**
   * Initialize email transporter based on configuration
   */
  private initializeTransporter() {
    const emailProvider = this.configService.get('EMAIL_PROVIDER', 'smtp');
    
    if (emailProvider === 'gmail') {
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: this.configService.get('GMAIL_USER'),
          pass: this.configService.get('GMAIL_PASSWORD'),
        },
      });
    } else if (emailProvider === 'sendgrid') {
      this.transporter = nodemailer.createTransport({
        host: 'smtp.sendgrid.net',
        port: 587,
        auth: {
          user: 'apikey',
          pass: this.configService.get('SENDGRID_API_KEY'),
        },
      });
    } else {
      // Default SMTP
      this.transporter = nodemailer.createTransport({
        host: this.configService.get('SMTP_HOST'),
        port: this.configService.get('SMTP_PORT'),
        secure: this.configService.get('SMTP_SECURE') === 'true',
        auth: {
          user: this.configService.get('SMTP_USER'),
          pass: this.configService.get('SMTP_PASSWORD'),
        },
      });
    }

    this.logger.log(`Email service initialized with provider: ${emailProvider}`);
  }

  /**
   * Send email
   */
  async sendEmail(payload: EmailPayload): Promise<void> {
    try {
      const result = await this.transporter.sendMail({
        from: this.configService.get('EMAIL_FROM'),
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      });

      this.logger.log(`Email sent successfully to ${payload.to}`, result.messageId);
    } catch (error) {
      this.logger.error(`Failed to send email to ${payload.to}:`, error);
      throw error;
    }
  }

  /**
   * Send signup welcome email
   */
  async sendSignupEmail(email: string, firstName: string, verificationLink: string): Promise<void> {
    const subject = 'Welcome to Etihad Revio - Verify Your Email';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1a3a5c; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .button { display: inline-block; background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .footer { text-align: center; font-size: 12px; color: #999; padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Etihad Revio</h1>
            </div>
            <div class="content">
              <h2>Hello ${firstName},</h2>
              <p>Thank you for signing up with Etihad Revio! We're excited to have you on board.</p>
              <p>To complete your registration and verify your email address, please click the button below:</p>
              <a href="${verificationLink}" class="button">Verify Your Email</a>
              <p>If you didn't create this account, please ignore this email.</p>
              <p>This verification link will expire in 24 hours.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 Etihad Revio. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject,
      html,
      text: `Welcome to Etihad Revio!\n\nPlease verify your email by visiting: ${verificationLink}`,
    });
  }

  /**
   * Send email verification email
   */
  async sendEmailVerificationEmail(email: string, verificationCode: string): Promise<void> {
    const subject = 'Verify Your Email - Etihad Revio';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1a3a5c; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .code-box { background-color: #fff; border: 1px solid #ddd; padding: 15px; text-align: center; margin: 20px 0; }
            .code { font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #007bff; }
            .footer { text-align: center; font-size: 12px; color: #999; padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Email Verification</h1>
            </div>
            <div class="content">
              <h2>Verify Your Email Address</h2>
              <p>We received a request to verify your email address. Use the code below to complete your verification:</p>
              <div class="code-box">
                <div class="code">${verificationCode}</div>
              </div>
              <p>This code will expire in 10 minutes.</p>
              <p>If you didn't request this verification, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 Etihad Revio. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject,
      html,
      text: `Your email verification code is: ${verificationCode}. This code will expire in 10 minutes.`,
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetLink: string): Promise<void> {
    const subject = 'Reset Your Password - Etihad Revio';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1a3a5c; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .button { display: inline-block; background-color: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .footer { text-align: center; font-size: 12px; color: #999; padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              <a href="${resetLink}" class="button">Reset Password</a>
              <p>This link will expire in 1 hour.</p>
              <p>If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 Etihad Revio. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject,
      html,
      text: `Click the link below to reset your password: ${resetLink}`,
    });
  }

  /**
   * Send abandoned cart email
   */
  async sendAbandonedCartEmail(email: string, userName: string, cartValue: number, cartLink: string): Promise<void> {
    const subject = 'You Left Items in Your Cart - Complete Your Purchase';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1a3a5c; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .highlight { background-color: #fff3cd; padding: 10px; border-left: 4px solid #ffc107; margin: 10px 0; }
            .button { display: inline-block; background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .footer { text-align: center; font-size: 12px; color: #999; padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Complete Your Purchase</h1>
            </div>
            <div class="content">
              <h2>Hi ${userName},</h2>
              <p>We noticed you left some items in your cart!</p>
              <div class="highlight">
                <strong>Cart Total: $${cartValue.toFixed(2)}</strong>
              </div>
              <p>Don't miss out on these great items. Complete your purchase now:</p>
              <a href="${cartLink}" class="button">Back to Cart</a>
              <p>This offer is valid for 24 hours.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 Etihad Revio. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject,
      html,
      text: `You left items worth $${cartValue.toFixed(2)} in your cart. Complete your purchase: ${cartLink}`,
    });
  }

  /**
   * Send order confirmation email
   */
  async sendOrderConfirmationEmail(
    email: string,
    userName: string,
    orderId: string,
    orderTotal: number,
    itemCount: number,
  ): Promise<void> {
    const subject = `Order Confirmation - Order #${orderId}`;
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #28a745; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .order-details { background-color: #fff; border: 1px solid #ddd; padding: 15px; margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
            .footer { text-align: center; font-size: 12px; color: #999; padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Order Confirmed!</h1>
            </div>
            <div class="content">
              <h2>Thank You, ${userName}!</h2>
              <p>Your order has been confirmed. You can track your order status below.</p>
              <div class="order-details">
                <div class="detail-row">
                  <strong>Order ID:</strong>
                  <strong>#${orderId}</strong>
                </div>
                <div class="detail-row">
                  <strong>Items:</strong>
                  <strong>${itemCount}</strong>
                </div>
                <div class="detail-row">
                  <strong>Total Amount:</strong>
                  <strong>$${orderTotal.toFixed(2)}</strong>
                </div>
              </div>
              <p>We're preparing your order for shipment. You'll receive a tracking number via email as soon as your order ships.</p>
              <p>If you have any questions about your order, please contact our customer support team.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 Etihad Revio. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject,
      html,
      text: `Your order #${orderId} has been confirmed. Total: $${orderTotal.toFixed(2)}. Items: ${itemCount}`,
    });
  }

  /**
   * Send promotional/offer email
   */
  async sendPromotionalEmail(
    email: string,
    userName: string,
    subject: string,
    content: string,
    offerLink?: string,
  ): Promise<void> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ff6b6b; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .button { display: inline-block; background-color: #ff6b6b; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .footer { text-align: center; font-size: 12px; color: #999; padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Special Offer!</h1>
            </div>
            <div class="content">
              <h2>Hi ${userName},</h2>
              ${content}
              ${
                offerLink
                  ? `<a href="${offerLink}" class="button">View Offer</a>`
                  : ''
              }
            </div>
            <div class="footer">
              <p>&copy; 2026 Etihad Revio. All rights reserved.</p>
              <p><a href="#unsubscribe">Unsubscribe</a></p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject,
      html,
      text: content,
    });
  }
}
