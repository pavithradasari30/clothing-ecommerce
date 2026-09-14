import { IsString, IsOptional, IsEnum, IsUrl } from 'class-validator';
import { BrandStatus } from '@/schemas';

export class CreateBrandDto {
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
  @IsString()
  logo?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsEnum(BrandStatus)
  status?: BrandStatus;
}

export class UpdateBrandDto {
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
  @IsString()
  logo?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsEnum(BrandStatus)
  status?: BrandStatus;
}

export class BrandResponseDto {
  _id: string;
  name: string;
  code: string;
  slug: string;
  description?: string;
  logo?: string;
  website?: string;
  status: BrandStatus;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}
