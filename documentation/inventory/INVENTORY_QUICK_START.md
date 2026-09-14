# Inventory Module - Quick Start & Setup Guide

## 📦 Module Components

### Schemas (3 MongoDB Collections)
```
src/schemas/
├── warehouse.schema.ts           # Warehouse/distribution center management
├── inventory.schema.ts           # Stock levels at variant + warehouse
└── inventory-transaction.schema.ts # Immutable audit trail
```

### Services (3 Business Logic Services)
```
src/modules/inventory/services/
├── warehouse.service.ts          # Warehouse CRUD & queries
├── inventory.service.ts          # Stock management & calculations
└── inventory-transaction.service.ts # Stock movements & audits
```

### DTOs (Input Validation)
```
src/modules/inventory/dto/
├── warehouse.dto.ts              # Warehouse input/output
├── inventory.dto.ts              # Stock operations
└── inventory-transaction.dto.ts  # Audit trail & transfers
```

### Controller & Module
```
src/modules/inventory/
├── inventory.controller.ts        # 30+ REST endpoints
└── inventory.module.ts            # Module registration
```

---

## 🚀 Getting Started

### 1. Module is Pre-Integrated
The `InventoryModule` is already imported in `src/app.module.ts`:

```typescript
import { InventoryModule } from './modules/inventory/inventory.module';

@Module({
  imports: [
    // ... other modules
    InventoryModule,  // ✅ Already added
  ],
})
export class AppModule {}
```

### 2. Start the Application
```bash
npm run start:dev
```

The inventory API will be available at `http://localhost:3000/inventory`

### 3. API Base URL
```
http://localhost:3000/inventory
```

---

## 📋 Essential Workflows

### Workflow 1: Setup & Receive Stock

**Step 1: Create Warehouse**
```bash
curl -X POST http://localhost:3000/inventory/warehouses \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Chennai Main Warehouse",
    "code": "CHE-MAIN-001",
    "addressLine1": "123 Industrial Park",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "country": "India",
    "postalCode": "600001",
    "contactName": "Rajesh Kumar",
    "contactNumber": "+91-9876543210"
  }'
```

Response:
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "name": "Chennai Main Warehouse",
  "code": "CHE-MAIN-001",
  "status": "ACTIVE",
  // ... other fields
}
```

**Step 2: Create Inventory Record**
```bash
curl -X POST http://localhost:3000/inventory \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "507f1f77bcf86cd799439011",
    "variantId": "507f1f77bcf86cd799439012",
    "warehouseId": "507f1f77bcf86cd799439013",
    "quantity": 0,
    "reservedQuantity": 0,
    "reorderLevel": 20,
    "reorderQuantity": 50
  }'
```

**Step 3: Record Inbound Stock (Purchase)**
```bash
curl -X POST http://localhost:3000/inventory/inventory/purchase/507f1f77bcf86cd799439014 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 100,
    "purchaseOrderId": "PO-2024-00456",
    "notes": "Received 100 units from supplier XYZ"
  }'
```

**Result:** Inventory quantity increases to 100, transaction recorded.

---

### Workflow 2: Order Fulfillment

**Step 1: Check Available Stock**
```bash
curl -X GET http://localhost:3000/inventory/inventory/variant/507f1f77bcf86cd799439012/warehouse/507f1f77bcf86cd799439013
```

Response shows:
```json
{
  "quantity": 100,
  "reservedQuantity": 0,
  "availableQuantity": 100,  // Can be sold
  "status": "IN_STOCK"
}
```

**Step 2: Reserve Stock for Order**
```bash
curl -X POST http://localhost:3000/inventory/inventory/507f1f77bcf86cd799439014/reserve \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 5,
    "reason": "ORD-2024-00123",
    "notes": "Reserved for order ORD-2024-00123"
  }'
```

**Result:** 
- `reservedQuantity` → 5
- `availableQuantity` → 95 (100 - 5)

**Step 3: Ship Order**
```bash
curl -X POST http://localhost:3000/inventory/inventory/sale/507f1f77bcf86cd799439014 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 5,
    "orderId": "ORD-2024-00123",
    "notes": "Order shipped to customer"
  }'
