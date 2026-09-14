import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductAttributeValue } from '@/schemas';
import { CreateProductAttributeValueDto, UpdateProductAttributeValueDto, ProductAttributeValueResponseDto } from '../dto/product-attribute-value.dto';

@Injectable()
export class ProductAttributeValueService {
  constructor(
    @InjectModel(ProductAttributeValue.name) private attributeValueModel: Model<ProductAttributeValue>,
  ) {}

  async createAttributeValue(dto: CreateProductAttributeValueDto): Promise<ProductAttributeValueResponseDto> {
    // Check for duplicate value for this attribute
    const existing = await this.attributeValueModel.findOne({
      attributeId: dto.attributeId,
      value: dto.value,
    });

    if (existing) {
      throw new BadRequestException('Attribute value already exists for this attribute');
    }

    const attributeValue = new this.attributeValueModel(dto);
    await attributeValue.save();
    return this.mapToResponseDto(attributeValue);
  }

  async getAttributeValuesByAttributeId(attributeId: string, skip = 0, limit = 10): Promise<{ data: ProductAttributeValueResponseDto[]; total: number }> {
    const [values, total] = await Promise.all([
      this.attributeValueModel
        .find({ attributeId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.attributeValueModel.countDocuments({ attributeId }),
    ]);

    return {
      data: values.map((value) => this.mapToResponseDto(value)),
      total,
    };
  }

  async getAttributeValueById(id: string): Promise<ProductAttributeValueResponseDto> {
    const value = await this.attributeValueModel.findById(id);
    if (!value) {
      throw new NotFoundException('Attribute value not found');
    }
    return this.mapToResponseDto(value);
  }

  async getAttributeValueByCode(attributeId: string, code: string): Promise<ProductAttributeValueResponseDto> {
    const value = await this.attributeValueModel.findOne({ attributeId, code });
    if (!value) {
      throw new NotFoundException('Attribute value not found');
    }
    return this.mapToResponseDto(value);
  }

  async updateAttributeValue(id: string, dto: UpdateProductAttributeValueDto): Promise<ProductAttributeValueResponseDto> {
    const value = await this.attributeValueModel.findById(id);
    if (!value) {
      throw new NotFoundException('Attribute value not found');
    }

    // Check for duplicate value if being updated
    if (dto.value && dto.value !== value.value) {
      const existing = await this.attributeValueModel.findOne({
        attributeId: value.attributeId,
        value: dto.value,
        _id: { $ne: id },
      });
      if (existing) {
        throw new BadRequestException('Attribute value already exists for this attribute');
      }
    }

    Object.assign(value, dto);
    await value.save();
    return this.mapToResponseDto(value);
  }

  async deleteAttributeValue(id: string): Promise<void> {
    const value = await this.attributeValueModel.findById(id);
    if (!value) {
      throw new NotFoundException('Attribute value not found');
    }

    await this.attributeValueModel.findByIdAndDelete(id);
  }

  async deleteAttributeValuesByAttributeId(attributeId: string): Promise<void> {
    await this.attributeValueModel.deleteMany({ attributeId });
  }

  async getAllAttributeValues(skip = 0, limit = 10, status?: string): Promise<{ data: ProductAttributeValueResponseDto[]; total: number }> {
    const query: any = {};
    if (status) {
      query.status = status;
    }

    const [values, total] = await Promise.all([
      this.attributeValueModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.attributeValueModel.countDocuments(query),
    ]);

    return {
      data: values.map((value) => this.mapToResponseDto(value)),
      total,
    };
  }

  private mapToResponseDto(value: any): ProductAttributeValueResponseDto {
    return {
      _id: value._id?.toString(),
      attributeId: value.attributeId?.toString(),
      value: value.value,
      code: value.code,
      status: value.status,
      createdAt: value.createdAt,
      updatedAt: value.updatedAt,
    };
  }
}
