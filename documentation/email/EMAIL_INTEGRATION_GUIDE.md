# 📧 Email Integration Guide

## Integrate Email into Existing Modules

This guide shows how to add email notifications to your Auth and Cart modules.

---

## 1. Update Auth Module with Emails

### Add EmailService to AuthModule

**File:** `src/modules/auth/auth.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';
import { EmailModule } from '../email/email.module';  // ADD THIS

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Role', schema: 'RoleSchema' }]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('JWT_EXPIRATION') },
      }),
      inject: [ConfigService],
    }),
    PassportModule,
    UsersModule,
    EmailModule,  // ADD THIS
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

### Update AuthService to Send Emails

**File:** `src/modules/auth/auth.service.ts`

```typescript
import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { EmailService } from '../email/email.service';  // ADD THIS
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
    private emailService: EmailService,  // ADD THIS
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, firstName, lastName } = registerDto;

    // Check if user exists
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new BadRequestException('User already exists with this email');
    }

    // Create user
    const user = await this.usersService.create({
      email,
      password,
      firstName,
      lastName,
    });

    // Generate JWT token
    const access_token = this.jwtService.sign({ sub: user._id, email: user.email });

    // SEND WELCOME EMAIL (ADD THIS BLOCK)
    try {
      const verificationLink = `${process.env.APP_URL}/auth/verify-email?token=${access_token}`;
      await this.emailService.sendSignupEmail(
        user.email,
        user.firstName,
        verificationLink
      );
    } catch (error) {
      console.error('Failed to send signup email:', error);
      // Don't fail registration if email fails
    }

    return {
      message: 'Registration successful',
      access_token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Find user
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT token
    const access_token = this.jwtService.sign({ sub: user._id, email: user.email });

    return {
      message: 'Login successful',
      access_token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async requestPasswordReset(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Generate reset token
    const resetToken = this.jwtService.sign(
      { sub: user._id, type: 'password-reset' },
      { expiresIn: '1h' }
    );

    // SEND PASSWORD RESET EMAIL (ADD THIS BLOCK)
    try {
      const resetLink = `${process.env.APP_URL}/auth/reset-password?token=${resetToken}`;
      await this.emailService.sendPasswordResetEmail(user.email, resetLink);
    } catch (error) {
      console.error('Failed to send password reset email:', error);
    }

    return {
      message: 'If the email exists, a password reset link will be sent',
    };
  }
}
```

---

## 2. Update Cart Module with Abandoned Cart Emails

### Add EmailService to CartWishlistModule

**File:** `src/modules/cart-wishlist/cart-wishlist.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Cart, CartSchema, CartItem, CartItemSchema, Wishlist, WishlistSchema, WishlistItem, WishlistItemSchema } from '@/schemas';
import { CartService } from './services/cart.service';
import { WishlistService } from './services/wishlist.service';
import { CartWishlistController } from './cart-wishlist.controller';
import { EmailModule } from '../email/email.module';  // ADD THIS

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Cart.name, schema: CartSchema },
      { name: CartItem.name, schema: CartItemSchema },
      { name: Wishlist.name, schema: WishlistSchema },
      { name: WishlistItem.name, schema: WishlistItemSchema },
    ]),
    EmailModule,  // ADD THIS
  ],
  controllers: [CartWishlistController],
  providers: [CartService, WishlistService],
  exports: [CartService, WishlistService],
})
export class CartWishlistModule {}
```

### Update CartService to Send Abandoned Cart Emails

**File:** `src/modules/cart-wishlist/services/cart.service.ts`

Add this method to the CartService class:

```typescript
// ADD THIS IMPORT AT TOP
import { EmailService } from '../../email/email.service';

// ADD THIS TO CONSTRUCTOR
constructor(
  @InjectModel(Cart.name) private cartModel: Model<Cart>,
  @InjectModel(CartItem.name) private cartItemModel: Model<CartItem>,
  private emailService: EmailService,  // ADD THIS
) {}

