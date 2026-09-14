import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  Query,
  HttpCode,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CartService } from './services/cart.service';
import { WishlistService } from './services/wishlist.service';
import {
  AddToCartDto,
  UpdateCartItemDto,
  RemoveFromCartDto,
  ClearCartDto,
  ConvertToOrderDto,
} from './dto/cart.dto';
import { AddToWishlistDto, RemoveFromWishlistDto, MoveToCartDto, ShareWishlistDto } from './dto/wishlist.dto';

interface RequestWithUser extends Request {
  user: { sub: string };
}

@Controller('api/v1/cart-wishlist')
@UseGuards(JwtAuthGuard)
export class CartWishlistController {
  constructor(
    private readonly cartService: CartService,
    private readonly wishlistService: WishlistService,
  ) {}

  // ============ CART ENDPOINTS ============

  /**
   * GET /api/v1/cart-wishlist/cart
   * Get user's active cart (or create if doesn't exist)
   */
  @Get('cart')
  async getCart(@Req() req: RequestWithUser) {
    return this.cartService.getOrCreateCart(req.user.sub);
  }

  /**
   * GET /api/v1/cart-wishlist/cart/:cartId
   * Get specific cart by ID
   */
  @Get('cart/:cartId')
  async getCartById(@Param('cartId') cartId: string) {
    return this.cartService.getCartById(cartId);
  }

  /**
   * GET /api/v1/cart-wishlist/cart/:cartId/items
   * Get all items in a cart with pagination
   */
  @Get('cart/:cartId/items')
  async getCartItems(
    @Param('cartId') cartId: string,
    @Query('skip') skip?: string,
    @Query('limit') limit?: string,
  ) {
    return this.cartService.getCartItems(
      cartId,
      skip ? parseInt(skip) : 0,
      limit ? parseInt(limit) : 50,
    );
  }

  /**
   * POST /api/v1/cart-wishlist/cart/add
   * Add item to cart or update quantity if exists
   */
  @Post('cart/add')
  async addToCart(@Req() req: RequestWithUser, @Body() dto: AddToCartDto) {
    if (!dto.productId || !dto.variantId || !dto.quantity || !dto.unitPrice) {
      throw new BadRequestException('Missing required fields: productId, variantId, quantity, unitPrice');
    }

    return this.cartService.addToCart(
      req.user.sub,
      dto.variantId,
      dto.quantity,
      dto.unitPrice,
      dto.discountAmount || 0,
      dto.productId,
    );
  }

  /**
   * PUT /api/v1/cart-wishlist/cart/:cartId/items/:cartItemId
   * Update cart item (quantity, discount)
   */
  @Put('cart/:cartId/items/:cartItemId')
  async updateCartItem(
    @Param('cartId') cartId: string,
    @Param('cartItemId') cartItemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateCartItem(cartId, cartItemId, dto);
  }

  /**
   * DELETE /api/v1/cart-wishlist/cart/:cartId/items/:cartItemId
   * Remove item from cart
   */
  @Delete('cart/:cartId/items/:cartItemId')
  async removeFromCart(
    @Param('cartId') cartId: string,
    @Param('cartItemId') cartItemId: string,
  ) {
    return this.cartService.removeFromCart(cartId, cartItemId);
  }

  /**
   * POST /api/v1/cart-wishlist/cart/:cartId/clear
   * Clear entire cart
   */
  @Post('cart/:cartId/clear')
  @HttpCode(200)
  async clearCart(@Param('cartId') cartId: string) {
    return this.cartService.clearCart(cartId);
  }

  /**
   * GET /api/v1/cart-wishlist/cart/:cartId/item/:cartItemId
   * Get specific cart item details
   */
  @Get('cart/:cartId/item/:cartItemId')
  async getCartItem(@Param('cartItemId') cartItemId: string) {
    return this.cartService.getCartItemById(cartItemId);
  }

  /**
   * POST /api/v1/cart-wishlist/cart/:cartId/validate
   * Validate cart (check inventory, prices)
   */
  @Post('cart/:cartId/validate')
  @HttpCode(200)
  async validateCart(@Param('cartId') cartId: string) {
    return this.cartService.validateCart(cartId);
  }

