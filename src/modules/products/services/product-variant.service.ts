import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductVariant } from '@/schemas';
import { CreateProductVariantDto, UpdateProductVariantDto, ProductVariantResponseDto } from '../dto/product-variant.dto';

@Injectable()
export class ProductVariantService {
  constructor(
    @InjectModel(ProductVariant.name) private variantModel: Model<ProductVariant>,
  ) {}

  async createVariant(dto: CreateProductVariantDto): Promise<ProductVariantResponseDto> {
    const existingVariant = await this.variantModel.findOne({
      $or: [{ sku: dto.sku }, { barcode: dto.barcode }],
    });

    if (existingVariant) {
      throw new BadRequestException('Variant with this SKU or barcode already exists');
    }

    // Check for duplicate productId + color + size combination
    const duplicateCombo = await this.variantModel.findOne({
      productId: dto.productId,
      color: dto.color,
      size: dto.size,
    });

    if (duplicateCombo) {
      throw new BadRequestException('Variant with this product, color, and size combination already exists');
    }

    const variant = new this.variantModel(dto);
    await variant.save();
    return this.mapToResponseDto(variant);
  }

  async getVariantsByProductId(productId: string, skip = 0, limit = 10): Promise<{ data: ProductVariantResponseDto[]; total: number }> {
    const [variants, total] = await Promise.all([
      this.variantModel
        .find({ productId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.variantModel.countDocuments({ productId }),
    ]);

    return {
      data: variants.map((variant) => this.mapToResponseDto(variant)),
      total,
    };
  }

  async getVariantById(id: string): Promise<ProductVariantResponseDto> {
    const variant = await this.variantModel.findById(id);
    if (!variant) {
      throw new NotFoundException('Variant not found');
    }
    return this.mapToResponseDto(variant);
  }

  async getVariantBySku(sku: string): Promise<ProductVariantResponseDto> {
    const variant = await this.variantModel.findOne({ sku });
    if (!variant) {
      throw new NotFoundException('Variant not found');
    }
    return this.mapToResponseDto(variant);
  }

  async getVariantsByColor(productId: string, color: string): Promise<ProductVariantResponseDto[]> {
    const variants = await this.variantModel.find({ productId, color });
    return variants.map((variant) => this.mapToResponseDto(variant));
  }

  async getVariantsBySize(productId: string, size: string): Promise<ProductVariantResponseDto[]> {
    const variants = await this.variantModel.find({ productId, size });
    return variants.map((variant) => this.mapToResponseDto(variant));
  }

  async updateVariant(id: string, dto: UpdateProductVariantDto): Promise<ProductVariantResponseDto> {
    const variant = await this.variantModel.findById(id);
    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    // Check for duplicate SKU if being updated
    if (dto.sku && dto.sku !== variant.sku) {
      const existing = await this.variantModel.findOne({ sku: dto.sku, _id: { $ne: id } });
      if (existing) {
        throw new BadRequestException('Variant with this SKU already exists');
      }
    }

    // Check for duplicate barcode if being updated
    if (dto.barcode && dto.barcode !== variant.barcode) {
      const existing = await this.variantModel.findOne({ barcode: dto.barcode, _id: { $ne: id } });
      if (existing) {
        throw new BadRequestException('Variant with this barcode already exists');
      }
    }

    Object.assign(variant, dto);
    await variant.save();
    return this.mapToResponseDto(variant);
  }

  async deleteVariant(id: string): Promise<void> {
    const variant = await this.variantModel.findById(id);
    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    await this.variantModel.findByIdAndDelete(id);
  }

  async getAllVariants(skip = 0, limit = 10, status?: string): Promise<{ data: ProductVariantResponseDto[]; total: number }> {
    const query: any = {};
    if (status) {
      query.status = status;
    }

    const [variants, total] = await Promise.all([
      this.variantModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.variantModel.countDocuments(query),
    ]);

    return {
      data: variants.map((variant) => this.mapToResponseDto(variant)),
      total,
    };
  }

  private mapToResponseDto(variant: any): ProductVariantResponseDto {
    return {
      _id: variant._id?.toString(),
      productId: variant.productId?.toString(),
      sku: variant.sku,
      barcode: variant.barcode,
      color: variant.color,
      size: variant.size,
      price: variant.price,
      discountPrice: variant.discountPrice,
      weight: variant.weight,
      status: variant.status,
      createdAt: variant.createdAt,
      updatedAt: variant.updatedAt,
    };
  }
}