// ADD THIS NEW METHOD
async sendAbandonedCartReminders(): Promise<void> {
  /**
   * Send abandoned cart reminder emails
   * Call this method periodically (e.g., every 24 hours) using a scheduler
   */
  try {
    // Find carts abandoned for 24+ hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const abandonedCarts = await this.cartModel
      .find({
        status: 'ACTIVE',
        updatedAt: { $lt: twentyFourHoursAgo },
        totalAmount: { $gt: 0 },
      })
      .populate('userId');

    for (const cart of abandonedCarts) {
      try {
        // Get user info
        const user = cart.userId as any;
        const cartLink = `${process.env.APP_URL}/cart/${cart._id}`;

        // Send abandoned cart email
        await this.emailService.sendAbandonedCartEmail(
          user.email,
          user.firstName || 'Valued Customer',
          cart.totalAmount,
          cartLink
        );

        // Mark cart as abandoned
        await this.cartModel.findByIdAndUpdate(cart._id, {
          status: 'ABANDONED',
        });

        console.log(`Sent abandoned cart email to ${user.email}`);
      } catch (error) {
        console.error(`Failed to send abandoned cart email for cart ${cart._id}:`, error);
        // Continue with next cart even if one fails
      }
    }
  } catch (error) {
    console.error('Error in sendAbandonedCartReminders:', error);
  }
}
```

---

## 3. Set Up Scheduled Email Tasks

### Create a Scheduler Service

**File:** `src/modules/scheduler/scheduler.service.ts`

```typescript
import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { CartService } from '../cart-wishlist/services/cart.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(private cartService: CartService) {}

  /**
   * Run every 24 hours at 2 AM
   * Send abandoned cart reminder emails
   */
  @Cron('0 2 * * *')
  async handleAbandonedCartReminders() {
    this.logger.log('Starting abandoned cart reminder job...');
    await this.cartService.sendAbandonedCartReminders();
    this.logger.log('Completed abandoned cart reminder job');
  }

  /**
   * Run every hour
   * Send recovery emails for carts abandoned 48+ hours
   */
  @Cron('0 * * * *')
  async handleCartRecovery() {
    this.logger.log('Starting cart recovery job...');
    // Add your recovery logic here
    this.logger.log('Completed cart recovery job');
  }
}
```

### Add Scheduler Module

**File:** `src/modules/scheduler/scheduler.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerService } from './scheduler.service';
import { CartWishlistModule } from '../cart-wishlist/cart-wishlist.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    CartWishlistModule,
  ],
  providers: [SchedulerService],
})
export class SchedulerModule {}
```

### Add to App Module

**File:** `src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { SchedulerModule } from './modules/scheduler/scheduler.module';
// ... other imports

@Module({
  imports: [
    ConfigModule.forRoot(),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get('MONGODB_URI'),
      }),
      inject: [ConfigService],
    }),
    // ... other modules
    SchedulerModule,  // ADD THIS
  ],
})
export class AppModule {}
```

---

## 4. Integration Checklist

- [ ] Install nodemailer: `npm install nodemailer @types/nodemailer`
- [ ] Add email configuration to `.env`
- [ ] Import EmailModule in AuthModule
- [ ] Import EmailModule in CartWishlistModule
- [ ] Update AuthService with email methods
- [ ] Update CartService with email methods
- [ ] Install scheduler: `npm install @nestjs/schedule`
- [ ] Create SchedulerService
- [ ] Add SchedulerModule to AppModule
- [ ] Test email sending

---

## 5. Testing Email Integration

### Test Signup Email

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Test Password Reset Email

```bash
curl -X POST http://localhost:3000/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

### Test Abandoned Cart Email (Manual)

```bash
# In your scheduler service, call directly:
await this.cartService.sendAbandonedCartReminders();
```

---

## Environment Setup

Update your `.env` file:

```env
# Email Configuration
EMAIL_PROVIDER=gmail
EMAIL_FROM=noreply@etihad-revio.com
GMAIL_USER=your-email@gmail.com
GMAIL_PASSWORD=your-app-password

# Application URLs
APP_URL=http://localhost:3000
CLIENT_URL=http://localhost:3000/client
```

---

## Production Checklist

- [ ] Use SendGrid or similar for production (not Gmail)
- [ ] Set up email templates in database
- [ ] Implement email rate limiting
- [ ] Add email delivery tracking
- [ ] Set up bounce handling
- [ ] Monitor email service health
- [ ] Add unsubscribe management
- [ ] Test with production email provider

---

**Status**: ✅ Ready for Integration  
**Estimated Setup Time**: 30-45 minutes

