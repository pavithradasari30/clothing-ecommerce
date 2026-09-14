import { IsString, IsOptional, IsEnum, IsNumber, IsBoolean, IsMongoId } from 'class-validator';
import { ImageStatus } from '@/schemas';

export class CreateProductImageDto {
  @IsMongoId()
  productId: string;

  @IsOptional()
  @IsMongoId()
  variantId?: string;

  @IsString()
  imageUrl: string;

  @IsOptional()
  @IsString()
  altText?: string;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @IsOptional()
  @IsEnum(ImageStatus)
  status?: ImageStatus;
}

export class UpdateProductImageDto {
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  altText?: string;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @IsOptional()
  @IsEnum(ImageStatus)
  status?: ImageStatus;
}

export class ProductImageResponseDto {
  _id: string;
  productId: string;
  variantId?: string;
  imageUrl: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
  status: ImageStatus;
  createdAt: Date;
  updatedAt: Date;
}
