import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Warehouse, WarehouseSchema, Inventory, InventorySchema, InventoryTransaction, InventoryTransactionSchema } from '@/schemas';
import { InventoryController } from './inventory.controller';
import { WarehouseService } from './services/warehouse.service';
import { InventoryService } from './services/inventory.service';
import { InventoryTransactionService } from './services/inventory-transaction.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Warehouse.name, schema: WarehouseSchema },
      { name: Inventory.name, schema: InventorySchema },
      { name: InventoryTransaction.name, schema: InventoryTransactionSchema },
    ]),
  ],
  controllers: [InventoryController],
  providers: [WarehouseService, InventoryService, InventoryTransactionService],
  exports: [WarehouseService, InventoryService, InventoryTransactionService],
})
export class InventoryModule {}