  /**
   * POST /api/v1/cart-wishlist/cart/:cartId/convert-to-order
   * Convert cart to order (mark as CONVERTED)
   */
  @Post('cart/:cartId/convert-to-order')
  @HttpCode(200)
  async convertToOrder(
    @Param('cartId') cartId: string,
    @Body() dto?: ConvertToOrderDto,
  ) {
    return this.cartService.convertToOrder(cartId);
  }

  /**
   * POST /api/v1/cart-wishlist/cart/:cartId/abandon
   * Mark cart as abandoned
   */
  @Post('cart/:cartId/abandon')
  @HttpCode(200)
  async markAsAbandoned(@Param('cartId') cartId: string) {
    return this.cartService.markAsAbandoned(cartId);
  }

  /**
   * DELETE /api/v1/cart-wishlist/cart/:cartId
   * Delete cart and all items (admin only)
   */
  @Delete('cart/:cartId')
  async deleteCart(@Param('cartId') cartId: string) {
    return this.cartService.deleteCart(cartId);
  }

  /**
   * GET /api/v1/cart-wishlist/carts/abandoned
   * Get abandoned carts (for recovery campaigns)
   */
  @Get('carts/abandoned')
  async getAbandonedCarts(@Query('skip') skip?: string, @Query('limit') limit?: string) {
    return this.cartService.getAbandonedCarts(
      skip ? parseInt(skip) : 0,
      limit ? parseInt(limit) : 50,
    );
  }

  /**
   * GET /api/v1/cart-wishlist/carts/converted
   * Get converted carts (successful orders)
   */
  @Get('carts/converted')
  async getConvertedCarts(@Query('skip') skip?: string, @Query('limit') limit?: string) {
    return this.cartService.getConvertedCarts(
      skip ? parseInt(skip) : 0,
      limit ? parseInt(limit) : 50,
    );
  }

  /**
   * GET /api/v1/cart-wishlist/carts/recovery
   * Get carts eligible for recovery (abandoned in last X hours)
   */
  @Get('carts/recovery')
  async getAbandonedCartRecovery(@Query('hoursAgo') hoursAgo?: string) {
    return this.cartService.getAbandonedCartRecovery(hoursAgo ? parseInt(hoursAgo) : 24);
  }

  /**
   * GET /api/v1/cart-wishlist/carts/statistics
   * Get cart statistics and metrics
   */
  @Get('carts/statistics')
  async getCartStatistics() {
    return this.cartService.getCartStatistics();
  }

  // ============ WISHLIST ENDPOINTS ============

  /**
   * GET /api/v1/cart-wishlist/wishlist
   * Get user's active wishlist
   */
  @Get('wishlist')
  async getWishlist(@Req() req: RequestWithUser) {
    return this.wishlistService.getOrCreateWishlist(req.user.sub);
  }

  /**
   * GET /api/v1/cart-wishlist/wishlist/:wishlistId
   * Get specific wishlist by ID
   */
  @Get('wishlist/:wishlistId')
  async getWishlistById(@Param('wishlistId') wishlistId: string) {
    return this.wishlistService.getWishlistById(wishlistId);
  }

  /**
   * GET /api/v1/cart-wishlist/wishlist/:wishlistId/items
   * Get all items in wishlist with pagination
   */
  @Get('wishlist/:wishlistId/items')
  async getWishlistItems(
    @Param('wishlistId') wishlistId: string,
    @Query('skip') skip?: string,
    @Query('limit') limit?: string,
  ) {
    return this.wishlistService.getWishlistItems(
      wishlistId,
      skip ? parseInt(skip) : 0,
      limit ? parseInt(limit) : 50,
    );
  }

  /**
   * POST /api/v1/cart-wishlist/wishlist/add
   * Add item to wishlist
   */
  @Post('wishlist/add')
  async addToWishlist(@Req() req: RequestWithUser, @Body() dto: AddToWishlistDto) {
    if (!dto.productId) {
      throw new BadRequestException('Missing required field: productId');
    }

    return this.wishlistService.addToWishlist(req.user.sub, dto);
  }

