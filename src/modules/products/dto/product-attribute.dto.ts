import { IsString, IsOptional, IsEnum } from 'class-validator';
import { AttributeStatus } from '@/schemas';

export class CreateProductAttributeDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(AttributeStatus)
  status?: AttributeStatus;
}

export class UpdateProductAttributeDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(AttributeStatus)
  status?: AttributeStatus;
}

export class ProductAttributeResponseDto {
  _id: string;
  name: string;
  code: string;
  description?: string;
  status: AttributeStatus;
  createdAt: Date;
  updatedAt: Date;
}
