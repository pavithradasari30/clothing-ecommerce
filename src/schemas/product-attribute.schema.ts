import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum AttributeStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class ProductAttribute extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  code: string;

  @Prop({ default: null })
  description: string;

  @Prop({ type: String, enum: AttributeStatus, default: AttributeStatus.ACTIVE })
  status: AttributeStatus;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const ProductAttributeSchema = SchemaFactory.createForClass(ProductAttribute);

// Create indexes
ProductAttributeSchema.index({ code: 1 }, { unique: true });
ProductAttributeSchema.index({ status: 1 });
