import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum CategoryStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class Category extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  slug: string;

  @Prop({ default: null })
  description: string;

  @Prop({ type: String, ref: 'Category', default: null })
  parentCategoryId: string;

  @Prop({ default: null })
  image: string;

  @Prop({ type: String, enum: CategoryStatus, default: CategoryStatus.ACTIVE })
  status: CategoryStatus;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ type: String, ref: 'User', default: null })
  createdBy: string;

  @Prop({ type: String, ref: 'User', default: null })
  updatedBy: string;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

// Create indexes
CategorySchema.index({ code: 1 }, { unique: true });
CategorySchema.index({ slug: 1 }, { unique: true });
CategorySchema.index({ parentCategoryId: 1 });
CategorySchema.index({ status: 1 });
CategorySchema.index({ sortOrder: 1 });
