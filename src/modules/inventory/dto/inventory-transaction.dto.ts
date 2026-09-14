import { IsString, IsOptional, IsEnum, IsNotEmpty, IsNumber, Min, IsMongoId } from 'class-validator';
import { TransactionType, ReferenceType } from '@/schemas';

export class CreateTransactionDto {
  @IsMongoId()
  @IsNotEmpty()
  inventoryId: string;

  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @IsMongoId()
  @IsNotEmpty()
  variantId: string;

  @IsMongoId()
  @IsNotEmpty()
  warehouseId: string;

  @IsEnum(TransactionType)
  @IsNotEmpty()
  transactionType: TransactionType;

  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @IsNumber()
  @IsNotEmpty()
  previousQuantity: number;

  @IsNumber()
  @IsNotEmpty()
  newQuantity: number;

  @IsEnum(ReferenceType)
  @IsOptional()
  referenceType: ReferenceType;

  @IsString()
  @IsOptional()
  referenceId: string;

  @IsString()
  @IsOptional()
  reason: string;

  @IsString()
  @IsOptional()
  notes: string;
}

export class TransactionFilterDto {
  @IsMongoId()
  @IsOptional()
  inventoryId: string;

  @IsMongoId()
  @IsOptional()
  variantId: string;

  @IsMongoId()
  @IsOptional()
  warehouseId: string;

  @IsEnum(TransactionType)
  @IsOptional()
  transactionType: TransactionType;

  @IsEnum(ReferenceType)
  @IsOptional()
  referenceType: ReferenceType;

  @IsString()
  @IsOptional()
  startDate: string;

  @IsString()
  @IsOptional()
  endDate: string;
}

export class InventoryTransactionResponseDto {
  _id: string;
  inventoryId: string;
  productId: string;
  variantId: string;
  warehouseId: string;
  transactionType: TransactionType;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  referenceType: ReferenceType;
  referenceId: string;
  reason: string;
  notes: string;
  createdBy: string;
  createdAt: Date;
}

export class TransferStockDto {
  @IsMongoId()
  @IsNotEmpty()
  fromWarehouseId: string;

  @IsMongoId()
  @IsNotEmpty()
  toWarehouseId: string;

  @IsMongoId()
  @IsNotEmpty()
  variantId: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  quantity: number;

  @IsString()
  @IsOptional()
  notes: string;
}

export class LowStockReportDto {
  variantId: string;
  productId: string;
  warehouseId: string;
  currentStock: number;
  reorderLevel: number;
  reorderQuantity: number;
  status: string;
}
