# 📧 Email Module - Quick Start Guide

## 5-Minute Setup

### Step 1: Configure Email Provider

Choose your email provider and add to `.env`:

**Gmail:**
```env
EMAIL_PROVIDER=gmail
EMAIL_FROM=your-email@gmail.com
GMAIL_USER=your-email@gmail.com
GMAIL_PASSWORD=your-app-password
```

**SendGrid:**
```env
EMAIL_PROVIDER=sendgrid
EMAIL_FROM=noreply@example.com
SENDGRID_API_KEY=SG.your-key
```

**Custom SMTP:**
```env
EMAIL_PROVIDER=smtp
EMAIL_FROM=noreply@example.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-password
```

### Step 2: Install Dependencies

```bash
npm install nodemailer @types/nodemailer
```

### Step 3: Import Module

Add to `app.module.ts`:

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

### Step 4: Use in Your Service

```typescript
import { Injectable } from '@nestjs/common';
import { EmailService } from '../email/email.service';

@Injectable()
export class AuthService {
  constructor(private emailService: EmailService) {}

  async register(registerDto: RegisterDto) {
    // Create user...
    
    // Send welcome email
    await this.emailService.sendSignupEmail(
      user.email,
      user.firstName,
      'https://app.example.com/verify'
    );
  }
}
```

---

## Common Use Cases

### Send Signup Email
```typescript
await this.emailService.sendSignupEmail(
  'user@example.com',
  'John',
  'https://app.example.com/verify?token=xyz'
);
```

### Send Verification Code
```typescript
await this.emailService.sendEmailVerificationEmail(
  'user@example.com',
  '123456'
);
```

### Send Password Reset
```typescript
await this.emailService.sendPasswordResetEmail(
  'user@example.com',
  'https://app.example.com/reset-password?token=xyz'
);
```

### Send Abandoned Cart Email
```typescript
await this.emailService.sendAbandonedCartEmail(
  'user@example.com',
  'John',
  149.99,
  'https://app.example.com/cart'
);
```

### Send Order Confirmation
```typescript
await this.emailService.sendOrderConfirmationEmail(
  'user@example.com',
  'John',
  'ORD-12345',
  249.99,
  3
);
```

### Send Custom Email
```typescript
await this.emailService.sendPromotionalEmail(
  'user@example.com',
  'John',
  '50% Off Summer Sale!',
  '<p>Get 50% off everything this weekend!</p>',
  'https://app.example.com/summer-sale'
);
```

---

## Testing

### Quick Test with Gmail

1. Enable 2-Factor Authentication in your Gmail account
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Add to `.env`:
   ```env
   EMAIL_PROVIDER=gmail
   GMAIL_USER=your-email@gmail.com
   GMAIL_PASSWORD=your-16-char-app-password
   ```
4. Test by running your signup flow
5. Check your email inbox

### Using Mailtrap for Development

1. Sign up at https://mailtrap.io
2. Get SMTP credentials from Mailtrap
3. Add to `.env`:
   ```env
   EMAIL_PROVIDER=smtp
   SMTP_HOST=smtp.mailtrap.io
   SMTP_PORT=2525
   SMTP_USER=your-username
   SMTP_PASSWORD=your-password
   ```
4. All emails will be caught in Mailtrap instead of being sent

---

## API Endpoints (Example)

After integrating, emails will be automatically sent at these events:

✅ **User Registration**
- Sends welcome email
- Requests email verification

✅ **Email Verification**
- Sends verification code

✅ **Password Reset**
- Sends password reset link

✅ **Add to Cart** (after 24 hours)
- Sends abandoned cart reminder

✅ **Order Creation**
- Sends order confirmation

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Email not sending | Check `.env` credentials are correct |
| Gmail auth failed | Use App Password, not account password |
| SMTP timeout | Check SMTP_HOST and SMTP_PORT are correct |
| Emails in spam | Verify sender domain or check email provider settings |

---

## Next Steps

✅ Set up email provider credentials  
✅ Install nodemailer dependency  
✅ Import EmailModule in app.module.ts  
✅ Inject EmailService in your services  
✅ Send test emails and verify  

**Happy emailing! 📧**

