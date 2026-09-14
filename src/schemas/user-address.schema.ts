import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum AddressType {
  HOME = 'HOME',
  WORK = 'WORK',
  OTHER = 'OTHER',
}

@Schema({ timestamps: true })
export class UserAddress extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: AddressType, required: true })
  addressType: AddressType;

  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  mobileNumber: string;

  @Prop({ required: true })
  addressLine1: string;

  @Prop({ default: null })
  addressLine2: string;

  @Prop({ default: null })
  landmark: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  state: string;

  @Prop({ required: true })
  country: string;

  @Prop({ required: true })
  postalCode: string;

  @Prop({ default: false })
  isDefault: boolean;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const UserAddressSchema = SchemaFactory.createForClass(UserAddress);

// Create indexes for better query performance
UserAddressSchema.index({ userId: 1 });
UserAddressSchema.index({ userId: 1, isDefault: 1 });