  /**
   * DELETE /api/v1/cart-wishlist/wishlist/:wishlistId/items/:wishlistItemId
   * Remove item from wishlist
   */
  @Delete('wishlist/:wishlistId/items/:wishlistItemId')
  async removeFromWishlist(
    @Param('wishlistId') wishlistId: string,
    @Param('wishlistItemId') wishlistItemId: string,
  ) {
    return this.wishlistService.removeFromWishlist(wishlistId, wishlistItemId);
  }

  /**
   * POST /api/v1/cart-wishlist/wishlist/:wishlistId/move-to-cart
   * Move item from wishlist to cart
   */
  @Post('wishlist/:wishlistId/move-to-cart')
  @HttpCode(200)
  async moveToCart(
    @Param('wishlistId') wishlistId: string,
    @Body() dto: MoveToCartDto,
  ) {
    return this.wishlistService.moveToCart(wishlistId, dto.wishlistItemId);
  }

  /**
   * POST /api/v1/cart-wishlist/wishlist/:wishlistId/clear
   * Clear entire wishlist
   */
  @Post('wishlist/:wishlistId/clear')
  @HttpCode(200)
  async clearWishlist(@Param('wishlistId') wishlistId: string) {
    return this.wishlistService.clearWishlist(wishlistId);
  }

  /**
   * GET /api/v1/cart-wishlist/wishlist/:wishlistId/item/:wishlistItemId
   * Get specific wishlist item details
   */
  @Get('wishlist/:wishlistId/item/:wishlistItemId')
  async getWishlistItem(@Param('wishlistItemId') wishlistItemId: string) {
    return this.wishlistService.getWishlistItemById(wishlistItemId);
  }

  /**
   * POST /api/v1/cart-wishlist/wishlist/:wishlistId/share
   * Share wishlist with another user
   */
  @Post('wishlist/:wishlistId/share')
  @HttpCode(200)
  async shareWishlist(
    @Param('wishlistId') wishlistId: string,
    @Body() dto: ShareWishlistDto,
  ) {
    return this.wishlistService.shareWishlist(wishlistId, dto.shareWith, dto.message);
  }

  /**
   * POST /api/v1/cart-wishlist/wishlist/:wishlistId/deactivate
   * Deactivate wishlist
   */
  @Post('wishlist/:wishlistId/deactivate')
  @HttpCode(200)
  async deactivateWishlist(@Param('wishlistId') wishlistId: string) {
    return this.wishlistService.deactivateWishlist(wishlistId);
  }

  /**
   * POST /api/v1/cart-wishlist/wishlist/:wishlistId/reactivate
   * Reactivate wishlist
   */
  @Post('wishlist/:wishlistId/reactivate')
  @HttpCode(200)
  async reactivateWishlist(@Param('wishlistId') wishlistId: string) {
    return this.wishlistService.reactivateWishlist(wishlistId);
  }

  /**
   * DELETE /api/v1/cart-wishlist/wishlist/:wishlistId
   * Delete wishlist and all items
   */
  @Delete('wishlist/:wishlistId')
  async deleteWishlist(@Param('wishlistId') wishlistId: string) {
    return this.wishlistService.deleteWishlist(wishlistId);
  }

  /**
   * GET /api/v1/cart-wishlist/wishlists/statistics
   * Get wishlist statistics and metrics
   */
  @Get('wishlists/statistics')
  async getWishlistStatistics() {
    return this.wishlistService.getWishlistStatistics();
  }

  /**
   * GET /api/v1/cart-wishlist/wishlists/product/:productId
   * Get all wishlists containing a specific product
   */
  @Get('wishlists/product/:productId')
  async getProductInAllWishlists(@Param('productId') productId: string) {
    return this.wishlistService.getProductInAllWishlists(productId);
  }

  /**
   * GET /api/v1/cart-wishlist/wishlist/:wishlistId/has-product/:productId
   * Check if product exists in wishlist
   */
  @Get('wishlist/:wishlistId/has-product/:productId')
  async isProductInWishlist(
    @Param('wishlistId') wishlistId: string,
    @Param('productId') productId: string,
    @Query('variantId') variantId?: string,
  ) {
    const exists = await this.wishlistService.isProductInWishlist(
      wishlistId,
      productId,
      variantId,
    );
    return { exists };
  }
}
