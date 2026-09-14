import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum VariantStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class ProductVariant extends Document {
  @Prop({ required: true, type: String, ref: 'Product' })
  productId: string;

  @Prop({ required: true })
  sku: string;

  @Prop({ default: null })
  barcode: string;

  @Prop({ required: true })
  color: string;

  @Prop({ required: true })
  size: string;

  @Prop({ required: true, type: Number })
  price: number;

  @Prop({ default: null })
  discountPrice: number;

  @Prop({ default: null })
  weight: number;

  @Prop({ type: String, enum: VariantStatus, default: VariantStatus.ACTIVE })
  status: VariantStatus;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const ProductVariantSchema = SchemaFactory.createForClass(ProductVariant);

// Create indexes
ProductVariantSchema.index({ sku: 1 }, { unique: true });
ProductVariantSchema.index({ barcode: 1 }, { unique: true, sparse: true });
ProductVariantSchema.index({ productId: 1 });
ProductVariantSchema.index({ color: 1 });
ProductVariantSchema.index({ size: 1 });
ProductVariantSchema.index({ status: 1 });
ProductVariantSchema.index({ productId: 1, color: 1, size: 1 }, { unique: true });
