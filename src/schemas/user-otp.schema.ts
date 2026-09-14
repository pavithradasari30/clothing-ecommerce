import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum OTPPurpose {
  REGISTER = 'REGISTER',
  LOGIN = 'LOGIN',
  FORGOT_PASSWORD = 'FORGOT_PASSWORD',
  VERIFY_EMAIL = 'VERIFY_EMAIL',
  VERIFY_MOBILE = 'VERIFY_MOBILE',
  CHANGE_EMAIL = 'CHANGE_EMAIL',
  CHANGE_MOBILE = 'CHANGE_MOBILE',
}

export enum OTPStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  EXPIRED = 'EXPIRED',
}

@Schema({ timestamps: true })
export class UserOTP extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  userId: Types.ObjectId;

  @Prop({ default: null })
  email: string;

  @Prop({ default: null })
  mobileNumber: string;

  @Prop({ required: true })
  otp: string; // Store hash of OTP

  @Prop({ type: String, enum: OTPPurpose, required: true })
  purpose: OTPPurpose;

  @Prop({ default: 0 })
  attempts: number;

  @Prop({ default: 5 })
  maxAttempts: number;

  @Prop({ type: String, enum: OTPStatus, default: OTPStatus.PENDING })
  status: OTPStatus;

  @Prop({ required: true, type: Date })
  expiresAt: Date;

  @Prop({ type: Date, default: null })
  verifiedAt: Date;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const UserOTPSchema = SchemaFactory.createForClass(UserOTP);

// Create indexes for better query performance
UserOTPSchema.index({ userId: 1 });
UserOTPSchema.index({ email: 1 });
UserOTPSchema.index({ mobileNumber: 1 });
UserOTPSchema.index({ status: 1 });
UserOTPSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index for automatic cleanup
