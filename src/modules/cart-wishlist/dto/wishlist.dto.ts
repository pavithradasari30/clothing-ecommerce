import { IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';

export class AddToWishlistDto {
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @IsMongoId()
  @IsOptional()
  variantId?: string;
}

export class RemoveFromWishlistDto {
  @IsMongoId()
  @IsNotEmpty()
  wishlistItemId: string;
}

export class MoveToCartDto {
  @IsMongoId()
  @IsNotEmpty()
  wishlistItemId: string;

  @IsNotEmpty()
  quantity: number = 1;
}

export class WishlistItemResponseDto {
  _id: string;
  wishlistId: string;
  productId: string;
  variantId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class WishlistResponseDto {
  _id: string;
  userId: string;
  status: string;
  itemCount: number;
  items: WishlistItemResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}

export class ShareWishlistDto {
  @IsNotEmpty()
  shareWith: string; // Email or user ID

  @IsOptional()
  message: string;
}
