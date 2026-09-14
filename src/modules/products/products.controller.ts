import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ProductService } from './services/product.service';
import { CategoryService } from './services/category.service';
import { BrandService } from './services/brand.service';
import { ProductVariantService } from './services/product-variant.service';
import { ProductImageService } from './services/product-image.service';
import { ProductAttributeService } from './services/product-attribute.service';
import { ProductAttributeValueService } from './services/product-attribute-value.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto';
import { CreateProductVariantDto, UpdateProductVariantDto } from './dto/product-variant.dto';
import { CreateProductImageDto, UpdateProductImageDto } from './dto/product-image.dto';
import { CreateProductAttributeDto, UpdateProductAttributeDto } from './dto/product-attribute.dto';
import { CreateProductAttributeValueDto, UpdateProductAttributeValueDto } from './dto/product-attribute-value.dto';

@Controller('products')
export class ProductsController {
  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private brandService: BrandService,
    private variantService: ProductVariantService,
    private imageService: ProductImageService,
    private attributeService: ProductAttributeService,
    private attributeValueService: ProductAttributeValueService,
  ) {}

  // ==================== CATEGORIES ====================
  @Post('categories')
  @UseGuards(JwtAuthGuard)
  async createCategory(@Body() dto: CreateCategoryDto, @Request() req: any) {
    return this.categoryService.createCategory(dto, req.user.id);
  }

  @Get('categories')
  async getAllCategories(
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
    @Query('status') status?: string,
  ) {
    return this.categoryService.getAllCategories(+skip, +limit, status);
  }

  @Get('categories/tree')
  async getCategoryTree() {
    return this.categoryService.getCategoryTree();
  }

  @Get('categories/:id')
  async getCategoryById(@Param('id') id: string) {
    return this.categoryService.getCategoryById(id);
  }

  @Get('categories/slug/:slug')
  async getCategoryBySlug(@Param('slug') slug: string) {
    return this.categoryService.getCategoryBySlug(slug);
  }

  @Put('categories/:id')
  @UseGuards(JwtAuthGuard)
  async updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto, @Request() req: any) {
    return this.categoryService.updateCategory(id, dto, req.user.id);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard)
  async deleteCategory(@Param('id') id: string) {
    return this.categoryService.deleteCategory(id);
  }

  // ==================== BRANDS ====================
  @Post('brands')
  @UseGuards(JwtAuthGuard)
  async createBrand(@Body() dto: CreateBrandDto, @Request() req: any) {
    return this.brandService.createBrand(dto, req.user.id);
  }

  @Get('brands')
  async getAllBrands(
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
    @Query('status') status?: string,
  ) {
    return this.brandService.getAllBrands(+skip, +limit, status);
  }

  @Get('brands/:id')
  async getBrandById(@Param('id') id: string) {
    return this.brandService.getBrandById(id);
  }

  @Get('brands/code/:code')
  async getBrandByCode(@Param('code') code: string) {
    return this.brandService.getBrandByCode(code);
  }

  @Put('brands/:id')
  @UseGuards(JwtAuthGuard)
  async updateBrand(@Param('id') id: string, @Body() dto: UpdateBrandDto, @Request() req: any) {
    return this.brandService.updateBrand(id, dto, req.user.id);
  }

  @Delete('brands/:id')
  @UseGuards(JwtAuthGuard)
  async deleteBrand(@Param('id') id: string) {
    return this.brandService.deleteBrand(id);
  }

  // ==================== PRODUCTS ====================
  @Post()
  @UseGuards(JwtAuthGuard)
  async createProduct(@Body() dto: CreateProductDto, @Request() req: any) {
    return this.productService.createProduct(dto, req.user.id);
  }

  @Get()
  async getAllProducts(
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
    @Query('categoryId') categoryId?: string,
    @Query('brandId') brandId?: string,
    @Query('status') status?: string,
    @Query('gender') gender?: string,
  ) {
    const filters = { categoryId, brandId, status, gender };
    return this.productService.getAllProducts(+skip, +limit, filters);
  }

  @Get('featured')
  async getFeaturedProducts(@Query('limit') limit = 10) {
    return this.productService.getFeaturedProducts(+limit);
  }

  @Get('new-arrivals')
  async getNewArrivals(@Query('limit') limit = 10) {
    return this.productService.getNewArrivals(+limit);
  }

  @Get('best-sellers')
  async getBestSellers(@Query('limit') limit = 10) {
    return this.productService.getBestSellers(+limit);
  }

  @Get('search')
  async searchProducts(@Query('q') searchTerm: string, @Query('limit') limit = 20) {
    return this.productService.searchProducts(searchTerm, +limit);
  }

  @Get(':id')
  async getProductById(@Param('id') id: string) {
    return this.productService.getProductById(id);
  }

  @Get('slug/:slug')
  async getProductBySlug(@Param('slug') slug: string) {
    return this.productService.getProductBySlug(slug);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto, @Request() req: any) {
    return this.productService.updateProduct(id, dto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteProduct(@Param('id') id: string) {
    return this.productService.deleteProduct(id);
  }

  // ==================== PRODUCT VARIANTS ====================
  @Post(':productId/variants')
  @UseGuards(JwtAuthGuard)
  async createVariant(@Param('productId') productId: string, @Body() dto: CreateProductVariantDto) {
    return this.variantService.createVariant({ ...dto, productId });
  }

  @Get(':productId/variants')
  async getProductVariants(
    @Param('productId') productId: string,
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    return this.variantService.getVariantsByProductId(productId, +skip, +limit);
  }

  @Get(':productId/variants/color/:color')
  async getVariantsByColor(@Param('productId') productId: string, @Param('color') color: string) {
    return this.variantService.getVariantsByColor(productId, color);
  }

  @Get(':productId/variants/size/:size')
  async getVariantsBySize(@Param('productId') productId: string, @Param('size') size: string) {
    return this.variantService.getVariantsBySize(productId, size);
  }

  @Get('variants/:variantId')
  async getVariantById(@Param('variantId') variantId: string) {
    return this.variantService.getVariantById(variantId);
  }

  @Put('variants/:variantId')
  @UseGuards(JwtAuthGuard)
  async updateVariant(@Param('variantId') variantId: string, @Body() dto: UpdateProductVariantDto) {
    return this.variantService.updateVariant(variantId, dto);
  }

  @Delete('variants/:variantId')
  @UseGuards(JwtAuthGuard)
  async deleteVariant(@Param('variantId') variantId: string) {
    return this.variantService.deleteVariant(variantId);
  }

  // ==================== PRODUCT IMAGES ====================
  @Post(':productId/images')
  @UseGuards(JwtAuthGuard)
  async createImage(@Param('productId') productId: string, @Body() dto: CreateProductImageDto) {
    return this.imageService.createImage({ ...dto, productId });
  }

  @Get(':productId/images')
  async getProductImages(
    @Param('productId') productId: string,
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    return this.imageService.getImagesByProductId(productId, +skip, +limit);
  }

  @Get(':productId/images/primary')
  async getPrimaryImage(@Param('productId') productId: string) {
    return this.imageService.getPrimaryImage(productId);
  }

  @Get('images/:imageId')
  async getImageById(@Param('imageId') imageId: string) {
    return this.imageService.getImageById(imageId);
  }

  @Put('images/:imageId')
  @UseGuards(JwtAuthGuard)
  async updateImage(@Param('imageId') imageId: string, @Body() dto: UpdateProductImageDto) {
    return this.imageService.updateImage(imageId, dto);
  }

  @Delete('images/:imageId')
  @UseGuards(JwtAuthGuard)
  async deleteImage(@Param('imageId') imageId: string) {
    return this.imageService.deleteImage(imageId);
  }

  // ==================== PRODUCT ATTRIBUTES ====================
  @Post('attributes')
  @UseGuards(JwtAuthGuard)
  async createAttribute(@Body() dto: CreateProductAttributeDto) {
    return this.attributeService.createAttribute(dto);
  }

  @Get('attributes')
  async getAllAttributes(
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
    @Query('status') status?: string,
  ) {
    return this.attributeService.getAllAttributes(+skip, +limit, status);
  }

  @Get('attributes/:attributeId')
  async getAttributeById(@Param('attributeId') attributeId: string) {
    return this.attributeService.getAttributeById(attributeId);
  }

  @Put('attributes/:attributeId')
  @UseGuards(JwtAuthGuard)
  async updateAttribute(@Param('attributeId') attributeId: string, @Body() dto: UpdateProductAttributeDto) {
    return this.attributeService.updateAttribute(attributeId, dto);
  }

  @Delete('attributes/:attributeId')
  @UseGuards(JwtAuthGuard)
  async deleteAttribute(@Param('attributeId') attributeId: string) {
    return this.attributeService.deleteAttribute(attributeId);
  }

  // ==================== PRODUCT ATTRIBUTE VALUES ====================
  @Post('attributes/:attributeId/values')
  @UseGuards(JwtAuthGuard)
  async createAttributeValue(
    @Param('attributeId') attributeId: string,
    @Body() dto: CreateProductAttributeValueDto,
  ) {
    return this.attributeValueService.createAttributeValue({ ...dto, attributeId });
  }

  @Get('attributes/:attributeId/values')
  async getAttributeValues(
    @Param('attributeId') attributeId: string,
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    return this.attributeValueService.getAttributeValuesByAttributeId(attributeId, +skip, +limit);
  }

  @Get('attribute-values/:valueId')
  async getAttributeValueById(@Param('valueId') valueId: string) {
    return this.attributeValueService.getAttributeValueById(valueId);
  }

  @Put('attribute-values/:valueId')
  @UseGuards(JwtAuthGuard)
  async updateAttributeValue(
    @Param('valueId') valueId: string,
    @Body() dto: UpdateProductAttributeValueDto,
  ) {
    return this.attributeValueService.updateAttributeValue(valueId, dto);
  }

  @Delete('attribute-values/:valueId')
  @UseGuards(JwtAuthGuard)
  async deleteAttributeValue(@Param('valueId') valueId: string) {
    return this.attributeValueService.deleteAttributeValue(valueId);
  }
}
