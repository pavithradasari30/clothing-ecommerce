import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum BrandStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class Brand extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  slug: string;

  @Prop({ default: null })
  description: string;

  @Prop({ default: null })
  logo: string;

  @Prop({ default: null })
  website: string;

  @Prop({ type: String, enum: BrandStatus, default: BrandStatus.ACTIVE })
  status: BrandStatus;

  @Prop({ type: String, ref: 'User', default: null })
  createdBy: string;

  @Prop({ type: String, ref: 'User', default: null })
  updatedBy: string;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const BrandSchema = SchemaFactory.createForClass(Brand);

// Create indexes
BrandSchema.index({ code: 1 }, { unique: true });
BrandSchema.index({ slug: 1 }, { unique: true });
BrandSchema.index({ status: 1 });
