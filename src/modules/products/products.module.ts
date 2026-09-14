import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsController } from './products.controller';
import { ProductService } from './services/product.service';
import { CategoryService } from './services/category.service';
import { BrandService } from './services/brand.service';
import { ProductVariantService } from './services/product-variant.service';
import { ProductImageService } from './services/product-image.service';
import { ProductAttributeService } from './services/product-attribute.service';
import { ProductAttributeValueService } from './services/product-attribute-value.service';
import {
  Product,
  ProductSchema,
  Category,
  CategorySchema,
  Brand,
  BrandSchema,
  ProductVariant,
  ProductVariantSchema,
  ProductImage,
  ProductImageSchema,
  ProductAttribute,
  ProductAttributeSchema,
  ProductAttributeValue,
  ProductAttributeValueSchema,
} from '@/schemas';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Brand.name, schema: BrandSchema },
      { name: ProductVariant.name, schema: ProductVariantSchema },
      { name: ProductImage.name, schema: ProductImageSchema },
      { name: ProductAttribute.name, schema: ProductAttributeSchema },
      { name: ProductAttributeValue.name, schema: ProductAttributeValueSchema },
    ]),
  ],
  controllers: [ProductsController],
  providers: [
    ProductService,
    CategoryService,
    BrandService,
    ProductVariantService,
    ProductImageService,
    ProductAttributeService,
    ProductAttributeValueService,
  ],
  exports: [
    ProductService,
    CategoryService,
    BrandService,
    ProductVariantService,
    ProductImageService,
    ProductAttributeService,
    ProductAttributeValueService,
  ],
})
export class ProductsModule {}
