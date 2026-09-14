import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category } from '@/schemas';
import { CreateCategoryDto, UpdateCategoryDto, CategoryResponseDto } from '../dto/category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<Category>,
  ) {}

  async createCategory(dto: CreateCategoryDto, userId: string): Promise<CategoryResponseDto> {
    const existingCategory = await this.categoryModel.findOne({
      $or: [{ code: dto.code }, { slug: dto.slug }],
    });

    if (existingCategory) {
      throw new BadRequestException('Category with this code or slug already exists');
    }

    const category = new this.categoryModel({
      ...dto,
      createdBy: userId,
    });

    await category.save();
    return this.mapToResponseDto(category);
  }

  async getAllCategories(skip = 0, limit = 10, status?: string): Promise<{ data: CategoryResponseDto[]; total: number }> {
    const query: any = {};
    if (status) {
      query.status = status;
    }

    const [categories, total] = await Promise.all([
      this.categoryModel
        .find(query)
        .sort({ sortOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.categoryModel.countDocuments(query),
    ]);

    return {
      data: categories.map((cat) => this.mapToResponseDto(cat)),
      total,
    };
  }

  async getCategoryById(id: string): Promise<CategoryResponseDto> {
    const category = await this.categoryModel.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return this.mapToResponseDto(category);
  }

  async getCategoryBySlug(slug: string): Promise<CategoryResponseDto> {
    const category = await this.categoryModel.findOne({ slug });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return this.mapToResponseDto(category);
  }

  async getCategoryTree(): Promise<any> {
    const categories = await this.categoryModel.find({ status: 'ACTIVE' }).sort({ sortOrder: 1 });

    const buildTree = (items: any[], parentId = null) => {
      return items
        .filter((item) => (item.parentCategoryId === parentId || (parentId === null && !item.parentCategoryId)))
        .map((item) => ({
          ...this.mapToResponseDto(item),
          children: buildTree(items, item._id),
        }));
    };

    return buildTree(categories);
  }

  async updateCategory(id: string, dto: UpdateCategoryDto, userId: string): Promise<CategoryResponseDto> {
    const category = await this.categoryModel.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Check for duplicate code/slug if being updated
    if ((dto.code && dto.code !== category.code) || (dto.slug && dto.slug !== category.slug)) {
      const existing = await this.categoryModel.findOne({
        _id: { $ne: id },
        $or: [{ code: dto.code }, { slug: dto.slug }],
      });
      if (existing) {
        throw new BadRequestException('Category with this code or slug already exists');
      }
    }

    Object.assign(category, dto, { updatedBy: userId });
    await category.save();
    return this.mapToResponseDto(category);
  }

  async deleteCategory(id: string): Promise<void> {
    const category = await this.categoryModel.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Check if category has subcategories
    const subCategories = await this.categoryModel.countDocuments({ parentCategoryId: id });
    if (subCategories > 0) {
      throw new BadRequestException('Cannot delete category with subcategories');
    }

    await this.categoryModel.findByIdAndDelete(id);
  }

  private mapToResponseDto(category: any): CategoryResponseDto {
    return {
      _id: category._id?.toString(),
      name: category.name,
      code: category.code,
      slug: category.slug,
      description: category.description,
      parentCategoryId: category.parentCategoryId?.toString(),
      image: category.image,
      status: category.status,
      sortOrder: category.sortOrder,
      createdBy: category.createdBy?.toString(),
      updatedBy: category.updatedBy?.toString(),
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}
