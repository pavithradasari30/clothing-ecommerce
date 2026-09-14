import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum Gender {
  MEN = 'MEN',
  WOMEN = 'WOMEN',
  UNISEX = 'UNISEX',
  KIDS = 'KIDS',
}

export enum ProductStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class Product extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  slug: string;

  @Prop({ default: null })
  sku: string;

  @Prop({ default: null })
  description: string;

  @Prop({ default: null })
  shortDescription: string;

  @Prop({ required: true, type: String, ref: 'Category' })
  categoryId: string;

  @Prop({ type: String, ref: 'Brand', default: null })
  brandId: string;

  @Prop({ type: String, enum: Gender, default: Gender.UNISEX })
  gender: Gender;

  @Prop({ default: null })
  productType: string;

  @Prop({ required: true, type: Number })
  basePrice: number;

  @Prop({ default: null })
  discountPrice: number;

  @Prop({ default: 0, type: Number })
  taxPercentage: number;

  @Prop({ type: String, enum: ProductStatus, default: ProductStatus.DRAFT })
  status: ProductStatus;

  @Prop({ default: false })
  isFeatured: boolean;

  @Prop({ default: false })
  isNewArrival: boolean;

  @Prop({ default: false })
  isBestSeller: boolean;

  @Prop({ type: String, ref: 'User', default: null })
  createdBy: string;

  @Prop({ type: String, ref: 'User', default: null })
  updatedBy: string;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Create indexes
ProductSchema.index({ slug: 1 }, { unique: true });
ProductSchema.index({ categoryId: 1 });
ProductSchema.index({ brandId: 1 });
ProductSchema.index({ gender: 1 });
ProductSchema.index({ status: 1 });
ProductSchema.index({ isFeatured: 1 });
ProductSchema.index({ isNewArrival: 1 });
ProductSchema.index({ isBestSeller: 1 });
ProductSchema.index({ createdAt: -1 });
