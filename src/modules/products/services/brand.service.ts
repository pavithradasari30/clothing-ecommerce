import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Brand } from '@/schemas';
import { CreateBrandDto, UpdateBrandDto, BrandResponseDto } from '../dto/brand.dto';

@Injectable()
export class BrandService {
  constructor(
    @InjectModel(Brand.name) private brandModel: Model<Brand>,
  ) {}

  async createBrand(dto: CreateBrandDto, userId: string): Promise<BrandResponseDto> {
    const existingBrand = await this.brandModel.findOne({
      $or: [{ code: dto.code }, { slug: dto.slug }],
    });

    if (existingBrand) {
      throw new BadRequestException('Brand with this code or slug already exists');
    }

    const brand = new this.brandModel({
      ...dto,
      createdBy: userId,
    });

    await brand.save();
    return this.mapToResponseDto(brand);
  }

  async getAllBrands(skip = 0, limit = 10, status?: string): Promise<{ data: BrandResponseDto[]; total: number }> {
    const query: any = {};
    if (status) {
      query.status = status;
    }

    const [brands, total] = await Promise.all([
      this.brandModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.brandModel.countDocuments(query),
    ]);

    return {
      data: brands.map((brand) => this.mapToResponseDto(brand)),
      total,
    };
  }

  async getBrandById(id: string): Promise<BrandResponseDto> {
    const brand = await this.brandModel.findById(id);
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
    return this.mapToResponseDto(brand);
  }

  async getBrandByCode(code: string): Promise<BrandResponseDto> {
    const brand = await this.brandModel.findOne({ code });
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
    return this.mapToResponseDto(brand);
  }

  async updateBrand(id: string, dto: UpdateBrandDto, userId: string): Promise<BrandResponseDto> {
    const brand = await this.brandModel.findById(id);
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    // Check for duplicate code/slug if being updated
    if ((dto.code && dto.code !== brand.code) || (dto.slug && dto.slug !== brand.slug)) {
      const existing = await this.brandModel.findOne({
        _id: { $ne: id },
        $or: [{ code: dto.code }, { slug: dto.slug }],
      });
      if (existing) {
        throw new BadRequestException('Brand with this code or slug already exists');
      }
    }

    Object.assign(brand, dto, { updatedBy: userId });
    await brand.save();
    return this.mapToResponseDto(brand);
  }

  async deleteBrand(id: string): Promise<void> {
    const brand = await this.brandModel.findById(id);
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    await this.brandModel.findByIdAndDelete(id);
  }

  private mapToResponseDto(brand: any): BrandResponseDto {
    return {
      _id: brand._id?.toString(),
      name: brand.name,
      code: brand.code,
      slug: brand.slug,
      description: brand.description,
      logo: brand.logo,
      website: brand.website,
      status: brand.status,
      createdBy: brand.createdBy?.toString(),
      updatedBy: brand.updatedBy?.toString(),
      createdAt: brand.createdAt,
      updatedAt: brand.updatedAt,
    };
  }
}