```

**Result:**
- `quantity` → 95 (100 - 5)
- `reservedQuantity` → 0 (released after sale)
- `availableQuantity` → 95
- `status` → "IN_STOCK"
- Transaction type → "SALE"

---

### Workflow 3: Customer Return

**Step 1: Record Return**
```bash
curl -X POST http://localhost:3000/inventory/inventory/return/507f1f77bcf86cd799439014 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 1,
    "returnOrderId": "RET-2024-00789",
    "reason": "Customer returned - item defective",
    "notes": "Quality check: manufacturing defect in seam"
  }'
```

**Result:**
- `quantity` → 96 (95 + 1 returned)
- `availableQuantity` → 96
- Transaction type → "RETURN"

---

### Workflow 4: Damage/Loss

```bash
curl -X POST http://localhost:3000/inventory/inventory/damage/507f1f77bcf86cd799439014 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 2,
    "reason": "Warehouse accident",
    "notes": "2 units damaged during shelf reorganization - mark as scrap"
  }'
```

**Result:**
- `quantity` → 94 (96 - 2)
- `availableQuantity` → 94
- Transaction type → "DAMAGE"
- Full audit trail preserved

---

### Workflow 5: Stock Transfer Between Warehouses

**Step 1: Check Available Stock in Source**
```bash
curl -X GET http://localhost:3000/inventory/available-stock/507f1f77bcf86cd799439012
```

Response:
```json
{
  "variantId": "507f1f77bcf86cd799439012",
  "availableStock": 94
}
```

**Step 2: Transfer Stock**
```bash
curl -X POST http://localhost:3000/inventory/transfer-stock \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fromWarehouseId": "507f1f77bcf86cd799439013",
    "toWarehouseId": "507f1f77bcf86cd799439018",
    "variantId": "507f1f77bcf86cd799439012",
    "quantity": 20,
    "notes": "Rebalancing stock to Mumbai warehouse due to high demand"
  }'
