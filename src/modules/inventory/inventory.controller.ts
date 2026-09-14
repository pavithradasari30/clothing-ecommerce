import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { WarehouseService } from './services/warehouse.service';
import { InventoryService } from './services/inventory.service';
import { InventoryTransactionService } from './services/inventory-transaction.service';
import {
  CreateWarehouseDto,
  UpdateWarehouseDto,
} from './dto/warehouse.dto';
import {
  CreateInventoryDto,
  UpdateInventoryDto,
  StockAdjustmentDto,
  ReserveStockDto,
  ReleaseReservationDto,
} from './dto/inventory.dto';
import {
  TransactionFilterDto,
  TransferStockDto,
} from './dto/inventory-transaction.dto';
import { WarehouseStatus } from '@/schemas';

@Controller('inventory')
export class InventoryController {
  constructor(
    private warehouseService: WarehouseService,
    private inventoryService: InventoryService,
    private transactionService: InventoryTransactionService,
  ) {}

  // ==================== WAREHOUSES ====================

  @Post('warehouses')
  @UseGuards(JwtAuthGuard)
  async createWarehouse(@Body() dto: CreateWarehouseDto, @Request() req: any) {
    return this.warehouseService.createWarehouse(dto, req.user.id);
  }

  @Get('warehouses')
  async getAllWarehouses(
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
    @Query('status') status?: WarehouseStatus,
  ) {
    return this.warehouseService.getAllWarehouses(+skip, +limit, status);
  }

  @Get('warehouses/city/:city')
  async getWarehousesByCity(@Param('city') city: string) {
    return this.warehouseService.getWarehousesByCity(city);
  }

  @Get('warehouses/state/:state')
  async getWarehousesByState(@Param('state') state: string) {
    return this.warehouseService.getWarehousesByState(state);
  }

  @Get('warehouses/active')
  async getActiveWarehouses() {
    return this.warehouseService.getActiveWarehouses();
  }

  @Get('warehouses/:id')
  async getWarehouseById(@Param('id') id: string) {
    return this.warehouseService.getWarehouseById(id);
  }

  @Get('warehouses/code/:code')
  async getWarehouseByCode(@Param('code') code: string) {
    return this.warehouseService.getWarehouseByCode(code);
  }

  @Put('warehouses/:id')
  @UseGuards(JwtAuthGuard)
  async updateWarehouse(
    @Param('id') id: string,
    @Body() dto: UpdateWarehouseDto,
    @Request() req: any,
  ) {
    return this.warehouseService.updateWarehouse(id, dto, req.user.id);
  }

  @Delete('warehouses/:id')
  @UseGuards(JwtAuthGuard)
  async deleteWarehouse(@Param('id') id: string) {
    return this.warehouseService.deleteWarehouse(id);
  }

  // ==================== INVENTORY ====================

  @Post()
  @UseGuards(JwtAuthGuard)
  async createInventory(@Body() dto: CreateInventoryDto) {
    return this.inventoryService.createInventory(dto);
  }

  @Get()
  async getInventory(
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    // This would be paginated if we stored all inventories
    return { message: 'Use specific endpoints for inventory queries' };
  }

  @Get('inventory/:id')
  async getInventoryById(@Param('id') id: string) {
    return this.inventoryService.getInventoryById(id);
  }

  @Get('inventory/variant/:variantId/warehouse/:warehouseId')
  async getInventoryByVariantAndWarehouse(
    @Param('variantId') variantId: string,
    @Param('warehouseId') warehouseId: string,
  ) {
    return this.inventoryService.getInventoryByVariantAndWarehouse(variantId, warehouseId);
  }

  @Get('inventory/variant/:variantId')
  async getInventoriesByVariant(
    @Param('variantId') variantId: string,
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    return this.inventoryService.getInventoriesByVariant(variantId, +skip, +limit);
  }

  @Get('inventory/warehouse/:warehouseId')
  async getInventoriesByWarehouse(
    @Param('warehouseId') warehouseId: string,
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    return this.inventoryService.getInventoriesByWarehouse(warehouseId, +skip, +limit);
  }

  @Get('inventory/product/:productId')
  async getInventoriesByProduct(
    @Param('productId') productId: string,
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    return this.inventoryService.getInventoriesByProduct(productId, +skip, +limit);
  }

  @Get('low-stock')
  async getLowStockInventories(
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    return this.inventoryService.getLowStockInventories(+skip, +limit);
  }

  @Get('out-of-stock')
  async getOutOfStockInventories(
    @Query('skip') skip = 0,
    @Query('limit') limit = 10,
  ) {
    return this.inventoryService.getOutOfStockInventories(+skip, +limit);
  }

  @Get('total-stock/:variantId')
  async getTotalStockByVariant(@Param('variantId') variantId: string) {
    const total = await this.inventoryService.getTotalStockByVariant(variantId);
    return { variantId, totalStock: total };
  }

