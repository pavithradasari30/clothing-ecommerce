import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum RoleStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum RoleCode {
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
  INFLUENCER = 'INFLUENCER',
  MANUFACTURER = 'MANUFACTURER',
  USER = 'USER',
}

@Schema({ timestamps: true })
export class Role extends Document {
  @Prop({ type: String, enum: RoleCode, unique: true, required: true })
  code: RoleCode;

  @Prop({ required: true })
  name: string;

  @Prop({ default: null })
  description: string;

  @Prop({ default: false })
  isSystemRole: boolean;

  @Prop({ type: String, enum: RoleStatus, default: RoleStatus.ACTIVE })
  status: RoleStatus;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const RoleSchema = SchemaFactory.createForClass(Role);

// Create indexes for better query performance
RoleSchema.index({ code: 1, status: 1 });
