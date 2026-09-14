import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from '@/schemas';
import { CreateProductDto, UpdateProductDto, ProductResponseDto } from '../dto/product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  async createProduct(dto: CreateProductDto, userId: string): Promise<ProductResponseDto> {
    const existingProduct = await this.productModel.findOne({ slug: dto.slug });
    if (existingProduct) {
      throw new BadRequestException('Product with this slug already exists');
    }

    const product = new this.productModel({
      ...dto,
      createdBy: userId,
    });

    await product.save();
    await product.populate('categoryId brandId');
    return this.mapToResponseDto(product);
  }

  async getAllProducts(
    skip = 0,
    limit = 10,
    filters?: { categoryId?: string; brandId?: string; status?: string; gender?: string },
  ): Promise<{ data: ProductResponseDto[]; total: number }> {
    const query: any = {};
    if (filters?.categoryId) query.categoryId = filters.categoryId;
    if (filters?.brandId) query.brandId = filters.brandId;
    if (filters?.status) query.status = filters.status;
    if (filters?.gender) query.gender = filters.gender;

    const [products, total] = await Promise.all([
      this.productModel
        .find(query)
        .populate('categoryId brandId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.productModel.countDocuments(query),
    ]);

    return {
      data: products.map((product) => this.mapToResponseDto(product)),
      total,
    };
  }

  async getProductById(id: string): Promise<ProductResponseDto> {
    const product = await this.productModel.findById(id).populate('categoryId brandId');
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return this.mapToResponseDto(product);
  }

  async getProductBySlug(slug: string): Promise<ProductResponseDto> {
    const product = await this.productModel.findOne({ slug }).populate('categoryId brandId');
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return this.mapToResponseDto(product);
  }

  async getFeaturedProducts(limit = 10): Promise<ProductResponseDto[]> {
    const products = await this.productModel
      .find({ isFeatured: true, status: 'ACTIVE' })
      .populate('categoryId brandId')
      .limit(limit);
    return products.map((product) => this.mapToResponseDto(product));
  }

  async getNewArrivals(limit = 10): Promise<ProductResponseDto[]> {
    const products = await this.productModel
      .find({ isNewArrival: true, status: 'ACTIVE' })
      .populate('categoryId brandId')
      .sort({ createdAt: -1 })
      .limit(limit);
    return products.map((product) => this.mapToResponseDto(product));
  }

  async getBestSellers(limit = 10): Promise<ProductResponseDto[]> {
    const products = await this.productModel
      .find({ isBestSeller: true, status: 'ACTIVE' })
      .populate('categoryId brandId')
      .limit(limit);
    return products.map((product) => this.mapToResponseDto(product));
  }

  async updateProduct(id: string, dto: UpdateProductDto, userId: string): Promise<ProductResponseDto> {
    const product = await this.productModel.findById(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check for duplicate slug if being updated
    if (dto.slug && dto.slug !== product.slug) {
      const existing = await this.productModel.findOne({ slug: dto.slug, _id: { $ne: id } });
      if (existing) {
        throw new BadRequestException('Product with this slug already exists');
      }
    }

    Object.assign(product, dto, { updatedBy: userId });
    await product.save();
    await product.populate('categoryId brandId');
    return this.mapToResponseDto(product);
  }

  async deleteProduct(id: string): Promise<void> {
    const product = await this.productModel.findById(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productModel.findByIdAndDelete(id);
  }

  async searchProducts(searchTerm: string, limit = 20): Promise<ProductResponseDto[]> {
    const products = await this.productModel
      .find({
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } },
          { sku: { $regex: searchTerm, $options: 'i' } },
        ],
        status: 'ACTIVE',
      })
      .populate('categoryId brandId')
      .limit(limit);

    return products.map((product) => this.mapToResponseDto(product));
  }

  private mapToResponseDto(product: any): ProductResponseDto {
    return {
      _id: product._id?.toString(),
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      description: product.description,
      shortDescription: product.shortDescription,
      categoryId: product.categoryId?._id?.toString() || product.categoryId,
      brandId: product.brandId?._id?.toString() || product.brandId,
      gender: product.gender,
      productType: product.productType,
      basePrice: product.basePrice,
      discountPrice: product.discountPrice,
      taxPercentage: product.taxPercentage,
      status: product.status,
      isFeatured: product.isFeatured,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      createdBy: product.createdBy?.toString(),
      updatedBy: product.updatedBy?.toString(),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}
