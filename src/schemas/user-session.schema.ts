import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class UserSession extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  refreshToken: string; // Store hash of refresh token

  @Prop({ default: null })
  deviceId: string;

  @Prop({ default: null })
  deviceName: string;

  @Prop({ default: null })
  browser: string;

  @Prop({ default: null })
  operatingSystem: string;

  @Prop({ default: null })
  ipAddress: string;

  @Prop({ required: true, type: Date })
  expiresAt: Date;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Date, default: null })
  lastUsedAt: Date;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const UserSessionSchema = SchemaFactory.createForClass(UserSession);

// Create indexes for better query performance
UserSessionSchema.index({ userId: 1 });
UserSessionSchema.index({ refreshToken: 1 });
UserSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
UserSessionSchema.index({ userId: 1, isActive: 1 });
