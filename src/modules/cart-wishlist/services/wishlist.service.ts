import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Wishlist, WishlistItem, WishlistStatus } from '@/schemas';
import {
  AddToWishlistDto,
  WishlistResponseDto,
  WishlistItemResponseDto,
  MoveToCartDto,
} from '../dto/wishlist.dto';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name) private wishlistModel: Model<Wishlist>,
    @InjectModel(WishlistItem.name) private wishlistItemModel: Model<WishlistItem>,
  ) {}

  /**
   * Get or create user's active wishlist
   */
  async getOrCreateWishlist(userId: string): Promise<WishlistResponseDto> {
    let wishlist = await this.wishlistModel.findOne({
      userId: new Types.ObjectId(userId),
      status: WishlistStatus.ACTIVE,
    });

    if (!wishlist) {
      wishlist = await this.wishlistModel.create({
        userId: new Types.ObjectId(userId),
        status: WishlistStatus.ACTIVE,
      });
    }

    return this.mapWishlistToResponse(wishlist);
  }

  /**
   * Get user's active wishlist
   */
  async getActiveWishlist(userId: string): Promise<WishlistResponseDto> {
    const wishlist = await this.wishlistModel.findOne({
      userId: new Types.ObjectId(userId),
      status: WishlistStatus.ACTIVE,
    });

    if (!wishlist) {
      throw new NotFoundException('Active wishlist not found');
    }

    return this.mapWishlistToResponse(wishlist);
  }

  /**
   * Get wishlist by ID
   */
  async getWishlistById(wishlistId: string): Promise<WishlistResponseDto> {
    const wishlist = await this.wishlistModel.findById(wishlistId);
    if (!wishlist) {
      throw new NotFoundException(`Wishlist ${wishlistId} not found`);
    }

    return this.mapWishlistToResponse(wishlist);
  }

  /**
   * Add item to wishlist
   */
  async addToWishlist(
    userId: string,
    dto: AddToWishlistDto,
  ): Promise<WishlistResponseDto> {
    // Get or create wishlist
    let wishlist = await this.wishlistModel.findOne({
      userId: new Types.ObjectId(userId),
      status: WishlistStatus.ACTIVE,
    });

    if (!wishlist) {
      wishlist = await this.wishlistModel.create({
        userId: new Types.ObjectId(userId),
        status: WishlistStatus.ACTIVE,
      });
    }

    // Check if item already exists
    const existingItem = await this.wishlistItemModel.findOne({
      wishlistId: wishlist._id,
      productId: new Types.ObjectId(dto.productId),
      variantId: dto.variantId ? new Types.ObjectId(dto.variantId) : null,
    });

    if (existingItem) {
      throw new BadRequestException('Item already in wishlist');
    }

    // Create wishlist item
    await this.wishlistItemModel.create({
      wishlistId: wishlist._id,
      productId: new Types.ObjectId(dto.productId),
      variantId: dto.variantId ? new Types.ObjectId(dto.variantId) : null,
    });

    wishlist.updatedAt = new Date();
    await wishlist.save();

    return this.mapWishlistToResponse(wishlist);
  }

  /**
   * Remove item from wishlist
   */
  async removeFromWishlist(wishlistId: string, wishlistItemId: string): Promise<WishlistResponseDto> {
    const wishlistItem = await this.wishlistItemModel.findById(wishlistItemId);
    if (!wishlistItem) {
      throw new NotFoundException(`Wishlist item ${wishlistItemId} not found`);
    }

    if (wishlistItem.wishlistId.toString() !== wishlistId) {
      throw new BadRequestException('Wishlist item does not belong to this wishlist');
    }

    await this.wishlistItemModel.deleteOne({ _id: wishlistItemId });

    const wishlist = await this.wishlistModel.findById(wishlistId);
    wishlist.updatedAt = new Date();
    await wishlist.save();

    return this.mapWishlistToResponse(wishlist);
  }

  /**
   * Move item from wishlist to cart
   * Returns the updated wishlist after removal
   */
  async moveToCart(wishlistId: string, wishlistItemId: string): Promise<{
    movedItem: WishlistItemResponseDto;
    updatedWishlist: WishlistResponseDto;
  }> {
    const wishlistItem = await this.wishlistItemModel.findById(wishlistItemId);
    if (!wishlistItem) {
      throw new NotFoundException(`Wishlist item ${wishlistItemId} not found`);
    }

    if (wishlistItem.wishlistId.toString() !== wishlistId) {
      throw new BadRequestException('Wishlist item does not belong to this wishlist');
    }

    const movedItemDto = this.mapItemToResponse(wishlistItem);

    // Remove from wishlist
    await this.wishlistItemModel.deleteOne({ _id: wishlistItemId });

    const wishlist = await this.wishlistModel.findById(wishlistId);
    wishlist.updatedAt = new Date();
    await wishlist.save();

    return {
      movedItem: movedItemDto,
      updatedWishlist: await this.mapWishlistToResponse(wishlist),
    };
  }

  /**
   * Get wishlist items
   */
  async getWishlistItems(wishlistId: string, skip: number = 0, limit: number = 50) {
    const [items, total] = await Promise.all([
      this.wishlistItemModel
        .find({ wishlistId: new Types.ObjectId(wishlistId) })
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.wishlistItemModel.countDocuments({ wishlistId: new Types.ObjectId(wishlistId) }),
    ]);

    return {
      data: items.map((item) => this.mapItemToResponse(item)),
      total,
    };
  }

  /**
   * Get wishlist item by ID
   */
  async getWishlistItemById(wishlistItemId: string): Promise<WishlistItemResponseDto> {
    const item = await this.wishlistItemModel.findById(wishlistItemId);
    if (!item) {
      throw new NotFoundException(`Wishlist item ${wishlistItemId} not found`);
    }

    return this.mapItemToResponse(item);
  }

  /**
   * Clear entire wishlist
   */
  async clearWishlist(wishlistId: string): Promise<{ message: string }> {
    const wishlist = await this.wishlistModel.findById(wishlistId);
    if (!wishlist) {
      throw new NotFoundException(`Wishlist ${wishlistId} not found`);
    }

    await this.wishlistItemModel.deleteMany({ wishlistId: new Types.ObjectId(wishlistId) });

    wishlist.updatedAt = new Date();
    await wishlist.save();

    return { message: 'Wishlist cleared successfully' };
  }

  /**
   * Share wishlist with another user
   */
  async shareWishlist(
    wishlistId: string,
    shareWithUserId: string,
    message?: string,
  ): Promise<{ message: string; sharedLink: string }> {
    const wishlist = await this.wishlistModel.findById(wishlistId);
    if (!wishlist) {
      throw new NotFoundException(`Wishlist ${wishlistId} not found`);
    }

    // TODO: Implement wishlist sharing logic
    // This would typically involve creating a share record or notification

    return {
      message: `Wishlist shared with user ${shareWithUserId}`,
      sharedLink: `/wishlists/${wishlistId}?shared=true`,
    };
  }

  /**
   * Check if product exists in wishlist
   */
  async isProductInWishlist(
    wishlistId: string,
    productId: string,
    variantId?: string,
  ): Promise<boolean> {
    const query: any = {
      wishlistId: new Types.ObjectId(wishlistId),
      productId: new Types.ObjectId(productId),
    };

    if (variantId) {
      query.variantId = new Types.ObjectId(variantId);
    }

    const item = await this.wishlistItemModel.findOne(query);
    return !!item;
  }

  /**
   * Get all items for a product across all wishlists
   * (Useful for popularity metrics)
   */
  async getProductInAllWishlists(productId: string) {
    const items = await this.wishlistItemModel
      .find({ productId: new Types.ObjectId(productId) })
      .populate('wishlistId');

    return {
      productId,
      totalWishlists: items.length,
      items: items.map((item) => this.mapItemToResponse(item)),
    };
  }

  /**
   * Get wishlist statistics
   */
  async getWishlistStatistics() {
    const activeCount = await this.wishlistModel.countDocuments({ status: WishlistStatus.ACTIVE });
    const inactiveCount = await this.wishlistModel.countDocuments({
      status: WishlistStatus.INACTIVE,
    });

    const avgItemsPerWishlist = await this.wishlistItemModel.aggregate([
      {
        $group: {
          _id: '$wishlistId',
          itemCount: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: null,
          average: { $avg: '$itemCount' },
        },
      },
    ]);

    const mostWishedProducts = await this.wishlistItemModel.aggregate([
      {
        $group: {
          _id: '$productId',
          wishlistCount: { $sum: 1 },
        },
      },
      { $sort: { wishlistCount: -1 } },
      { $limit: 10 },
    ]);

    return {
      activeWishlists: activeCount,
      inactiveWishlists: inactiveCount,
      averageItemsPerWishlist:
        avgItemsPerWishlist.length > 0 ? avgItemsPerWishlist[0].average : 0,
      mostWishedProducts: mostWishedProducts.map((p) => ({
        productId: p._id.toString(),
        wishlistCount: p.wishlistCount,
      })),
    };
  }

  /**
   * Deactivate wishlist
   */
  async deactivateWishlist(wishlistId: string): Promise<WishlistResponseDto> {
    const wishlist = await this.wishlistModel.findById(wishlistId);
    if (!wishlist) {
      throw new NotFoundException(`Wishlist ${wishlistId} not found`);
    }

    wishlist.status = WishlistStatus.INACTIVE;
    wishlist.updatedAt = new Date();
    await wishlist.save();

    return this.mapWishlistToResponse(wishlist);
  }

  /**
   * Reactivate wishlist
   */
  async reactivateWishlist(wishlistId: string): Promise<WishlistResponseDto> {
    const wishlist = await this.wishlistModel.findById(wishlistId);
    if (!wishlist) {
      throw new NotFoundException(`Wishlist ${wishlistId} not found`);
    }

    wishlist.status = WishlistStatus.ACTIVE;
    wishlist.updatedAt = new Date();
    await wishlist.save();

    return this.mapWishlistToResponse(wishlist);
  }

  /**
   * Delete wishlist (hard delete)
   */
  async deleteWishlist(wishlistId: string): Promise<{ message: string }> {
    const wishlist = await this.wishlistModel.findByIdAndDelete(wishlistId);
    if (!wishlist) {
      throw new NotFoundException(`Wishlist ${wishlistId} not found`);
    }

    await this.wishlistItemModel.deleteMany({ wishlistId: new Types.ObjectId(wishlistId) });

    return { message: 'Wishlist deleted successfully' };
  }

  private async mapWishlistToResponse(wishlist: Wishlist): Promise<WishlistResponseDto> {
    const items = await this.wishlistItemModel.find({ wishlistId: wishlist._id });

    return {
      _id: wishlist._id.toString(),
      userId: wishlist.userId.toString(),
      status: wishlist.status,
      itemCount: items.length,
      items: items.map((item) => this.mapItemToResponse(item)),
      createdAt: wishlist.createdAt,
      updatedAt: wishlist.updatedAt,
    };
  }

  private mapItemToResponse(item: WishlistItem): WishlistItemResponseDto {
    return {
      _id: item._id.toString(),
      wishlistId: item.wishlistId.toString(),
      productId: item.productId.toString(),
      variantId: item.variantId ? item.variantId.toString() : null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}
