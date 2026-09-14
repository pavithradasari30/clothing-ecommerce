import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductImage } from '@/schemas';
import { CreateProductImageDto, UpdateProductImageDto, ProductImageResponseDto } from '../dto/product-image.dto';

@Injectable()
export class ProductImageService {
  constructor(
    @InjectModel(ProductImage.name) private imageModel: Model<ProductImage>,
  ) {}

  async createImage(dto: CreateProductImageDto): Promise<ProductImageResponseDto> {
    // If marking as primary, unset other primary images for this product
    if (dto.isPrimary) {
      await this.imageModel.updateMany(
        { productId: dto.productId, _id: { $ne: null } },
        { isPrimary: false },
      );
    }

    const image = new this.imageModel(dto);
    await image.save();
    return this.mapToResponseDto(image);
  }

  async getImagesByProductId(productId: string, skip = 0, limit = 10): Promise<{ data: ProductImageResponseDto[]; total: number }> {
    const [images, total] = await Promise.all([
      this.imageModel
        .find({ productId })
        .sort({ isPrimary: -1, sortOrder: 1 })
        .skip(skip)
        .limit(limit),
      this.imageModel.countDocuments({ productId }),
    ]);

    return {
      data: images.map((image) => this.mapToResponseDto(image)),
      total,
    };
  }

  async getImagesByVariantId(variantId: string): Promise<ProductImageResponseDto[]> {
    const images = await this.imageModel.find({ variantId }).sort({ sortOrder: 1 });
    return images.map((image) => this.mapToResponseDto(image));
  }

  async getPrimaryImage(productId: string): Promise<ProductImageResponseDto> {
    const image = await this.imageModel.findOne({ productId, isPrimary: true });
    if (!image) {
      throw new NotFoundException('Primary image not found for this product');
    }
    return this.mapToResponseDto(image);
  }

  async getImageById(id: string): Promise<ProductImageResponseDto> {
    const image = await this.imageModel.findById(id);
    if (!image) {
      throw new NotFoundException('Image not found');
    }
    return this.mapToResponseDto(image);
  }

  async updateImage(id: string, dto: UpdateProductImageDto): Promise<ProductImageResponseDto> {
    const image = await this.imageModel.findById(id);
    if (!image) {
      throw new NotFoundException('Image not found');
    }

    // If marking as primary, unset other primary images for this product
    if (dto.isPrimary && !image.isPrimary) {
      await this.imageModel.updateMany(
        { productId: image.productId, _id: { $ne: id } },
        { isPrimary: false },
      );
    }

    Object.assign(image, dto);
    await image.save();
    return this.mapToResponseDto(image);
  }

  async deleteImage(id: string): Promise<void> {
    const image = await this.imageModel.findById(id);
    if (!image) {
      throw new NotFoundException('Image not found');
    }

    await this.imageModel.findByIdAndDelete(id);
  }

  async deleteImagesByProductId(productId: string): Promise<void> {
    await this.imageModel.deleteMany({ productId });
  }

  async getAllImages(skip = 0, limit = 10, status?: string): Promise<{ data: ProductImageResponseDto[]; total: number }> {
    const query: any = {};
    if (status) {
      query.status = status;
    }

    const [images, total] = await Promise.all([
      this.imageModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.imageModel.countDocuments(query),
    ]);

    return {
      data: images.map((image) => this.mapToResponseDto(image)),
      total,
    };
  }

  private mapToResponseDto(image: any): ProductImageResponseDto {
    return {
      _id: image._id?.toString(),
      productId: image.productId?.toString(),
      variantId: image.variantId?.toString(),
      imageUrl: image.imageUrl,
      altText: image.altText,
      sortOrder: image.sortOrder,
      isPrimary: image.isPrimary,
      status: image.status,
      createdAt: image.createdAt,
      updatedAt: image.updatedAt,
    };
  }
}
