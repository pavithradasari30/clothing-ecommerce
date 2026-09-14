import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum TransactionType {
  PURCHASE = 'PURCHASE',
  SALE = 'SALE',
  RETURN = 'RETURN',
  DAMAGE = 'DAMAGE',
  ADJUSTMENT = 'ADJUSTMENT',
  TRANSFER_IN = 'TRANSFER_IN',
  TRANSFER_OUT = 'TRANSFER_OUT',
  STOCK_TAKE = 'STOCK_TAKE',
  RESERVATION = 'RESERVATION',
  RELEASE = 'RELEASE',
}

export enum ReferenceType {
  ORDER = 'ORDER',
  PURCHASE = 'PURCHASE',
  RETURN = 'RETURN',
  TRANSFER = 'TRANSFER',
  MANUAL = 'MANUAL',
  OTHER = 'OTHER',
}

@Schema({ timestamps: true })
export class InventoryTransaction extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Inventory' })
  inventoryId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Product' })
  productId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'ProductVariant' })
  variantId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Warehouse' })
  warehouseId: Types.ObjectId;

  @Prop({ type: String, enum: TransactionType, required: true })
  transactionType: TransactionType;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  previousQuantity: number;

  @Prop({ required: true })
  newQuantity: number;

  @Prop({ type: String, enum: ReferenceType })
  referenceType: ReferenceType;

  @Prop({ type: Types.ObjectId, default: null })
  referenceId: Types.ObjectId | string;

  @Prop()
  reason: string;

  @Prop()
  notes: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;
}

export const InventoryTransactionSchema = SchemaFactory.createForClass(InventoryTransaction);

// Indexes - Important for immutable audit trail
InventoryTransactionSchema.index({ inventoryId: 1 });
InventoryTransactionSchema.index({ variantId: 1 });
InventoryTransactionSchema.index({ warehouseId: 1 });
InventoryTransactionSchema.index({ transactionType: 1 });
InventoryTransactionSchema.index({ referenceType: 1 });
InventoryTransactionSchema.index({ referenceId: 1 });
InventoryTransactionSchema.index({ createdAt: -1 });
InventoryTransactionSchema.index({ productId: 1 });
InventoryTransactionSchema.index({ variantId: 1, warehouseId: 1 });
