import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum WarehouseStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true })
export class Warehouse extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  code: string;

  @Prop()
  description: string;

  @Prop({ required: true })
  addressLine1: string;

  @Prop()
  addressLine2: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  state: string;

  @Prop()
  country: string;

  @Prop()
  postalCode: string;

  @Prop()
  contactName: string;

  @Prop()
  contactNumber: string;

  @Prop({ type: String, enum: WarehouseStatus, default: WarehouseStatus.ACTIVE })
  status: WarehouseStatus;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  updatedBy: Types.ObjectId;

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;

  @Prop({ type: Date, default: () => new Date() })
  updatedAt: Date;
}

export const WarehouseSchema = SchemaFactory.createForClass(Warehouse);

// Indexes
WarehouseSchema.index({ code: 1 }, { unique: true });
WarehouseSchema.index({ city: 1 });
WarehouseSchema.index({ state: 1 });
WarehouseSchema.index({ status: 1 });
