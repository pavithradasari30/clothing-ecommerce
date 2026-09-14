import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, Min, IsEnum } from 'class-validator';
import { CartStatus } from '@/schemas';

export class AddToCartDto {
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @IsMongoId()
  @IsNotEmpty()
  variantId: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  quantity: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  unitPrice: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  discountAmount: number = 0;
}

export class UpdateCartItemDto {
  @IsNumber()
  @IsOptional()
  @Min(1)
  quantity: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  discountAmount: number;
}

export class RemoveFromCartDto {
  @IsMongoId()
  @IsNotEmpty()
  cartItemId: string;
}

export class ClearCartDto {
  // Used for clearing entire cart
}

export class CartItemResponseDto {
  _id: string;
  cartId: string;
  productId: string;
  variantId: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export class CartResponseDto {
  _id: string;
  userId: string;
  status: CartStatus;
  totalItems: number;
  totalAmount: number;
  items: CartItemResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}

export class ValidateCartDto {
  // Used to validate cart against current inventory and pricing
}

export class ConvertToOrderDto {
  // Used when converting cart to order
  @IsOptional()
  notes: string;
}
