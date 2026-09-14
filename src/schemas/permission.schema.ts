import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum PermissionModule {
  USER = 'USER',
  PRODUCT = 'PRODUCT',
  ORDER = 'ORDER',
  PAYMENT = 'PAYMENT',
  REVIEW = 'REVIEW',
  NOTIFICATION = 'NOTIFICATION',
  ROLE = 'ROLE',
  PERMISSION = 'PERMISSION',
  INFLUENCER = 'INFLUENCER',
  INVENTORY = 'INVENTORY',
  REPORT = 'REPORT',
}

export enum PermissionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum PermissionCode {
  // User permissions
  USER_CREATE = 'USER_CREATE',
  USER_READ = 'USER_READ',
  USER_UPDATE = 'USER_UPDATE',
  USER_DELETE = 'USER_DELETE',
  USER_LIST = 'USER_LIST',

  // Product permissions
  PRODUCT_CREATE = 'PRODUCT_CREATE',
  PRODUCT_READ = 'PRODUCT_READ',
  PRODUCT_UPDATE = 'PRODUCT_UPDATE',
  PRODUCT_DELETE = 'PRODUCT_DELETE',
  PRODUCT_LIST = 'PRODUCT_LIST',

  // Order permissions
  ORDER_CREATE = 'ORDER_CREATE',
  ORDER_READ = 'ORDER_READ',
  ORDER_UPDATE = 'ORDER_UPDATE',
  ORDER_CANCEL = 'ORDER_CANCEL',
  ORDER_LIST = 'ORDER_LIST',

  // Payment permissions
  PAYMENT_PROCESS = 'PAYMENT_PROCESS',
  PAYMENT_REFUND = 'PAYMENT_REFUND',
  PAYMENT_LIST = 'PAYMENT_LIST',

  // Review permissions
  REVIEW_CREATE = 'REVIEW_CREATE',
  REVIEW_READ = 'REVIEW_READ',
  REVIEW_UPDATE = 'REVIEW_UPDATE',
  REVIEW_DELETE = 'REVIEW_DELETE',
  REVIEW_LIST = 'REVIEW_LIST',
  REVIEW_MODERATE = 'REVIEW_MODERATE',

  // Notification permissions
  NOTIFICATION_SEND = 'NOTIFICATION_SEND',
  NOTIFICATION_READ = 'NOTIFICATION_READ',
  NOTIFICATION_DELETE = 'NOTIFICATION_DELETE',

  // Role & Permission management
  ROLE_CREATE = 'ROLE_CREATE',
  ROLE_UPDATE = 'ROLE_UPDATE',
  ROLE_DELETE = 'ROLE_DELETE',
  ROLE_LIST = 'ROLE_LIST',
  PERMISSION_MANAGE = 'PERMISSION_MANAGE',

  // Influencer permissions
  INFLUENCER_VIEW = 'INFLUENCER_VIEW',
  INFLUENCER_MANAGE = 'INFLUENCER_MANAGE',
  INFLUENCER_COMMISSION = 'INFLUENCER_COMMISSION',

  // Inventory permissions
  INVENTORY_VIEW = 'INVENTORY_VIEW',
  INVENTORY_MANAGE = 'INVENTORY_MANAGE',

  // Report permissions
  REPORT_VIEW = 'REPORT_VIEW',
  REPORT_GENERATE = 'REPORT_GENERATE',
}

@Schema({ timestamps: true })
export class Permission extends Document {
  @Prop({ type: String, enum: PermissionModule, required: true })
  module: PermissionModule;

  @Prop({ type: String, enum: PermissionCode, unique: true, required: true })
  code: PermissionCode;

  @Prop({ required: true })
  name: string;

  @Prop({ default: null })
  description: string;

  @Prop({ type: String, enum: PermissionStatus, default: PermissionStatus.ACTIVE })
  status: PermissionStatus;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);

// Create indexes for better query performance
PermissionSchema.index({ code: 1, module: 1, status: 1 });
