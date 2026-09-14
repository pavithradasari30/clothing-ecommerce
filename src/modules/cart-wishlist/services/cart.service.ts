import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart, CartItem, CartStatus } from '@/schemas';
import { AddToCartDto, UpdateCartItemDto, CartResponseDto, CartItemResponseDto } from '../dto/cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<Cart>,
    @InjectModel(CartItem.name) private cartItemModel: Model<CartItem>,
  ) {}

  /**
   * Get or create user's active cart
   */
  async getOrCreateCart(userId: string): Promise<CartResponseDto> {
    let cart = await this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
      status: CartStatus.ACTIVE,
    });

    if (!cart) {
      cart = await this.cartModel.create({
        userId: new Types.ObjectId(userId),
        status: CartStatus.ACTIVE,
        totalItems: 0,
        totalAmount: 0,
      });
    }

    return this.mapCartToResponse(cart);
  }

  /**
   * Get user's active cart
   */
  async getActiveCart(userId: string): Promise<CartResponseDto> {
    const cart = await this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
      status: CartStatus.ACTIVE,
    });

    if (!cart) {
      throw new NotFoundException('Active cart not found');
    }

    return this.mapCartToResponse(cart);
  }

  /**
   * Get cart by ID
   */
  async getCartById(cartId: string): Promise<CartResponseDto> {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart ${cartId} not found`);
    }

    return this.mapCartToResponse(cart);
  }

  /**
   * Add item to cart or update quantity
   */
  async addToCart(
    userId: string,
    variantId: string,
    quantity: number,
    unitPrice: number,
    discountAmount: number = 0,
    productId: string,
  ): Promise<CartResponseDto> {
    // Get or create cart
    let cart = await this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
      status: CartStatus.ACTIVE,
    });

    if (!cart) {
      cart = await this.cartModel.create({
        userId: new Types.ObjectId(userId),
        status: CartStatus.ACTIVE,
        totalItems: 0,
        totalAmount: 0,
      });
    }

    // Check if item already exists in cart
    let cartItem = await this.cartItemModel.findOne({
      cartId: cart._id,
      variantId: new Types.ObjectId(variantId),
    });

    const totalPrice = quantity * unitPrice - discountAmount;

    if (cartItem) {
      // Update existing item
      const oldTotalPrice = cartItem.totalPrice;
      const oldQuantity = cartItem.quantity;

      cartItem.quantity += quantity;
      cartItem.unitPrice = unitPrice;
      cartItem.discountAmount = discountAmount;
      cartItem.totalPrice = cartItem.quantity * unitPrice - discountAmount;
      cartItem.updatedAt = new Date();

      await cartItem.save();

      // Update cart totals
      cart.totalItems = cart.totalItems - oldQuantity + cartItem.quantity;
      cart.totalAmount = cart.totalAmount - oldTotalPrice + cartItem.totalPrice;
    } else {
      // Create new cart item
      await this.cartItemModel.create({
        cartId: cart._id,
        productId: new Types.ObjectId(productId),
        variantId: new Types.ObjectId(variantId),
        quantity,
        unitPrice,
        discountAmount,
        totalPrice,
      });

      cart.totalItems += quantity;
      cart.totalAmount += totalPrice;
    }

    cart.updatedAt = new Date();
    await cart.save();

    return this.mapCartToResponse(cart);
  }

  /**
   * Update cart item quantity/discount
   */
  async updateCartItem(
    cartId: string,
    cartItemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    const cartItem = await this.cartItemModel.findById(cartItemId);
    if (!cartItem) {
      throw new NotFoundException(`Cart item ${cartItemId} not found`);
    }

    if (cartItem.cartId.toString() !== cartId) {
      throw new BadRequestException('Cart item does not belong to this cart');
    }

    const oldTotalPrice = cartItem.totalPrice;
    const oldQuantity = cartItem.quantity;

    if (dto.quantity !== undefined) {
      cartItem.quantity = dto.quantity;
    }

    if (dto.discountAmount !== undefined) {
      cartItem.discountAmount = dto.discountAmount;
    }

    cartItem.totalPrice = cartItem.quantity * cartItem.unitPrice - cartItem.discountAmount;
    cartItem.updatedAt = new Date();

    await cartItem.save();

    // Update cart totals
    const cart = await this.cartModel.findById(cartId);
    cart.totalItems = cart.totalItems - oldQuantity + cartItem.quantity;
    cart.totalAmount = cart.totalAmount - oldTotalPrice + cartItem.totalPrice;
    cart.updatedAt = new Date();
    await cart.save();

    return this.mapCartToResponse(cart);
  }

  /**
   * Remove item from cart
   */
  async removeFromCart(cartId: string, cartItemId: string): Promise<CartResponseDto> {
    const cartItem = await this.cartItemModel.findById(cartItemId);
    if (!cartItem) {
      throw new NotFoundException(`Cart item ${cartItemId} not found`);
    }

    if (cartItem.cartId.toString() !== cartId) {
      throw new BadRequestException('Cart item does not belong to this cart');
    }

    await this.cartItemModel.deleteOne({ _id: cartItemId });

    // Update cart totals
    const cart = await this.cartModel.findById(cartId);
    cart.totalItems -= cartItem.quantity;
    cart.totalAmount -= cartItem.totalPrice;
    cart.updatedAt = new Date();
    await cart.save();

    return this.mapCartToResponse(cart);
  }

  /**
   * Clear entire cart
   */
  async clearCart(cartId: string): Promise<{ message: string }> {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart ${cartId} not found`);
    }

    await this.cartItemModel.deleteMany({ cartId: new Types.ObjectId(cartId) });

    cart.totalItems = 0;
    cart.totalAmount = 0;
    cart.updatedAt = new Date();
    await cart.save();

    return { message: 'Cart cleared successfully' };
  }

  /**
   * Get cart items
   */
  async getCartItems(cartId: string, skip: number = 0, limit: number = 50) {
    const [items, total] = await Promise.all([
      this.cartItemModel
        .find({ cartId: new Types.ObjectId(cartId) })
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.cartItemModel.countDocuments({ cartId: new Types.ObjectId(cartId) }),
    ]);

    return {
      data: items.map((item) => this.mapItemToResponse(item)),
      total,
    };
  }

  /**
   * Get cart item by ID
   */
  async getCartItemById(cartItemId: string): Promise<CartItemResponseDto> {
    const item = await this.cartItemModel.findById(cartItemId);
    if (!item) {
      throw new NotFoundException(`Cart item ${cartItemId} not found`);
    }

    return this.mapItemToResponse(item);
  }

  /**
   * Validate cart (check inventory, prices)
   */
  async validateCart(cartId: string): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    const items = await this.cartItemModel.find({ cartId: new Types.ObjectId(cartId) });

    if (items.length === 0) {
      return {
        isValid: false,
        errors: ['Cart is empty'],
      };
    }

    // TODO: Check against inventory and current prices
    // For now, just return valid
    return {
      isValid: true,
      errors: [],
    };
  }

  /**
   * Convert cart to order status (mark as CONVERTED)
   */
  async convertToOrder(cartId: string): Promise<CartResponseDto> {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart ${cartId} not found`);
    }

    cart.status = CartStatus.CONVERTED;
    cart.updatedAt = new Date();
    await cart.save();

    return this.mapCartToResponse(cart);
  }

  /**
   * Mark cart as abandoned
   */
  async markAsAbandoned(cartId: string): Promise<CartResponseDto> {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart ${cartId} not found`);
    }

    cart.status = CartStatus.ABANDONED;
    cart.updatedAt = new Date();
    await cart.save();

    return this.mapCartToResponse(cart);
  }

  /**
   * Get abandoned carts (for email campaigns, analytics)
   */
  async getAbandonedCarts(skip: number = 0, limit: number = 50) {
    const [carts, total] = await Promise.all([
      this.cartModel
        .find({ status: CartStatus.ABANDONED })
        .skip(skip)
        .limit(limit)
        .sort({ updatedAt: -1 })
        .exec(),
      this.cartModel.countDocuments({ status: CartStatus.ABANDONED }),
    ]);

    return {
      data: carts.map((cart) => this.mapCartToResponse(cart)),
      total,
    };
  }

  /**
   * Get converted carts (successful orders)
   */
  async getConvertedCarts(skip: number = 0, limit: number = 50) {
    const [carts, total] = await Promise.all([
      this.cartModel
        .find({ status: CartStatus.CONVERTED })
        .skip(skip)
        .limit(limit)
        .sort({ updatedAt: -1 })
        .exec(),
      this.cartModel.countDocuments({ status: CartStatus.CONVERTED }),
    ]);

    return {
      data: carts.map((cart) => this.mapCartToResponse(cart)),
      total,
    };
  }

  /**
   * Get recovery abandoned carts (not converted yet)
   */
  async getAbandonedCartRecovery(hoursAgo: number = 24): Promise<any[]> {
    const cutoffTime = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

    return this.cartModel.find({
      status: CartStatus.ACTIVE,
      updatedAt: { $lt: cutoffTime },
      totalItems: { $gt: 0 },
    });
  }

  /**
   * Calculate cart statistics
   */
  async getCartStatistics() {
    const activeCount = await this.cartModel.countDocuments({ status: CartStatus.ACTIVE });
    const convertedCount = await this.cartModel.countDocuments({ status: CartStatus.CONVERTED });
    const abandonedCount = await this.cartModel.countDocuments({ status: CartStatus.ABANDONED });

    const avgCartValue = await this.cartModel.aggregate([
      { $match: { status: CartStatus.ACTIVE } },
      { $group: { _id: null, average: { $avg: '$totalAmount' } } },
    ]);

    return {
      activeCarts: activeCount,
      convertedCarts: convertedCount,
      abandonedCarts: abandonedCount,
      averageCartValue: avgCartValue.length > 0 ? avgCartValue[0].average : 0,
      conversionRate: convertedCount / (convertedCount + abandonedCount) || 0,
    };
  }

  /**
   * Delete cart and items (admin/cleanup)
   */
  async deleteCart(cartId: string): Promise<{ message: string }> {
    const cart = await this.cartModel.findByIdAndDelete(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart ${cartId} not found`);
    }

    await this.cartItemModel.deleteMany({ cartId: new Types.ObjectId(cartId) });

    return { message: 'Cart deleted successfully' };
  }

  private async mapCartToResponse(cart: Cart): Promise<CartResponseDto> {
    const items = await this.cartItemModel.find({ cartId: cart._id });

    return {
      _id: cart._id.toString(),
      userId: cart.userId.toString(),
      status: cart.status,
      totalItems: cart.totalItems,
      totalAmount: cart.totalAmount,
      items: items.map((item) => this.mapItemToResponse(item)),
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
    };
  }

  private mapItemToResponse(item: CartItem): CartItemResponseDto {
    return {
      _id: item._id.toString(),
      cartId: item.cartId.toString(),
      productId: item.productId.toString(),
      variantId: item.variantId.toString(),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discountAmount: item.discountAmount,
      totalPrice: item.totalPrice,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}