```

**Result:**
- Source warehouse: `quantity` 74 (94 - 20), transaction "TRANSFER_OUT"
- Destination warehouse: `quantity` 50 (30 + 20), transaction "TRANSFER_IN"
- Both transactions linked with referenceType "TRANSFER"

---

## 📊 Reporting & Monitoring

### Check Low Stock Items
```bash
curl -X GET "http://localhost:3000/inventory/low-stock?skip=0&limit=10"
```

Returns items where `availableQuantity <= reorderLevel`

### Check Out of Stock Items
```bash
curl -X GET "http://localhost:3000/inventory/out-of-stock?skip=0&limit=10"
```

### Get Low Stock Report
```bash
curl -X GET http://localhost:3000/inventory/reports/low-stock
```

Response:
```json
[
  {
    "variantId": "507f1f77bcf86cd799439012",
    "productId": "507f1f77bcf86cd799439011",
    "warehouseId": "507f1f77bcf86cd799439013",
    "currentStock": 15,
    "reorderLevel": 20,
    "reorderQuantity": 50,
    "status": "LOW_STOCK"
  }
]
```

### Get Warehouse-wise Stock Distribution
```bash
curl -X GET http://localhost:3000/inventory/warehouse-stock/507f1f77bcf86cd799439012
```

Response shows stock levels across all warehouses for a variant.

### Get Complete Audit Trail
```bash
curl -X GET "http://localhost:3000/inventory/audit-trail/507f1f77bcf86cd799439014?skip=0&limit=50"
```

Returns all transactions for an inventory record in reverse chronological order.

### Query Transactions with Filters
```bash
curl -X GET "http://localhost:3000/inventory/transactions?variantId=507f1f77bcf86cd799439012&transactionType=SALE&warehouseId=507f1f77bcf86cd799439013&skip=0&limit=20"
```

---

## 🔍 Query Reference

### Check Total Stock (All Warehouses)
```bash
curl -X GET http://localhost:3000/inventory/total-stock/507f1f77bcf86cd799439012
```

### Check Available Stock (All Warehouses)
```bash
curl -X GET http://localhost:3000/inventory/available-stock/507f1f77bcf86cd799439012
```

### Get All Inventories for Variant
```bash
curl -X GET "http://localhost:3000/inventory/inventory/variant/507f1f77bcf86cd799439012?skip=0&limit=10"
```

### Get All Inventories for Warehouse
```bash
curl -X GET "http://localhost:3000/inventory/inventory/warehouse/507f1f77bcf86cd799439013?skip=0&limit=10"
```

### List All Warehouses
```bash
curl -X GET "http://localhost:3000/inventory/warehouses?skip=0&limit=10"
```

### Filter Warehouses by City
```bash
curl -X GET http://localhost:3000/inventory/warehouses/city/Chennai
```

### Get Active Warehouses
```bash
curl -X GET http://localhost:3000/inventory/warehouses/active
```

---

## 📝 Important Notes

### Stock Formula
```
availableQuantity = quantity - reservedQuantity
```
This is **always calculated** by the service layer. Never set manually.

### Immutable Audit Trail
- All transactions in `inventory_transactions` are **permanent**
- Corrections create new `ADJUSTMENT` transactions
- Complete stock movement history is preserved for:
  - Compliance & audits
  - Debugging issues
  - Historical reporting

### Reserved vs Available
- **quantity:** Total physical stock
- **reservedQuantity:** Units committed to orders (not available for new sales)
- **availableQuantity:** Units that can be sold now
  
Example:
```
quantity: 100
reservedQuantity: 10  (for Order #123)
availableQuantity: 90  (can be sold to other customers)
```

### Status Auto-Update
Status automatically changes based on available quantity:
- `OUT_OF_STOCK`: availableQuantity = 0
- `LOW_STOCK`: availableQuantity <= reorderLevel
- `IN_STOCK`: availableQuantity > reorderLevel
- `INACTIVE`: Manually set when warehouse/product is discontinued

### Authorization
All write operations (POST, PUT, DELETE) require `JwtAuthGuard`:
- Include `Authorization: Bearer <jwt_token>` header
- Read operations (GET) don't require auth (can be made private if needed)

---

## 🛠️ Database Setup

The module automatically:
1. ✅ Creates collections if they don't exist (MongoDB)
2. ✅ Creates all required indexes
3. ✅ Sets up references between collections
4. ✅ Enforces unique constraints

No manual database setup needed!

---

## 📈 Next Steps

1. **Create Test Data**
   - Set up warehouses
   - Create inventory records
   - Add initial stock

2. **Integrate with Orders Module**
   - Call `reserveStock()` when order is placed
   - Call `recordSale()` when order is shipped
   - Call `releaseReservation()` if order is cancelled

3. **Integrate with Purchases Module**
   - Call `recordPurchase()` when goods arrive
   - Automate reorder alerts for LOW_STOCK items

4. **Setup Monitoring**
   - Regular low-stock reports
   - Alert on out-of-stock items
   - Track inventory turnover

5. **Implement Batch Operations**
   - Bulk import initial inventory
   - Bulk rebalancing
   - Bulk adjustments for physical counts

---

## 🆘 Troubleshooting

### Issue: "Insufficient stock" error
**Solution:** Check `availableQuantity` (not `quantity`). Available stock = quantity - reservedQuantity

### Issue: Cannot create inventory
**Solution:** Ensure variant-warehouse combination doesn't already exist (unique constraint)

### Issue: Status not updating
**Solution:** Status is auto-calculated based on quantity. No manual update needed.

### Issue: Missing audit trail
**Solution:** Query `GET /inventory/audit-trail/:inventoryId` to see all transactions (immutable history)

---

## 📞 Support

For issues or questions:
1. Check the full documentation: `docs/INVENTORY_MODULE_DOCUMENTATION.md`
2. Review real-world examples in documentation
3. Check service layer implementation for method details

---

**Version:** 1.0.0  
**Last Updated:** 2024-01-15  
**Status:** ✅ Production Ready

