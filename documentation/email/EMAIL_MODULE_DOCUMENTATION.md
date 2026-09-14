# 📧 Email Module - Complete Documentation

## Overview

The Email Module provides a complete email sending service for the Etihad Revio eCommerce Backend API. It supports multiple email providers and includes pre-built templates for common use cases like signup, verification, password reset, abandoned carts, and more.

---

## Features

✅ **Multiple Email Providers Support**
- SMTP (Gmail, Outlook, custom servers)
- SendGrid API
- Gmail App Password

✅ **Pre-built Email Templates**
- Welcome/Signup emails
- Email verification codes
- Password reset links
- Abandoned cart reminders
- Order confirmation emails
- Promotional campaigns

✅ **Secure & Reliable**
- Async email sending (non-blocking)
- Error handling and logging
- Configurable via environment variables
- Support for HTML and plain text

✅ **Easy Integration**
- Simple API for sending emails
- Can be injected into any service
- No external dependencies (uses Nodemailer)

---

## Installation

### 1. Install Dependencies

```bash
npm install nodemailer @types/nodemailer
```

### 2. Configure Environment Variables

Create a `.env` file in your project root with email configuration:

```env
# Email Provider: smtp, gmail, or sendgrid
EMAIL_PROVIDER=smtp
EMAIL_FROM=noreply@etihad-revio.com

# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Gmail Configuration (alternative)
GMAIL_USER=your-email@gmail.com
GMAIL_PASSWORD=your-app-password

# SendGrid Configuration (alternative)
SENDGRID_API_KEY=your-sendgrid-api-key
```

### 3. Import EmailModule

Add to your `app.module.ts`:

```typescript
import { EmailModule } from './modules/email/email.module';

@Module({
  imports: [
    // ... other modules
    EmailModule,
  ],
})
export class AppModule {}
```

### 4. Use in Services

Inject and use the email service:

```typescript
import { Injectable } from '@nestjs/common';
import { EmailService } from '../email/email.service';

@Injectable()
export class AuthService {
  constructor(private emailService: EmailService) {}

  async register(registerDto: RegisterDto) {
    // ... create user logic ...
    
    // Send welcome email
    await this.emailService.sendSignupEmail(
      user.email,
      user.firstName,
      'https://app.example.com/verify?token=...'
    );
  }
}
```

---

## API Reference

### Core Method: `sendEmail()`

Send a custom email with HTML content.

```typescript
async sendEmail(payload: EmailPayload): Promise<void>
```

**Parameters:**
```typescript
interface EmailPayload {
  to: string;           // Recipient email address
  subject: string;      // Email subject
  html: string;         // HTML content
  text?: string;        // Plain text alternative
}
```

**Example:**
```typescript
await this.emailService.sendEmail({
  to: 'user@example.com',
  subject: 'Hello',
  html: '<h1>Welcome!</h1>',
  text: 'Welcome!',
});
```

---

## Pre-built Email Templates

### 1. Welcome/Signup Email

```typescript
async sendSignupEmail(
  email: string,
  firstName: string,
  verificationLink: string
): Promise<void>
```

**Parameters:**
- `email` - User's email address
- `firstName` - User's first name
- `verificationLink` - Link to verification page

**Example:**
```typescript
await this.emailService.sendSignupEmail(
  'john@example.com',
  'John',
  'https://app.example.com/verify?token=abc123'
);
```

---

### 2. Email Verification Code

```typescript
async sendEmailVerificationEmail(
  email: string,
  verificationCode: string
): Promise<void>
```

**Parameters:**
- `email` - User's email address
- `verificationCode` - 6-digit verification code (e.g., "123456")

**Example:**
```typescript
await this.emailService.sendEmailVerificationEmail(
  'john@example.com',
  '123456'
);
```

---

### 3. Password Reset Email

```typescript
async sendPasswordResetEmail(
  email: string,
  resetLink: string
): Promise<void>
```

**Parameters:**
- `email` - User's email address
- `resetLink` - Link to password reset page

**Example:**
```typescript
await this.emailService.sendPasswordResetEmail(
  'john@example.com',
  'https://app.example.com/reset-password?token=xyz789'
);
```

---

### 4. Abandoned Cart Email

```typescript
async sendAbandonedCartEmail(
  email: string,
  userName: string,
  cartValue: number,
  cartLink: string
): Promise<void>
```

