import { IsString, IsOptional, IsEnum, IsMongoId } from 'class-validator';
import { AttributeValueStatus } from '@/schemas';

export class CreateProductAttributeValueDto {
  @IsMongoId()
  attributeId: string;

  @IsString()
  value: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsEnum(AttributeValueStatus)
  status?: AttributeValueStatus;
}

export class UpdateProductAttributeValueDto {
  @IsOptional()
  @IsString()
  value?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsEnum(AttributeValueStatus)
  status?: AttributeValueStatus;
}

export class ProductAttributeValueResponseDto {
  _id: string;
  attributeId: string;
  value: string;
  code?: string;
  status: AttributeValueStatus;
  createdAt: Date;
  updatedAt: Date;
}
