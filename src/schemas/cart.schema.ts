import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum CartStatus {
  ACTIVE = 'ACTIVE',
  CONVERTED = 'CONVERTED',
  ABANDONED = 'ABANDONED',
}

@Schema({ timestamps: true })
export class Cart extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: CartStatus, default: CartStatus.ACTIVE, index: true })
  status: CartStatus;

  @Prop({ required: true, default: 0 })
  totalItems: number;

  @Prop({ required: true, default: 0 })
  totalAmount: number;

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;

  @Prop({ type: Date, default: () => new Date() })
  updatedAt: Date;
}

export const CartSchema = SchemaFactory.createForClass(Cart);

// Unique index: each user has one active cart
CartSchema.index({ userId: 1, status: 1 }, { unique: true, sparse: true });
