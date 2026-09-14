import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductAttribute, ProductAttributeValue } from '@/schemas';
import { CreateProductAttributeDto, UpdateProductAttributeDto, ProductAttributeResponseDto } from '../dto/product-attribute.dto';

@Injectable()
export class ProductAttributeService {
  constructor(
    @InjectModel(ProductAttribute.name) private attributeModel: Model<ProductAttribute>,
    @InjectModel(ProductAttributeValue.name) private attributeValueModel: Model<ProductAttributeValue>,
  ) {}

  async createAttribute(dto: CreateProductAttributeDto): Promise<ProductAttributeResponseDto> {
    const existingAttribute = await this.attributeModel.findOne({ code: dto.code });
    if (existingAttribute) {
      throw new BadRequestException('Attribute with this code already exists');
    }

    const attribute = new this.attributeModel(dto);
    await attribute.save();
    return this.mapToResponseDto(attribute);
  }

  async getAllAttributes(skip = 0, limit = 10, status?: string): Promise<{ data: ProductAttributeResponseDto[]; total: number }> {
    const query: any = {};
    if (status) {
      query.status = status;
    }

    const [attributes, total] = await Promise.all([
      this.attributeModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.attributeModel.countDocuments(query),
    ]);

    return {
      data: attributes.map((attr) => this.mapToResponseDto(attr)),
      total,
    };
  }

  async getAttributeById(id: string): Promise<ProductAttributeResponseDto> {
    const attribute = await this.attributeModel.findById(id);
    if (!attribute) {
      throw new NotFoundException('Attribute not found');
    }
    return this.mapToResponseDto(attribute);
  }

  async getAttributeByCode(code: string): Promise<ProductAttributeResponseDto> {
    const attribute = await this.attributeModel.findOne({ code });
    if (!attribute) {
      throw new NotFoundException('Attribute not found');
    }
    return this.mapToResponseDto(attribute);
  }

  async updateAttribute(id: string, dto: UpdateProductAttributeDto): Promise<ProductAttributeResponseDto> {
    const attribute = await this.attributeModel.findById(id);
    if (!attribute) {
      throw new NotFoundException('Attribute not found');
    }

    // Check for duplicate code if being updated
    if (dto.code && dto.code !== attribute.code) {
      const existing = await this.attributeModel.findOne({ code: dto.code, _id: { $ne: id } });
      if (existing) {
        throw new BadRequestException('Attribute with this code already exists');
      }
    }

    Object.assign(attribute, dto);
    await attribute.save();
    return this.mapToResponseDto(attribute);
  }

  async deleteAttribute(id: string): Promise<void> {
    const attribute = await this.attributeModel.findById(id);
    if (!attribute) {
      throw new NotFoundException('Attribute not found');
    }

    // Delete all associated attribute values
    await this.attributeValueModel.deleteMany({ attributeId: id });
    await this.attributeModel.findByIdAndDelete(id);
  }

  private mapToResponseDto(attribute: any): ProductAttributeResponseDto {
    return {
      _id: attribute._id?.toString(),
      name: attribute.name,
      code: attribute.code,
      description: attribute.description,
      status: attribute.status,
      createdAt: attribute.createdAt,
      updatedAt: attribute.updatedAt,
    };
  }
}
