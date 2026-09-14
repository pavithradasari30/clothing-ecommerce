import { IsString, IsOptional, IsEnum, IsNumber, IsMongoId, Min } from 'class-validator';
import { VariantStatus } from '@/schemas';

export class CreateProductVariantDto {
  @IsMongoId()
  productId: string;

  @IsString()
  sku: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsString()
  color: string;

  @IsString()
  size: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;

  @IsOptional()
  @IsEnum(VariantStatus)
  status?: VariantStatus;
}

export class UpdateProductVariantDto {
  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  size?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;

  @IsOptional()
  @IsEnum(VariantStatus)
  status?: VariantStatus;
}

export class ProductVariantResponseDto {
  _id: string;
  productId: string;
  sku: string;
  barcode?: string;
  color: string;
  size: string;
  price: number;
  discountPrice?: number;
  weight?: number;
  status: VariantStatus;
  createdAt: Date;
  updatedAt: Date;
}
