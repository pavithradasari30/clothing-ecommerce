import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { InventoryTransaction, TransactionType, ReferenceType, Inventory, InventoryStatus } from '@/schemas';
import {
  CreateTransactionDto,
  TransactionFilterDto,
  InventoryTransactionResponseDto,
  TransferStockDto,
  LowStockReportDto,
} from '../dto/inventory-transaction.dto';

@Injectable()
export class InventoryTransactionService {
  constructor(
    @InjectModel(InventoryTransaction.name)
    private transactionModel: Model<InventoryTransaction>,
    @InjectModel(Inventory.name)
    private inventoryModel: Model<Inventory>,
  ) {}

  async createTransaction(
    dto: CreateTransactionDto,
    userId: string,
  ): Promise<InventoryTransactionResponseDto> {
    const transaction = await this.transactionModel.create({
      ...dto,
      inventoryId: new Types.ObjectId(dto.inventoryId),
      productId: new Types.ObjectId(dto.productId),
      variantId: new Types.ObjectId(dto.variantId),
      warehouseId: new Types.ObjectId(dto.warehouseId),
      referenceId: dto.referenceId ? new Types.ObjectId(dto.referenceId) : null,
      createdBy: userId,
      createdAt: new Date(),
    });

    return this.mapToResponseDto(transaction);
  }

