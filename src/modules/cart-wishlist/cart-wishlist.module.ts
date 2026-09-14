import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Cart, CartSchema, CartItem, CartItemSchema, Wishlist, WishlistSchema, WishlistItem, WishlistItemSchema } from '@/schemas';
import { CartService } from './services/cart.service';
import { WishlistService } from './services/wishlist.service';
import { CartWishlistController } from './cart-wishlist.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Cart.name, schema: CartSchema },
      { name: CartItem.name, schema: CartItemSchema },
      { name: Wishlist.name, schema: WishlistSchema },
      { name: WishlistItem.name, schema: WishlistItemSchema },
    ]),
  ],
  controllers: [CartWishlistController],
  providers: [CartService, WishlistService],
  exports: [CartService, WishlistService],
})
export class CartWishlistModule {}
