import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Inventory, InventoryStatus } from '@/schemas';
import { CreateInventoryDto, UpdateInventoryDto, InventoryResponseDto } from '../dto/inventory.dto';

@Injectable()
export class InventoryService {
  constructor(@InjectModel(Inventory.name) private inventoryModel: Model<Inventory>) {}

  async createInventory(dto: CreateInventoryDto): Promise<InventoryResponseDto> {
    // Check for duplicate (variant + warehouse combination)
    const existing = await this.inventoryModel.findOne({
      variantId: new Types.ObjectId(dto.variantId),
      warehouseId: new Types.ObjectId(dto.warehouseId),
    });

    if (existing) {
      throw new BadRequestException('Inventory already exists for this variant in this warehouse');
    }

    // Calculate available quantity
    const availableQuantity = dto.quantity - (dto.reservedQuantity || 0);

    // Determine status
    let status = dto.status || InventoryStatus.IN_STOCK;
    if (availableQuantity === 0) {
      status = InventoryStatus.OUT_OF_STOCK;
    } else if (availableQuantity <= (dto.reorderLevel || 0)) {
      status = InventoryStatus.LOW_STOCK;
    }

    const inventory = await this.inventoryModel.create({
      ...dto,
      productId: new Types.ObjectId(dto.productId),
      variantId: new Types.ObjectId(dto.variantId),
      warehouseId: new Types.ObjectId(dto.warehouseId),
      availableQuantity,
      status,
      lastStockUpdatedAt: new Date(),
    });

    return this.mapToResponseDto(inventory);
  }