  /**
   * Record a purchase (stock increase)
   */
  async recordPurchase(
    inventoryId: string,
    quantity: number,
    purchaseOrderId: string,
    notes: string,
    userId: string,
  ): Promise<InventoryTransactionResponseDto> {
    const inventory = await this.inventoryModel.findById(inventoryId);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${inventoryId} not found`);
    }

    const previousQuantity = inventory.quantity;
    const newQuantity = previousQuantity + quantity;

    const transaction = await this.transactionModel.create({
      inventoryId: new Types.ObjectId(inventoryId),
      productId: inventory.productId,
      variantId: inventory.variantId,
      warehouseId: inventory.warehouseId,
      transactionType: TransactionType.PURCHASE,
      quantity,
      previousQuantity,
      newQuantity,
      referenceType: ReferenceType.PURCHASE,
      referenceId: purchaseOrderId,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update inventory
    inventory.quantity = newQuantity;
    inventory.availableQuantity = newQuantity - inventory.reservedQuantity;
    if (inventory.availableQuantity > 0) {
      inventory.status = InventoryStatus.IN_STOCK;
    }
    inventory.lastStockUpdatedAt = new Date();
    await inventory.save();

    return this.mapToResponseDto(transaction);
  }

  /**
   * Record a sale (stock decrease)
   */
  async recordSale(
    inventoryId: string,
    quantity: number,
    orderId: string,
    notes: string,
    userId: string,
  ): Promise<InventoryTransactionResponseDto> {
    const inventory = await this.inventoryModel.findById(inventoryId);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${inventoryId} not found`);
    }

    if (inventory.availableQuantity < quantity) {
      throw new BadRequestException(
        `Insufficient stock. Available: ${inventory.availableQuantity}, Required: ${quantity}`,
      );
    }

    const previousQuantity = inventory.quantity;
    const newQuantity = previousQuantity - quantity;

    const transaction = await this.transactionModel.create({
      inventoryId: new Types.ObjectId(inventoryId),
      productId: inventory.productId,
      variantId: inventory.variantId,
      warehouseId: inventory.warehouseId,
      transactionType: TransactionType.SALE,
      quantity: -quantity,
      previousQuantity,
      newQuantity,
      referenceType: ReferenceType.ORDER,
      referenceId: orderId,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update inventory
    inventory.quantity = newQuantity;
    inventory.availableQuantity = newQuantity - inventory.reservedQuantity;

    // Update status
    if (inventory.availableQuantity === 0) {
      inventory.status = InventoryStatus.OUT_OF_STOCK;
    } else if (inventory.availableQuantity <= inventory.reorderLevel) {
      inventory.status = InventoryStatus.LOW_STOCK;
    } else {
      inventory.status = InventoryStatus.IN_STOCK;
    }

    inventory.lastStockUpdatedAt = new Date();
    await inventory.save();

    return this.mapToResponseDto(transaction);
  }

  /**
   * Record a return (stock increase)
   */
  async recordReturn(
    inventoryId: string,
    quantity: number,
    returnOrderId: string,
    reason: string,
    notes: string,
    userId: string,
  ): Promise<InventoryTransactionResponseDto> {
    const inventory = await this.inventoryModel.findById(inventoryId);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${inventoryId} not found`);
    }

    const previousQuantity = inventory.quantity;
    const newQuantity = previousQuantity + quantity;

    const transaction = await this.transactionModel.create({
      inventoryId: new Types.ObjectId(inventoryId),
      productId: inventory.productId,
      variantId: inventory.variantId,
      warehouseId: inventory.warehouseId,
      transactionType: TransactionType.RETURN,
      quantity,
      previousQuantity,
      newQuantity,
      referenceType: ReferenceType.RETURN,
      referenceId: returnOrderId,
      reason,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update inventory
    inventory.quantity = newQuantity;
    inventory.availableQuantity = newQuantity - inventory.reservedQuantity;
    if (inventory.availableQuantity > 0) {
      inventory.status = InventoryStatus.IN_STOCK;
    }
    inventory.lastStockUpdatedAt = new Date();
    await inventory.save();

    return this.mapToResponseDto(transaction);
  }

  /**
   * Record damage or loss
   */
  async recordDamage(
    inventoryId: string,
    quantity: number,
    reason: string,
    notes: string,
    userId: string,
  ): Promise<InventoryTransactionResponseDto> {
    const inventory = await this.inventoryModel.findById(inventoryId);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${inventoryId} not found`);
    }

    if (inventory.quantity < quantity) {
      throw new BadRequestException(`Cannot damage more than available quantity: ${inventory.quantity}`);
    }

    const previousQuantity = inventory.quantity;
    const newQuantity = previousQuantity - quantity;

    const transaction = await this.transactionModel.create({
      inventoryId: new Types.ObjectId(inventoryId),
      productId: inventory.productId,
      variantId: inventory.variantId,
      warehouseId: inventory.warehouseId,
      transactionType: TransactionType.DAMAGE,
      quantity: -quantity,
      previousQuantity,
      newQuantity,
      referenceType: ReferenceType.MANUAL,
      reason,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update inventory
    inventory.quantity = newQuantity;
    inventory.availableQuantity = newQuantity - inventory.reservedQuantity;

    if (inventory.availableQuantity === 0) {
      inventory.status = InventoryStatus.OUT_OF_STOCK;
    } else if (inventory.availableQuantity <= inventory.reorderLevel) {
      inventory.status = InventoryStatus.LOW_STOCK;
    } else {
      inventory.status = InventoryStatus.IN_STOCK;
    }

    inventory.lastStockUpdatedAt = new Date();
    await inventory.save();

    return this.mapToResponseDto(transaction);
  }

  /**
   * Record a stock adjustment (for corrections)
   */
  async recordAdjustment(
    inventoryId: string,
    quantity: number,
    reason: string,
    notes: string,
    userId: string,
  ): Promise<InventoryTransactionResponseDto> {
    const inventory = await this.inventoryModel.findById(inventoryId);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${inventoryId} not found`);
    }

    const previousQuantity = inventory.quantity;
    const newQuantity = previousQuantity + quantity; // Can be positive or negative

    if (newQuantity < 0) {
      throw new BadRequestException('Adjustment would result in negative quantity');
    }

    const transaction = await this.transactionModel.create({
      inventoryId: new Types.ObjectId(inventoryId),
      productId: inventory.productId,
      variantId: inventory.variantId,
      warehouseId: inventory.warehouseId,
      transactionType: TransactionType.ADJUSTMENT,
      quantity,
      previousQuantity,
      newQuantity,
      referenceType: ReferenceType.MANUAL,
      reason,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update inventory
    inventory.quantity = newQuantity;
    inventory.availableQuantity = newQuantity - inventory.reservedQuantity;

    if (inventory.availableQuantity === 0) {
      inventory.status = InventoryStatus.OUT_OF_STOCK;
    } else if (inventory.availableQuantity <= inventory.reorderLevel) {
      inventory.status = InventoryStatus.LOW_STOCK;
    } else {
      inventory.status = InventoryStatus.IN_STOCK;
    }

    inventory.lastStockUpdatedAt = new Date();
    await inventory.save();

    return this.mapToResponseDto(transaction);
  }

  /**
   * Transfer stock between warehouses
   */
  async transferStock(
    fromWarehouseId: string,
    toWarehouseId: string,
    variantId: string,
    quantity: number,
    notes: string,
    userId: string,
  ): Promise<{ transferOut: InventoryTransactionResponseDto; transferIn: InventoryTransactionResponseDto }> {
    // Get source inventory
    const sourceInventory = await this.inventoryModel.findOne({
      variantId: new Types.ObjectId(variantId),
      warehouseId: new Types.ObjectId(fromWarehouseId),
    });

    if (!sourceInventory) {
      throw new NotFoundException(`Inventory not found for variant in source warehouse`);
    }

    if (sourceInventory.availableQuantity < quantity) {
      throw new BadRequestException(
        `Insufficient stock in source warehouse. Available: ${sourceInventory.availableQuantity}`,
      );
    }

    // Get destination inventory
    let destinationInventory = await this.inventoryModel.findOne({
      variantId: new Types.ObjectId(variantId),
      warehouseId: new Types.ObjectId(toWarehouseId),
    });

    // Record transfer out
    const previousSourceQty = sourceInventory.quantity;
    const newSourceQty = previousSourceQty - quantity;

    const transferOut = await this.transactionModel.create({
      inventoryId: sourceInventory._id,
      productId: sourceInventory.productId,
      variantId: sourceInventory.variantId,
      warehouseId: sourceInventory.warehouseId,
      transactionType: TransactionType.TRANSFER_OUT,
      quantity: -quantity,
      previousQuantity: previousSourceQty,
      newQuantity: newSourceQty,
      referenceType: ReferenceType.TRANSFER,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update source inventory
    sourceInventory.quantity = newSourceQty;
    sourceInventory.availableQuantity = newSourceQty - sourceInventory.reservedQuantity;
    if (sourceInventory.availableQuantity === 0) {
      sourceInventory.status = InventoryStatus.OUT_OF_STOCK;
    } else if (sourceInventory.availableQuantity <= sourceInventory.reorderLevel) {
      sourceInventory.status = InventoryStatus.LOW_STOCK;
    } else {
      sourceInventory.status = InventoryStatus.IN_STOCK;
    }
    sourceInventory.lastStockUpdatedAt = new Date();
    await sourceInventory.save();

    // Record transfer in
    const previousDestinationQty = destinationInventory?.quantity || 0;
    const newDestinationQty = previousDestinationQty + quantity;

    const transferIn = await this.transactionModel.create({
      inventoryId: destinationInventory?._id,
      productId: sourceInventory.productId,
      variantId: sourceInventory.variantId,
      warehouseId: new Types.ObjectId(toWarehouseId),
      transactionType: TransactionType.TRANSFER_IN,
      quantity,
      previousQuantity: previousDestinationQty,
      newQuantity: newDestinationQty,
      referenceType: ReferenceType.TRANSFER,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update or create destination inventory
    if (!destinationInventory) {
      destinationInventory = await this.inventoryModel.create({
        productId: sourceInventory.productId,
        variantId: sourceInventory.variantId,
        warehouseId: new Types.ObjectId(toWarehouseId),
        quantity: newDestinationQty,
        reservedQuantity: 0,
        availableQuantity: newDestinationQty,
        reorderLevel: sourceInventory.reorderLevel,
        reorderQuantity: sourceInventory.reorderQuantity,
        status: InventoryStatus.IN_STOCK,
        lastStockUpdatedAt: new Date(),
      });
    } else {
      destinationInventory.quantity = newDestinationQty;
      destinationInventory.availableQuantity = newDestinationQty - destinationInventory.reservedQuantity;
      destinationInventory.status = InventoryStatus.IN_STOCK;
      destinationInventory.lastStockUpdatedAt = new Date();
      await destinationInventory.save();
    }

    return {
      transferOut: this.mapToResponseDto(transferOut),
      transferIn: this.mapToResponseDto(transferIn),
    };
  }

  /**
   * Reserve stock for an order
   */
  async reserveStock(
    inventoryId: string,
    quantity: number,
    orderId: string,
    notes: string,
    userId: string,
  ): Promise<InventoryTransactionResponseDto> {
    const inventory = await this.inventoryModel.findById(inventoryId);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${inventoryId} not found`);
    }

    if (inventory.availableQuantity < quantity) {
      throw new BadRequestException(
        `Insufficient available stock. Available: ${inventory.availableQuantity}, Required: ${quantity}`,
      );
    }

    const transaction = await this.transactionModel.create({
      inventoryId: new Types.ObjectId(inventoryId),
      productId: inventory.productId,
      variantId: inventory.variantId,
      warehouseId: inventory.warehouseId,
      transactionType: TransactionType.RESERVATION,
      quantity,
      previousQuantity: inventory.reservedQuantity,
      newQuantity: inventory.reservedQuantity + quantity,
      referenceType: ReferenceType.ORDER,
      referenceId: orderId,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update inventory
    inventory.reservedQuantity += quantity;
    inventory.availableQuantity = inventory.quantity - inventory.reservedQuantity;

    if (inventory.availableQuantity === 0) {
      inventory.status = InventoryStatus.OUT_OF_STOCK;
    } else if (inventory.availableQuantity <= inventory.reorderLevel) {
      inventory.status = InventoryStatus.LOW_STOCK;
    } else {
      inventory.status = InventoryStatus.IN_STOCK;
    }

    inventory.lastStockUpdatedAt = new Date();
    await inventory.save();

    return this.mapToResponseDto(transaction);
  }

  /**
   * Release a reservation
   */
  async releaseReservation(
    inventoryId: string,
    quantity: number,
    reason: string,
    notes: string,
    userId: string,
  ): Promise<InventoryTransactionResponseDto> {
    const inventory = await this.inventoryModel.findById(inventoryId);
    if (!inventory) {
      throw new NotFoundException(`Inventory ${inventoryId} not found`);
    }

    if (inventory.reservedQuantity < quantity) {
      throw new BadRequestException(
        `Cannot release more than reserved. Reserved: ${inventory.reservedQuantity}, Requested: ${quantity}`,
      );
    }

    const transaction = await this.transactionModel.create({
      inventoryId: new Types.ObjectId(inventoryId),
      productId: inventory.productId,
      variantId: inventory.variantId,
      warehouseId: inventory.warehouseId,
      transactionType: TransactionType.RELEASE,
      quantity: -quantity,
      previousQuantity: inventory.reservedQuantity,
      newQuantity: inventory.reservedQuantity - quantity,
      referenceType: ReferenceType.MANUAL,
      reason,
      notes,
      createdBy: userId,
      createdAt: new Date(),
    });

    // Update inventory
    inventory.reservedQuantity -= quantity;
    inventory.availableQuantity = inventory.quantity - inventory.reservedQuantity;

    if (inventory.availableQuantity === 0) {
      inventory.status = InventoryStatus.OUT_OF_STOCK;
    } else if (inventory.availableQuantity <= inventory.reorderLevel) {
      inventory.status = InventoryStatus.LOW_STOCK;
    } else {
      inventory.status = InventoryStatus.IN_STOCK;
    }

    inventory.lastStockUpdatedAt = new Date();
    await inventory.save();

    return this.mapToResponseDto(transaction);
  }

  /**
   * Get transaction history with filters
   */
  async getTransactions(
    filters: TransactionFilterDto,
    skip: number = 0,
    limit: number = 20,
  ): Promise<{ data: InventoryTransactionResponseDto[]; total: number }> {
    const query: any = {};

    if (filters.inventoryId) {
      query.inventoryId = new Types.ObjectId(filters.inventoryId);
    }
    if (filters.variantId) {
      query.variantId = new Types.ObjectId(filters.variantId);
    }
    if (filters.warehouseId) {
      query.warehouseId = new Types.ObjectId(filters.warehouseId);
    }
    if (filters.transactionType) {
      query.transactionType = filters.transactionType;
    }
    if (filters.referenceType) {
      query.referenceType = filters.referenceType;
    }

    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        query.createdAt.$lte = new Date(filters.endDate);
      }
    }

    const [data, total] = await Promise.all([
      this.transactionModel
        .find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.transactionModel.countDocuments(query),
    ]);

    return {
      data: data.map((t) => this.mapToResponseDto(t)),
      total,
    };
  }

  /**
   * Get low stock report
   */
  async getLowStockReport(): Promise<LowStockReportDto[]> {
    const lowStockInventories = await this.inventoryModel
      .find({
        $expr: { $lte: ['$availableQuantity', '$reorderLevel'] },
        status: { $in: [InventoryStatus.LOW_STOCK, InventoryStatus.OUT_OF_STOCK] },
      })
      .sort({ availableQuantity: 1 })
      .exec();

    return lowStockInventories.map((inv) => ({
      variantId: inv.variantId.toString(),
      productId: inv.productId.toString(),
      warehouseId: inv.warehouseId.toString(),
      currentStock: inv.availableQuantity,
      reorderLevel: inv.reorderLevel,
      reorderQuantity: inv.reorderQuantity,
      status: inv.status,
    }));
  }

  /**
   * Get audit trail for a specific inventory
   */
  async getInventoryAuditTrail(
    inventoryId: string,
    skip: number = 0,
    limit: number = 50,
  ): Promise<{ data: InventoryTransactionResponseDto[]; total: number }> {
    const [data, total] = await Promise.all([
      this.transactionModel
        .find({ inventoryId: new Types.ObjectId(inventoryId) })
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.transactionModel.countDocuments({ inventoryId: new Types.ObjectId(inventoryId) }),
    ]);

    return {
      data: data.map((t) => this.mapToResponseDto(t)),
      total,
    };
  }

  private mapToResponseDto(transaction: InventoryTransaction): InventoryTransactionResponseDto {
    return {
      _id: transaction._id.toString(),
      inventoryId: transaction.inventoryId.toString(),
      productId: transaction.productId.toString(),
      variantId: transaction.variantId.toString(),
      warehouseId: transaction.warehouseId.toString(),
      transactionType: transaction.transactionType,
      quantity: transaction.quantity,
      previousQuantity: transaction.previousQuantity,
      newQuantity: transaction.newQuantity,
      referenceType: transaction.referenceType,
      referenceId: transaction.referenceId?.toString(),
      reason: transaction.reason,
      notes: transaction.notes,
      createdBy: transaction.createdBy?.toString(),
      createdAt: transaction.createdAt,
    };
  }
}
