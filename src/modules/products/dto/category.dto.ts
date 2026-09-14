import { IsString, IsOptional, IsEnum, IsNumber, IsMongoId } from 'class-validator';
import { CategoryStatus } from '@/schemas';

export class CreateCategoryDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsString()
  slug: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsMongoId()
  parentCategoryId?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsEnum(CategoryStatus)
  status?: CategoryStatus;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class UpdateCategoryDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsMongoId()
  parentCategoryId?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsEnum(CategoryStatus)
  status?: CategoryStatus;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class CategoryResponseDto {
  _id: string;
  name: string;
  code: string;
  slug: string;
  description?: string;
  parentCategoryId?: string;
  image?: string;
  status: CategoryStatus;
  sortOrder: number;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}
