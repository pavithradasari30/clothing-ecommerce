import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ImageStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class ProductImage extends Document {
  @Prop({ required: true, type: String, ref: 'Product' })
  productId: string;

  @Prop({ type: String, ref: 'ProductVariant', default: null })
  variantId: string;

  @Prop({ required: true })
  imageUrl: string;

  @Prop({ default: null })
  altText: string;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ default: false })
  isPrimary: boolean;

  @Prop({ type: String, enum: ImageStatus, default: ImageStatus.ACTIVE })
  status: ImageStatus;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const ProductImageSchema = SchemaFactory.createForClass(ProductImage);

// Create indexes
ProductImageSchema.index({ productId: 1 });
ProductImageSchema.index({ variantId: 1 });
ProductImageSchema.index({ status: 1 });
ProductImageSchema.index({ productId: 1, isPrimary: 1 });