**Parameters:**
- `email` - User's email address
- `userName` - User's name for personalization
- `cartValue` - Total value of abandoned cart
- `cartLink` - Link back to user's cart

**Example:**
```typescript
await this.emailService.sendAbandonedCartEmail(
  'john@example.com',
  'John',
  149.99,
  'https://app.example.com/cart'
);
```

---

### 5. Order Confirmation Email

```typescript
async sendOrderConfirmationEmail(
  email: string,
  userName: string,
  orderId: string,
  orderTotal: number,
  itemCount: number
): Promise<void>
```

**Parameters:**
- `email` - User's email address
- `userName` - User's name
- `orderId` - Order ID/number
- `orderTotal` - Total amount paid
- `itemCount` - Number of items in order

**Example:**
```typescript
await this.emailService.sendOrderConfirmationEmail(
  'john@example.com',
  'John',
  'ORD-12345',
  249.99,
  3
);
```

---

### 6. Promotional/Offer Email

```typescript
async sendPromotionalEmail(
  email: string,
  userName: string,
  subject: string,
  content: string,
  offerLink?: string
): Promise<void>
```

**Parameters:**
- `email` - User's email address
- `userName` - User's name for personalization
- `subject` - Email subject line
- `content` - Email content (can include HTML)
- `offerLink` - Optional link to the offer page

**Example:**
```typescript
await this.emailService.sendPromotionalEmail(
  'john@example.com',
  'John',
  'Limited Time: 50% Off Summer Collection',
  '<p>Get 50% off our entire summer collection this weekend only!</p>',
  'https://app.example.com/summer-sale'
);
```

---

## Integration Examples

### Example 1: Send Welcome Email on Signup

**File:** `src/modules/auth/auth.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { EmailService } from '../email/email.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private emailService: EmailService,
  ) {}

  async register(registerDto: RegisterDto) {
    // Create user
    const user = await this.usersService.create(registerDto);

    // Generate verification token
    const verificationToken = this.generateToken();
    const verificationLink = `${process.env.APP_URL}/verify-email?token=${verificationToken}`;

    // Send welcome email
    try {
      await this.emailService.sendSignupEmail(
        user.email,
        user.firstName,
        verificationLink
      );
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      // Don't fail registration if email fails
    }

    return user;
  }
}
```

---

### Example 2: Send Verification Code via Email

**File:** `src/modules/users/users.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { EmailService } from '../email/email.service';

@Injectable()
export class UsersService {
  constructor(private emailService: EmailService) {}

  async requestEmailVerification(userId: string, email: string) {
    // Generate OTP code
    const otpCode = Math.random().toString().substring(2, 8);

    // Store OTP in database with expiration
    await this.userOtpModel.create({
      userId,
      code: otpCode,
      email,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    });

    // Send verification code
    await this.emailService.sendEmailVerificationEmail(email, otpCode);
  }
}
```

---

### Example 3: Send Abandoned Cart Email

**File:** `src/modules/cart-wishlist/services/cart.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { EmailService } from '../email/email.service';

@Injectable()
export class CartService {
  constructor(
    private emailService: EmailService,
    // ... other dependencies
  ) {}

  async sendAbandonedCartReminders() {
    // Find carts abandoned for 24+ hours
    const abandonedCarts = await this.cartModel.find({
      status: 'ABANDONED',
      updatedAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }).populate('userId');

    for (const cart of abandonedCarts) {
      try {
        const cartLink = `${process.env.APP_URL}/cart/${cart._id}`;
        await this.emailService.sendAbandonedCartEmail(
          cart.userId.email,
          cart.userId.firstName,
          cart.totalAmount,
          cartLink
        );
      } catch (error) {
        console.error(`Failed to send abandoned cart email:`, error);
      }
    }
  }
}
```

---

### Example 4: Send Order Confirmation

**File:** `src/modules/orders/orders.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { EmailService } from '../email/email.service';

@Injectable()
export class OrdersService {
  constructor(private emailService: EmailService) {}

  async createOrder(createOrderDto: CreateOrderDto, userId: string) {
    // Create order
    const order = await this.orderModel.create({
      userId,
      ...createOrderDto,
    }).populate('userId');

    // Send confirmation email
    try {
      await this.emailService.sendOrderConfirmationEmail(
        order.userId.email,
        order.userId.firstName,
        order._id.toString(),
        order.totalAmount,
        order.items.length
      );
    } catch (error) {
      console.error('Failed to send order confirmation:', error);
    }

    return order;
  }
}
```

