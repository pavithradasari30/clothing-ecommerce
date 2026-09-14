import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum InventoryStatus {
  IN_STOCK = 'IN_STOCK',
  LOW_STOCK = 'LOW_STOCK',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class Inventory extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Product' })
  productId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'ProductVariant' })
  variantId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Warehouse' })
  warehouseId: Types.ObjectId;

  @Prop({ required: true, default: 0 })
  quantity: number;

  @Prop({ required: true, default: 0 })
  reservedQuantity: number;

  @Prop({ required: true, default: 0 })
  availableQuantity: number;

  @Prop({ default: 0 })
  reorderLevel: number;

  @Prop({ default: 0 })
  reorderQuantity: number;

  @Prop({ type: String, enum: InventoryStatus, default: InventoryStatus.IN_STOCK })
  status: InventoryStatus;

  @Prop({ type: Date })
  lastStockUpdatedAt: Date;

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;

  @Prop({ type: Date, default: () => new Date() })
  updatedAt: Date;
}

export const InventorySchema = SchemaFactory.createForClass(Inventory);

// Indexes
InventorySchema.index({ variantId: 1, warehouseId: 1 }, { unique: true });
InventorySchema.index({ variantId: 1 });
InventorySchema.index({ warehouseId: 1 });
InventorySchema.index({ productId: 1 });
InventorySchema.index({ status: 1 });
InventorySchema.index({ lastStockUpdatedAt: -1 });