  async getInventoryById(id: string): Promise<InventoryResponseDto> {
    const inventory = await this.inventoryModel.findById(id);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${id} not found`);
    }
    return this.mapToResponseDto(inventory);
  }

  async getInventoryByVariantAndWarehouse(
    variantId: string,
    warehouseId: string,
  ): Promise<InventoryResponseDto> {
    const inventory = await this.inventoryModel.findOne({
      variantId: new Types.ObjectId(variantId),
      warehouseId: new Types.ObjectId(warehouseId),
    });

    if (!inventory) {
      throw new NotFoundException(`Inventory not found for variant ${variantId} in warehouse ${warehouseId}`);
    }

    return this.mapToResponseDto(inventory);
  }

  async getInventoriesByVariant(
    variantId: string,
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: InventoryResponseDto[]; total: number }> {
    const [data, total] = await Promise.all([
      this.inventoryModel
        .find({ variantId: new Types.ObjectId(variantId) })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.inventoryModel.countDocuments({ variantId: new Types.ObjectId(variantId) }),
    ]);

    return {
      data: data.map((inv) => this.mapToResponseDto(inv)),
      total,
    };
  }

  async getInventoriesByWarehouse(
    warehouseId: string,
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: InventoryResponseDto[]; total: number }> {
    const [data, total] = await Promise.all([
      this.inventoryModel
        .find({ warehouseId: new Types.ObjectId(warehouseId) })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.inventoryModel.countDocuments({ warehouseId: new Types.ObjectId(warehouseId) }),
    ]);

    return {
      data: data.map((inv) => this.mapToResponseDto(inv)),
      total,
    };
  }

  async getInventoriesByProduct(
    productId: string,
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: InventoryResponseDto[]; total: number }> {
    const [data, total] = await Promise.all([
      this.inventoryModel
        .find({ productId: new Types.ObjectId(productId) })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.inventoryModel.countDocuments({ productId: new Types.ObjectId(productId) }),
    ]);

    return {
      data: data.map((inv) => this.mapToResponseDto(inv)),
      total,
    };
  }

  async getLowStockInventories(skip: number = 0, limit: number = 10) {
    const [data, total] = await Promise.all([
      this.inventoryModel
        .find({ status: InventoryStatus.LOW_STOCK })
        .skip(skip)
        .limit(limit)
        .sort({ availableQuantity: 1 })
        .exec(),
      this.inventoryModel.countDocuments({ status: InventoryStatus.LOW_STOCK }),
    ]);

    return {
      data: data.map((inv) => this.mapToResponseDto(inv)),
      total,
    };
  }

  async getOutOfStockInventories(skip: number = 0, limit: number = 10) {
    const [data, total] = await Promise.all([
      this.inventoryModel
        .find({ status: InventoryStatus.OUT_OF_STOCK })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.inventoryModel.countDocuments({ status: InventoryStatus.OUT_OF_STOCK }),
    ]);

    return {
      data: data.map((inv) => this.mapToResponseDto(inv)),
      total,
    };
  }

  async updateInventory(id: string, dto: UpdateInventoryDto): Promise<InventoryResponseDto> {
    const inventory = await this.inventoryModel.findById(id);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${id} not found`);
    }

    // Update quantity if provided
    if (dto.quantity !== undefined) {
      inventory.quantity = dto.quantity;
    }

    // Update reserved quantity if provided
    if (dto.reservedQuantity !== undefined) {
      inventory.reservedQuantity = dto.reservedQuantity;
    }

    // Update reorder levels
    if (dto.reorderLevel !== undefined) {
      inventory.reorderLevel = dto.reorderLevel;
    }

    if (dto.reorderQuantity !== undefined) {
      inventory.reorderQuantity = dto.reorderQuantity;
    }

    // Recalculate available quantity
    inventory.availableQuantity = inventory.quantity - inventory.reservedQuantity;

    // Update status based on quantity
    if (inventory.availableQuantity === 0) {
      inventory.status = InventoryStatus.OUT_OF_STOCK;
    } else if (inventory.availableQuantity <= inventory.reorderLevel) {
      inventory.status = InventoryStatus.LOW_STOCK;
    } else if (dto.status) {
      inventory.status = dto.status;
    } else {
      inventory.status = InventoryStatus.IN_STOCK;
    }

    inventory.lastStockUpdatedAt = new Date();

    await inventory.save();
    return this.mapToResponseDto(inventory);
  }

  async deleteInventory(id: string): Promise<{ message: string }> {
    const inventory = await this.inventoryModel.findByIdAndDelete(id);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${id} not found`);
    }
    return { message: 'Inventory deleted successfully' };
  }

  async getTotalStockByVariant(variantId: string): Promise<number> {
    const result = await this.inventoryModel.aggregate([
      { $match: { variantId: new Types.ObjectId(variantId) } },
      { $group: { _id: null, total: { $sum: '$quantity' } } },
    ]);

    return result.length > 0 ? result[0].total : 0;
  }

  async getTotalAvailableStockByVariant(variantId: string): Promise<number> {
    const result = await this.inventoryModel.aggregate([
      { $match: { variantId: new Types.ObjectId(variantId) } },
      { $group: { _id: null, total: { $sum: '$availableQuantity' } } },
    ]);

    return result.length > 0 ? result[0].total : 0;
  }

  async getWarehouseStockForVariant(variantId: string) {
    return this.inventoryModel
      .find({ variantId: new Types.ObjectId(variantId) })
      .select('warehouseId quantity availableQuantity status')
      .sort({ warehouseId: 1 })
      .exec();
  }

  private mapToResponseDto(inventory: Inventory): InventoryResponseDto {
    return {
      _id: inventory._id.toString(),
      productId: inventory.productId.toString(),
      variantId: inventory.variantId.toString(),
      warehouseId: inventory.warehouseId.toString(),
      quantity: inventory.quantity,
      reservedQuantity: inventory.reservedQuantity,
      availableQuantity: inventory.availableQuantity,
      reorderLevel: inventory.reorderLevel,
      reorderQuantity: inventory.reorderQuantity,
      status: inventory.status,
      lastStockUpdatedAt: inventory.lastStockUpdatedAt,
      createdAt: inventory.createdAt,
      updatedAt: inventory.updatedAt,
    };
  }
}