---

## Configuration Guide

### Option 1: Gmail with App Password

```env
EMAIL_PROVIDER=gmail
EMAIL_FROM=your-email@gmail.com
GMAIL_USER=your-email@gmail.com
GMAIL_PASSWORD=your-16-character-app-password
```

**Steps:**
1. Enable 2-Factor Authentication in Gmail
2. Generate App Password (https://myaccount.google.com/apppasswords)
3. Use the 16-character password in `GMAIL_PASSWORD`

### Option 2: Custom SMTP Server

```env
EMAIL_PROVIDER=smtp
EMAIL_FROM=noreply@example.com
SMTP_HOST=mail.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@example.com
SMTP_PASSWORD=your-password
```

### Option 3: SendGrid

```env
EMAIL_PROVIDER=sendgrid
EMAIL_FROM=noreply@example.com
SENDGRID_API_KEY=SG.your-sendgrid-api-key
```

---

## Best Practices

### 1. Async Email Sending
Always handle email sending asynchronously to avoid blocking requests:

```typescript
// ✅ Good - Fire and forget
this.emailService.sendSignupEmail(email, name, link).catch(error => {
  this.logger.error('Email sending failed:', error);
});

// ❌ Bad - Blocking request
await this.emailService.sendSignupEmail(email, name, link);
```

### 2. Error Handling
```typescript
try {
  await this.emailService.sendEmail(payload);
} catch (error) {
  this.logger.error('Email failed:', error);
  // Don't let email errors crash your application
}
```

### 3. Environment Variables
Never hardcode email credentials. Always use environment variables.

### 4. Email Rate Limiting
Implement rate limiting to avoid spam issues:

```typescript
async sendAbandonedCartEmail(email: string, ...) {
  const lastEmail = await this.getLastEmailSentTime(email);
  
  if (Date.now() - lastEmail < 24 * 60 * 60 * 1000) {
    return; // Don't send more than once per 24 hours
  }

  await this.emailService.sendAbandonedCartEmail(...);
}
```

### 5. Personalization
Always personalize emails with user names and relevant information.

### 6. Unsubscribe Links
For promotional emails, include unsubscribe links to comply with email marketing regulations (CAN-SPAM, GDPR).

---

## Troubleshooting

### Email Not Sending

**Problem:** Emails are not being received

**Solutions:**
1. Check email credentials in `.env`
2. Verify `EMAIL_FROM` address is correct
3. Check server logs for errors
4. Verify SMTP port and SSL settings
5. Whitelist sender domain with your email provider

### Gmail Authentication Failed

**Problem:** "Invalid login credentials"

**Solutions:**
1. Use App Password, not regular Gmail password
2. Enable 2-Factor Authentication in Gmail account
3. Verify the 16-character app password is correct
4. Check `GMAIL_USER` matches the account

### SendGrid Issues

**Problem:** "Invalid API key"

**Solutions:**
1. Verify API key is correct
2. Ensure API key has mail send permission
3. Check `EMAIL_FROM` address is verified in SendGrid

---

## Testing Email Sending

### Test Method 1: Using Postman

```bash
POST http://localhost:3000/test-email
Content-Type: application/json

{
  "email": "test@example.com",
  "type": "signup",
  "firstName": "John"
}
```

### Test Method 2: Using Email Spoof Service

Use services like:
- **Mailtrap** - Catch emails in development
- **MailHog** - Local SMTP server for testing
- **Ethereal Email** - Nodemailer's testing service

Example with Ethereal:
```bash
npm install ethereal-email
```

Then use Ethereal credentials in your `.env`.

---

## Future Enhancements

Planned features:
- ✅ Email templates in database
- ✅ Email scheduling
- ✅ Bulk email sending
- ✅ Email analytics tracking
- ✅ Unsubscribe management
- ✅ Email campaign builder

---

## Support

For issues or questions about the email module:
1. Check the logs: `pm2 logs app`
2. Verify email provider configuration
3. Test with a simple email sending

---

**Status**: ✅ Production Ready  
**Last Updated**: September 2026

