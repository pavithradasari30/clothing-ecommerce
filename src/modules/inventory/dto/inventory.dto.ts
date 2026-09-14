import { IsString, IsOptional, IsEnum, IsNotEmpty, IsNumber, Min, IsMongoId } from 'class-validator';
import { InventoryStatus } from '@/schemas';

export class CreateInventoryDto {
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @IsMongoId()
  @IsNotEmpty()
  variantId: string;

  @IsMongoId()
  @IsNotEmpty()
  warehouseId: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  quantity: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  reservedQuantity: number = 0;

  @IsNumber()
  @IsOptional()
  @Min(0)
  reorderLevel: number = 0;

  @IsNumber()
  @IsOptional()
  @Min(0)
  reorderQuantity: number = 0;

  @IsEnum(InventoryStatus)
  @IsOptional()
  status: InventoryStatus = InventoryStatus.IN_STOCK;
}

export class UpdateInventoryDto {
  @IsNumber()
  @IsOptional()
  @Min(0)
  quantity: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  reservedQuantity: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  reorderLevel: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  reorderQuantity: number;

  @IsEnum(InventoryStatus)
  @IsOptional()
  status: InventoryStatus;
}

export class InventoryResponseDto {
  _id: string;
  productId: string;
  variantId: string;
  warehouseId: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  reorderLevel: number;
  reorderQuantity: number;
  status: InventoryStatus;
  lastStockUpdatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class StockAdjustmentDto {
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsOptional()
  notes: string;
}

export class ReserveStockDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  quantity: number;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsOptional()
  notes: string;
}

export class ReleaseReservationDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  quantity: number;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsOptional()
  notes: string;
}
