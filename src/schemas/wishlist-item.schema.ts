import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class WishlistItem extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Wishlist', index: true })
  wishlistId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Product', index: true })
  productId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'ProductVariant', default: null, index: true })
  variantId: Types.ObjectId;

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;

  @Prop({ type: Date, default: () => new Date() })
  updatedAt: Date;
}

export const WishlistItemSchema = SchemaFactory.createForClass(WishlistItem);

// Indexes
WishlistItemSchema.index({ wishlistId: 1, productId: 1, variantId: 1 }, { unique: true, sparse: true });
WishlistItemSchema.index({ wishlistId: 1 });
WishlistItemSchema.index({ productId: 1 });
WishlistItemSchema.index({ variantId: 1 });
