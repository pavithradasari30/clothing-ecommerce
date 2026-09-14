import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class CartItem extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Cart', index: true })
  cartId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Product', index: true })
  productId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'ProductVariant', index: true })
  variantId: Types.ObjectId;

  @Prop({ required: true, min: 1 })
  quantity: number;

  @Prop({ required: true })
  unitPrice: number;

  @Prop({ default: 0 })
  discountAmount: number;

  @Prop({ required: true })
  totalPrice: number;

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;

  @Prop({ type: Date, default: () => new Date() })
  updatedAt: Date;
}

export const CartItemSchema = SchemaFactory.createForClass(CartItem);

// Indexes
CartItemSchema.index({ cartId: 1, variantId: 1 }, { unique: true });
CartItemSchema.index({ cartId: 1 });
CartItemSchema.index({ productId: 1 });
CartItemSchema.index({ variantId: 1 });
