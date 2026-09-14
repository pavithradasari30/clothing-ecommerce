import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum AttributeValueStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class ProductAttributeValue extends Document {
  @Prop({ required: true, type: String, ref: 'ProductAttribute' })
  attributeId: string;

  @Prop({ required: true })
  value: string;

  @Prop({ default: null })
  code: string;

  @Prop({ type: String, enum: AttributeValueStatus, default: AttributeValueStatus.ACTIVE })
  status: AttributeValueStatus;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const ProductAttributeValueSchema = SchemaFactory.createForClass(ProductAttributeValue);

// Create indexes
ProductAttributeValueSchema.index({ attributeId: 1 });
ProductAttributeValueSchema.index({ status: 1 });
ProductAttributeValueSchema.index({ attributeId: 1, value: 1 }, { unique: true });