  @Get('available-stock/:variantId')
  async getTotalAvailableStockByVariant(@Param('variantId') variantId: string) {
    const available = await this.inventoryService.getTotalAvailableStockByVariant(variantId);
    return { variantId, availableStock: available };
  }

  @Get('warehouse-stock/:variantId')
  async getWarehouseStockForVariant(@Param('variantId') variantId: string) {
    return this.inventoryService.getWarehouseStockForVariant(variantId);
  }

  @Put('inventory/:id')
  @UseGuards(JwtAuthGuard)
  async updateInventory(@Param('id') id: string, @Body() dto: UpdateInventoryDto) {
    return this.inventoryService.updateInventory(id, dto);
  }

  @Delete('inventory/:id')
  @UseGuards(JwtAuthGuard)
  async deleteInventory(@Param('id') id: string) {
    return this.inventoryService.deleteInventory(id);
  }

  // ==================== STOCK OPERATIONS ====================

  @Post('inventory/:inventoryId/adjust')
  @UseGuards(JwtAuthGuard)
  async adjustStock(
    @Param('inventoryId') inventoryId: string,
    @Body() dto: StockAdjustmentDto,
    @Request() req: any,
  ) {
    return this.transactionService.recordAdjustment(
      inventoryId,
      dto.quantity,
      dto.reason,
      dto.notes,
      req.user.id,
    );
  }

  @Post('inventory/:inventoryId/reserve')
  @UseGuards(JwtAuthGuard)
  async reserveStock(
    @Param('inventoryId') inventoryId: string,
    @Body() dto: ReserveStockDto,
    @Request() req: any,
  ) {
    return this.transactionService.reserveStock(
      inventoryId,
      dto.quantity,
      dto.reason, // Using reason as orderId
      dto.notes,
      req.user.id,
    );
  }

  @Post('inventory/:inventoryId/release')
  @UseGuards(JwtAuthGuard)
  async releaseReservation(
    @Param('inventoryId') inventoryId: string,
    @Body() dto: ReleaseReservationDto,
    @Request() req: any,
  ) {
    return this.transactionService.releaseReservation(
      inventoryId,
      dto.quantity,
      dto.reason,
      dto.notes,
      req.user.id,
    );
  }

  @Post('inventory/purchase/:inventoryId')
  @UseGuards(JwtAuthGuard)
  async recordPurchase(
    @Param('inventoryId') inventoryId: string,
    @Body() body: { quantity: number; purchaseOrderId: string; notes?: string },
    @Request() req: any,
  ) {
    return this.transactionService.recordPurchase(
      inventoryId,
      body.quantity,
      body.purchaseOrderId,
      body.notes,
      req.user.id,
    );
  }

  @Post('inventory/sale/:inventoryId')
  @UseGuards(JwtAuthGuard)
  async recordSale(
    @Param('inventoryId') inventoryId: string,
    @Body() body: { quantity: number; orderId: string; notes?: string },
    @Request() req: any,
  ) {
    return this.transactionService.recordSale(
      inventoryId,
      body.quantity,
      body.orderId,
      body.notes,
      req.user.id,
    );
  }

  @Post('inventory/return/:inventoryId')
  @UseGuards(JwtAuthGuard)
  async recordReturn(
    @Param('inventoryId') inventoryId: string,
    @Body() body: { quantity: number; returnOrderId: string; reason: string; notes?: string },
    @Request() req: any,
  ) {
    return this.transactionService.recordReturn(
      inventoryId,
      body.quantity,
      body.returnOrderId,
      body.reason,
      body.notes,
      req.user.id,
    );
  }

  @Post('inventory/damage/:inventoryId')
  @UseGuards(JwtAuthGuard)
  async recordDamage(
    @Param('inventoryId') inventoryId: string,
    @Body() body: { quantity: number; reason: string; notes?: string },
    @Request() req: any,
  ) {
    return this.transactionService.recordDamage(
      inventoryId,
      body.quantity,
      body.reason,
      body.notes,
      req.user.id,
    );
  }

  @Post('transfer-stock')
  @UseGuards(JwtAuthGuard)
  async transferStock(@Body() dto: TransferStockDto, @Request() req: any) {
    return this.transactionService.transferStock(
      dto.fromWarehouseId,
      dto.toWarehouseId,
      dto.variantId,
      dto.quantity,
      dto.notes,
      req.user.id,
    );
  }

  // ==================== TRANSACTIONS & REPORTS ====================

  @Get('transactions')
  async getTransactions(
    @Query() filters: TransactionFilterDto,
    @Query('skip') skip = 0,
    @Query('limit') limit = 20,
  ) {
    return this.transactionService.getTransactions(filters, +skip, +limit);
  }

  @Get('audit-trail/:inventoryId')
  async getAuditTrail(
    @Param('inventoryId') inventoryId: string,
    @Query('skip') skip = 0,
    @Query('limit') limit = 50,
  ) {
    return this.transactionService.getInventoryAuditTrail(inventoryId, +skip, +limit);
  }

  @Get('reports/low-stock')
  async getLowStockReport() {
    return this.transactionService.getLowStockReport();
  }
}
