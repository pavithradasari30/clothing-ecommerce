# Inventory Module - Complete Implementation

## Overview

The Inventory Module is a comprehensive stock management system for the e-commerce platform. It implements a **hierarchical inventory model** where stock is maintained at the **SKU/variant + warehouse level**, not at the product level. This architecture provides:

- **Multi-warehouse support** with stock distribution
- **Immutable audit trail** via `inventory_transactions` 
- **Reserved stock tracking** for order management
- **Real-time stock status** (IN_STOCK, LOW_STOCK, OUT_OF_STOCK, INACTIVE)
- **Stock movement tracking** (Purchase, Sale, Return, Damage, Adjustment, Transfer, Reservation, Release)

## Architecture

### Core Design Principle: Product → Variant (SKU) → Warehouse → Inventory

```
┌─────────────────────────────────────┐
│         Product                     │
│   (e.g., Zara Floral Midi Dress)   │
└────────────────┬────────────────────┘
                 │
        ┌────────▼───────────┐
        │  Product Variant   │
        │   (Color/Size/SKU)  │
        │ ZARA-DRESS-001-    │
        │ BLU-M              │
        └────────┬───────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
┌───▼────┐  ┌───▼────┐  ┌───▼────┐
│Chennai  │  │Bangalore│  │Mumbai  │
│WH       │  │WH       │  │WH      │
│Qty: 100 │  │Qty: 50  │  │Qty: 30 │
└─────────┘  └─────────┘  └────────┘
```

Stock is managed independently at each warehouse level.

### Collections

#### 1. **warehouses**
Stores warehouse/distribution center information.

**Indexes:**
- `code` (UNIQUE)
- `city`
- `state`
- `status`

#### 2. **inventory**
Core stock table maintaining quantities at variant + warehouse level.

**Unique Constraint:** `(variantId, warehouseId)` - Only one inventory record per SKU per warehouse

**Key Fields:**
- `quantity`: Total physical stock
- `reservedQuantity`: Stock reserved for orders (not available for new orders)
- `availableQuantity`: `quantity - reservedQuantity` (always calculated)
- `status`: IN_STOCK | LOW_STOCK | OUT_OF_STOCK | INACTIVE

**Indexes:**
- `(variantId, warehouseId)` (UNIQUE)
- `variantId`
- `warehouseId`
- `productId`
- `status`
- `lastStockUpdatedAt`

#### 3. **inventory_transactions**
**Immutable audit trail** of all stock movements. **Never delete or update - only create new transactions.**

**Transaction Types:**
- `PURCHASE` - Stock received from supplier
- `SALE` - Stock sold to customer
- `RETURN` - Stock returned by customer
- `DAMAGE` - Stock damaged/unusable
- `ADJUSTMENT` - Manual stock correction
- `TRANSFER_IN` - Stock received from another warehouse
- `TRANSFER_OUT` - Stock sent to another warehouse
- `STOCK_TAKE` - Physical inventory count
- `RESERVATION` - Stock reserved for order
- `RELEASE` - Reservation cancelled

**Reference Types:**
- `ORDER` - Related to customer order
- `PURCHASE` - Related to purchase order
- `RETURN` - Related to return order
- `TRANSFER` - Related to warehouse transfer
- `MANUAL` - Manual operation
- `OTHER` - Other reference

**Key Fields:**
- `transactionType`: Type of movement
- `quantity`: Signed quantity (positive for inbound, negative for outbound)
- `previousQuantity`: Stock before transaction
- `newQuantity`: Stock after transaction
- `referenceId`: Link to related document (orderId, purchaseOrderId, etc.)

**Indexes:**
- `inventoryId`
- `variantId`
- `warehouseId`
- `transactionType`
- `referenceType`
- `referenceId`
- `createdAt` (DESC)
- `(variantId, warehouseId)` for variant-warehouse audit trail

## API Endpoints

### Warehouses Management

#### Create Warehouse
```http
POST /inventory/warehouses
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Chennai Central Warehouse",
  "code": "CHE-001",
  "description": "Primary warehouse in Chennai",
  "addressLine1": "123 Industrial Area",
  "addressLine2": "Zone A",
  "city": "Chennai",
  "state": "Tamil Nadu",
  "country": "India",
  "postalCode": "600001",
  "contactName": "Rajesh Kumar",
  "contactNumber": "+91-9876543210"
}
```

#### List Warehouses
```http
GET /inventory/warehouses?skip=0&limit=10&status=ACTIVE
```

#### Get Warehouse by ID
```http
GET /inventory/warehouses/:id
```

#### Get Warehouse by Code
```http
GET /inventory/warehouses/code/:code
```

#### Get Warehouses by City
```http
GET /inventory/warehouses/city/Chennai
```

#### Get Warehouses by State
```http
GET /inventory/warehouses/state/Tamil%20Nadu
```

#### Get All Active Warehouses
```http
GET /inventory/warehouses/active
```

#### Update Warehouse
```http
PUT /inventory/warehouses/:id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "contactName": "Raj Kumar",
  "contactNumber": "+91-9876543211"
}
```

#### Delete Warehouse
```http
DELETE /inventory/warehouses/:id
Authorization: Bearer <jwt_token>
```

---

### Inventory Management

#### Create Inventory
```http
POST /inventory
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "productId": "507f1f77bcf86cd799439011",
  "variantId": "507f1f77bcf86cd799439012",
  "warehouseId": "507f1f77bcf86cd799439013",
  "quantity": 100,
  "reservedQuantity": 0,
  "reorderLevel": 20,
  "reorderQuantity": 50
}
```

Response:
```json
{
  "_id": "507f1f77bcf86cd799439014",
  "productId": "507f1f77bcf86cd799439011",
  "variantId": "507f1f77bcf86cd799439012",
  "warehouseId": "507f1f77bcf86cd799439013",
  "quantity": 100,
  "reservedQuantity": 0,
  "availableQuantity": 100,
  "reorderLevel": 20,
  "reorderQuantity": 50,
  "status": "IN_STOCK",
  "lastStockUpdatedAt": "2024-01-15T10:30:00Z",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

#### Get Inventory by ID
```http
GET /inventory/inventory/:id
```

#### Get Inventory for Variant in Warehouse
```http
GET /inventory/inventory/variant/:variantId/warehouse/:warehouseId
```

#### Get All Inventories for Variant (across warehouses)
```http
GET /inventory/inventory/variant/:variantId?skip=0&limit=10
```

#### Get All Inventories for Warehouse
```http
GET /inventory/inventory/warehouse/:warehouseId?skip=0&limit=10
```

#### Get All Inventories for Product (across warehouses)
```http
GET /inventory/inventory/product/:productId?skip=0&limit=10
```

#### Get Low Stock Items
```http
GET /inventory/low-stock?skip=0&limit=10
```

Returns inventory records where `availableQuantity <= reorderLevel`

#### Get Out of Stock Items
```http
GET /inventory/out-of-stock?skip=0&limit=10
```

#### Get Total Stock for Variant (across all warehouses)
```http
GET /inventory/total-stock/:variantId

Response:
{
  "variantId": "507f1f77bcf86cd799439012",
  "totalStock": 180
}
```

#### Get Total Available Stock for Variant
```http
GET /inventory/available-stock/:variantId

Response:
{
  "variantId": "507f1f77bcf86cd799439012",
  "availableStock": 170
}
```

#### Get Warehouse-wise Stock for Variant
```http
GET /inventory/warehouse-stock/:variantId

Response:
[
  {
    "_id": "507f1f77bcf86cd799439014",
    "warehouseId": "507f1f77bcf86cd799439013",
    "quantity": 100,
    "availableQuantity": 95,
    "status": "IN_STOCK"
  },
  {
    "_id": "507f1f77bcf86cd799439015",
    "warehouseId": "507f1f77bcf86cd799439016",
    "quantity": 50,
    "availableQuantity": 50,
    "status": "IN_STOCK"
  },
  {
    "_id": "507f1f77bcf86cd799439017",
    "warehouseId": "507f1f77bcf86cd799439018",
    "quantity": 30,
    "availableQuantity": 25,
    "status": "LOW_STOCK"
  }
]
```

#### Update Inventory
```http
PUT /inventory/inventory/:id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 120,
  "reorderLevel": 25,
  "reorderQuantity": 60
}
```

#### Delete Inventory
```http
DELETE /inventory/inventory/:id
Authorization: Bearer <jwt_token>
```

---

### Stock Operations

#### Adjust Stock (Manual Correction)
```http
POST /inventory/inventory/:inventoryId/adjust
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 5,
  "reason": "Inventory discrepancy corrected",
  "notes": "Physical count showed 5 extra units"
}
```

**Transaction Created:** `ADJUSTMENT` with `MANUAL` reference

#### Reserve Stock (for Orders)
```http
POST /inventory/inventory/:inventoryId/reserve
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 10,
  "reason": "ORD-2024-00123",
  "notes": "Reserved for order ORD-2024-00123"
}
```

**Effect:** Increases `reservedQuantity`, decreases `availableQuantity`

#### Release Reservation
```http
POST /inventory/inventory/:inventoryId/release
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 10,
  "reason": "Order cancelled",
  "notes": "Customer cancelled order ORD-2024-00123"
}
```

**Effect:** Decreases `reservedQuantity`, increases `availableQuantity`

#### Record Purchase (Stock Inbound)
```http
POST /inventory/inventory/purchase/:inventoryId
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 50,
  "purchaseOrderId": "PO-2024-00456",
  "notes": "Received goods from supplier"
}
```

**Transaction Created:** `PURCHASE` with `PURCHASE` reference

#### Record Sale (Stock Outbound)
```http
POST /inventory/inventory/sale/:inventoryId
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 5,
  "orderId": "ORD-2024-00123",
  "notes": "Fulfilled customer order"
}
```

**Validation:** Ensures `availableQuantity >= quantity`

**Transaction Created:** `SALE` with `ORDER` reference

#### Record Return (Stock Inbound)
```http
POST /inventory/inventory/return/:inventoryId
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 2,
  "returnOrderId": "RET-2024-00789",
  "reason": "Customer returned defective item",
  "notes": "Item had manufacturing defect"
}
```

**Transaction Created:** `RETURN` with `RETURN` reference

#### Record Damage (Stock Loss)
```http
POST /inventory/inventory/damage/:inventoryId
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 3,
  "reason": "Warehouse accident",
  "notes": "3 units damaged during shelf reorganization"
}
```

**Transaction Created:** `DAMAGE` with `MANUAL` reference

#### Transfer Stock Between Warehouses
```http
POST /inventory/transfer-stock
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "fromWarehouseId": "507f1f77bcf86cd799439013",
  "toWarehouseId": "507f1f77bcf86cd799439018",
  "variantId": "507f1f77bcf86cd799439012",
  "quantity": 10,
  "notes": "Rebalancing stock between regions"
}
```

**Flow:**
1. Creates `TRANSFER_OUT` transaction from source warehouse
2. Creates `TRANSFER_IN` transaction to destination warehouse
3. Creates destination inventory if it doesn't exist
4. Updates both warehouse inventories

**Response:**
```json
{
  "transferOut": { /* TRANSFER_OUT transaction */ },
  "transferIn": { /* TRANSFER_IN transaction */ }
}
```

---

### Transaction History & Reports

#### Get Transactions with Filters
```http
GET /inventory/transactions?variantId=507f...&warehouseId=507f...&transactionType=SALE&skip=0&limit=20

Query Parameters:
- inventoryId: Filter by inventory
- variantId: Filter by variant
- warehouseId: Filter by warehouse
- transactionType: PURCHASE|SALE|RETURN|DAMAGE|ADJUSTMENT|TRANSFER_IN|TRANSFER_OUT|STOCK_TAKE|RESERVATION|RELEASE
- referenceType: ORDER|PURCHASE|RETURN|TRANSFER|MANUAL|OTHER
- startDate: ISO date string (2024-01-01)
- endDate: ISO date string (2024-12-31)
```

Response:
```json
{
  "data": [
    {
      "_id": "507f1f77bcf86cd799439020",
      "inventoryId": "507f1f77bcf86cd799439014",
      "productId": "507f1f77bcf86cd799439011",
      "variantId": "507f1f77bcf86cd799439012",
      "warehouseId": "507f1f77bcf86cd799439013",
      "transactionType": "SALE",
      "quantity": -5,
      "previousQuantity": 100,
      "newQuantity": 95,
      "referenceType": "ORDER",
      "referenceId": "ORD-2024-00123",
      "reason": null,
      "notes": "Fulfilled customer order",
      "createdBy": "507f1f77bcf86cd799439001",
      "createdAt": "2024-01-15T14:30:00Z"
    }
  ],
  "total": 45
}
```

#### Get Audit Trail for Inventory
```http
GET /inventory/audit-trail/:inventoryId?skip=0&limit=50
```

Returns complete transaction history for a specific inventory record, sorted newest first.

#### Get Low Stock Report
```http
GET /inventory/reports/low-stock

Response:
[
  {
    "variantId": "507f1f77bcf86cd799439012",
    "productId": "507f1f77bcf86cd799439011",
    "warehouseId": "507f1f77bcf86cd799439013",
    "currentStock": 15,
    "reorderLevel": 20,
    "reorderQuantity": 50,
    "status": "LOW_STOCK"
  },
  {
    "variantId": "507f1f77bcf86cd799439012",
    "productId": "507f1f77bcf86cd799439011",
    "warehouseId": "507f1f77bcf86cd799439018",
    "currentStock": 0,
    "reorderLevel": 20,
    "reorderQuantity": 50,
    "status": "OUT_OF_STOCK"
  }
]
```

---

## Real-World Workflow Example

### Zara Floral Midi Dress - Blue/M across 3 Warehouses

#### Initial State
```
Product: Zara Floral Midi Dress
Variant: ZARA-DRESS-001-BLU-M (Blue, Size Medium)

Warehouse          Initial Stock    Reserved    Available    Status
─────────────────────────────────────────────────────────────────
Chennai            100              0           100         IN_STOCK
Bangalore          50               0           50          IN_STOCK
Mumbai             30               0           30          IN_STOCK
─────────────────────────────────────────────────────────────────
TOTAL              180              0           180
```

#### Workflow Steps

**Step 1: Customer Order (Reserve Stock)**
- Customer places order for 1 dress
- Reserve 1 unit from Chennai warehouse

```
inventory_transactions:
{
  "transactionType": "RESERVATION",
  "referenceType": "ORDER",
  "referenceId": "ORD-2024-00123",
  "quantity": 1,
  "previousQuantity": 0,
  "newQuantity": 1,
  "warehouseId": "Chennai"
}

inventory (Chennai):
{
  "quantity": 100,
  "reservedQuantity": 1,
  "availableQuantity": 99  // 100 - 1
}
```

**Step 2: Pick & Ship**
- Order is picked and shipped

```
inventory_transactions:
{
  "transactionType": "SALE",
  "referenceType": "ORDER",
  "referenceId": "ORD-2024-00123",
  "quantity": -1,
  "previousQuantity": 100,
  "newQuantity": 99,
  "warehouseId": "Chennai"
}

inventory (Chennai):
{
  "quantity": 99,
  "reservedQuantity": 0,
  "availableQuantity": 99  // 99 - 0
}
```

**Step 3: Purchase New Stock**
- Supplier ships 50 new units to Chennai

```
inventory_transactions:
{
  "transactionType": "PURCHASE",
  "referenceType": "PURCHASE",
  "referenceId": "PO-2024-00456",
  "quantity": 50,
  "previousQuantity": 99,
  "newQuantity": 149,
  "warehouseId": "Chennai"
}

inventory (Chennai):
{
  "quantity": 149,
  "reservedQuantity": 0,
  "availableQuantity": 149,
  "status": "IN_STOCK"
}
```

**Step 4: Warehouse Transfer**
- Rebalance: Transfer 20 units from Chennai to Mumbai (Mumbai is low)

```
inventory_transactions (Transfer Out):
{
  "transactionType": "TRANSFER_OUT",
  "referenceType": "TRANSFER",
  "quantity": -20,
  "previousQuantity": 149,
  "newQuantity": 129,
  "warehouseId": "Chennai"
}

inventory_transactions (Transfer In):
{
  "transactionType": "TRANSFER_IN",
  "referenceType": "TRANSFER",
  "quantity": 20,
  "previousQuantity": 30,
  "newQuantity": 50,
  "warehouseId": "Mumbai"
}

inventory (Chennai):
{
  "quantity": 129,
  "availableQuantity": 129
}

inventory (Mumbai):
{
  "quantity": 50,
  "availableQuantity": 50
}
```

**Step 5: Customer Return**
- Customer returns the dress

```
inventory_transactions:
{
  "transactionType": "RETURN",
  "referenceType": "RETURN",
  "referenceId": "RET-2024-00789",
  "quantity": 1,
  "previousQuantity": 99,
  "newQuantity": 100,
  "reason": "Customer return",
  "warehouseId": "Chennai"
}

inventory (Chennai):
{
  "quantity": 100,
  "reservedQuantity": 0,
  "availableQuantity": 100
}
```

**Step 6: Damage During Storage**
- Quality check finds 2 damaged units in Bangalore

```
inventory_transactions:
{
  "transactionType": "DAMAGE",
  "referenceType": "MANUAL",
  "quantity": -2,
  "previousQuantity": 50,
  "newQuantity": 48,
  "reason": "Warehouse storage damage",
  "warehouseId": "Bangalore"
}

inventory (Bangalore):
{
  "quantity": 48,
  "availableQuantity": 48,
  "status": "IN_STOCK"
}
```

**Step 7: Inventory Count Adjustment**
- Physical count shows 3 extra units in Mumbai (data entry error)

```
inventory_transactions:
{
  "transactionType": "ADJUSTMENT",
  "referenceType": "MANUAL",
  "quantity": 3,
  "previousQuantity": 50,
  "newQuantity": 53,
  "reason": "Physical count variance correction",
  "warehouseId": "Mumbai"
}

inventory (Mumbai):
{
  "quantity": 53,
  "availableQuantity": 53
}
```

#### Final State
```
Warehouse          Final Stock    Reserved    Available    Status
─────────────────────────────────────────────────────────────────
Chennai            100            0           100         IN_STOCK
Bangalore          48             0           48          IN_STOCK
Mumbai             53             0           53          IN_STOCK
─────────────────────────────────────────────────────────────────
TOTAL              201            0           201
```

#### Complete Audit Trail (in reverse chronological order)
```
1. ADJUSTMENT    -  Mumbai  : 50 → 53 (Physical count correction)
2. DAMAGE        -  Bangalore: 50 → 48 (Storage damage)
3. RETURN        -  Chennai  : 99 → 100 (Customer return)
4. TRANSFER_IN   -  Mumbai  : 30 → 50 (From Chennai)
5. TRANSFER_OUT  -  Chennai  : 149 → 129 (To Mumbai)
6. PURCHASE      -  Chennai  : 99 → 149 (Supplier shipment)
7. SALE          -  Chennai  : 100 → 99 (Order fulfilled)
8. RESERVATION   -  Chennai  : 0 → 1 (Order reserved)
```

---

## Database Indexes Summary

| Collection | Indexes | Type | Purpose |
|-----------|---------|------|---------|
| **warehouses** | code | UNIQUE | Prevent duplicate warehouse codes |
| | city | Single | Filter by city |
| | state | Single | Filter by state |
| | status | Single | Filter active/inactive |
| **inventory** | (variantId, warehouseId) | UNIQUE | Ensure one record per variant per warehouse |
| | variantId | Single | Lookup variant's stock across warehouses |
| | warehouseId | Single | Lookup warehouse's stock for all variants |
| | productId | Single | Lookup product's stock distribution |
| | status | Single | Find low/out of stock items |
| | lastStockUpdatedAt | Single | Track recent changes |
| **inventory_transactions** | inventoryId | Single | Audit trail for specific inventory |
| | variantId | Single | All transactions for a variant |
| | warehouseId | Single | All transactions for a warehouse |
| | transactionType | Single | Filter by operation type |
| | referenceType | Single | Filter by reference type |
| | referenceId | Single | Link to related orders/POs |
| | createdAt (DESC) | Single | Recent transactions first |
| | (variantId, warehouseId) | Compound | Variant-warehouse audit trail |

---

## Key Design Decisions

### 1. Immutable Audit Trail
- `inventory_transactions` records are **never deleted or modified**
- Corrections create new `ADJUSTMENT` transactions
- Provides complete stock movement history for compliance and debugging

### 2. Calculated Available Quantity
- `availableQuantity = quantity - reservedQuantity` (always calculated)
- Maintained automatically by service layer
- Prevents reservation over-allocation

### 3. Reserved vs Available Stock
- **Reserved:** Stock committed to orders but not yet shipped
- **Available:** Stock that can be sold to new orders
- Allows parallel order processing without race conditions

### 4. Automatic Status Management
- Status changes based on `availableQuantity` vs `reorderLevel`
- `OUT_OF_STOCK` if available = 0
- `LOW_STOCK` if available ≤ reorderLevel
- `IN_STOCK` if available > reorderLevel
- `INACTIVE` if manually set

### 5. Warehouse Transfer Safety
- Validates source warehouse has sufficient available stock
- Creates destination inventory if needed
- Creates TWO transactions: TRANSFER_OUT and TRANSFER_IN for audit

### 6. Multi-warehouse Stock Queries
- `getTotalStockByVariant()` - Sum across all warehouses
- `getTotalAvailableStockByVariant()` - Sum available across warehouses
- `getWarehouseStockForVariant()` - Per-warehouse breakdown
- Enables inventory rebalancing decisions

---

## Service Layer Methods

### WarehouseService
- `createWarehouse()` - Register new warehouse
- `getAllWarehouses()` - List with pagination
- `getWarehouseById()` - Get by ID
- `getWarehouseByCode()` - Get by unique code
- `getWarehousesByCity()` - Filter by location
- `getWarehousesByState()` - Filter by state
- `getActiveWarehouses()` - Get operational warehouses
- `updateWarehouse()` - Update warehouse details
- `deleteWarehouse()` - Soft delete (archive)
- `getWarehouseCount()` - Total warehouse count

### InventoryService
- `createInventory()` - Initialize stock record
- `getInventoryById()` - Get by ID
- `getInventoryByVariantAndWarehouse()` - Get specific SKU-warehouse combination
- `getInventoriesByVariant()` - All warehouses for a variant
- `getInventoriesByWarehouse()` - All variants in a warehouse
- `getInventoriesByProduct()` - All locations for a product
- `getLowStockInventories()` - Report on reorder alerts
- `getOutOfStockInventories()` - Report on stockouts
- `getTotalStockByVariant()` - Aggregate quantity across warehouses
- `getTotalAvailableStockByVariant()` - Aggregate available quantity
- `getWarehouseStockForVariant()` - Distribution breakdown
- `updateInventory()` - Update quantities/thresholds
- `deleteInventory()` - Archive stock record

### InventoryTransactionService
- `recordPurchase()` - Inbound stock
- `recordSale()` - Outbound stock with validation
- `recordReturn()` - Customer returns
- `recordDamage()` - Loss events
- `recordAdjustment()` - Manual corrections
- `transferStock()` - Inter-warehouse transfers
- `reserveStock()` - Reserve for orders
- `releaseReservation()` - Cancel reservation
- `getTransactions()` - Query with filters
- `getInventoryAuditTrail()` - Complete history for inventory
- `getLowStockReport()` - Reorder alerts

---

## Error Handling

All operations validate business rules:

| Error | Condition | HTTP Status |
|-------|-----------|------------|
| Duplicate Inventory | Variant-warehouse combination already exists | 400 |
| Not Found | Inventory/warehouse/transaction doesn't exist | 404 |
| Insufficient Stock | Available quantity < requested quantity for sale | 400 |
| Over-reserve | Cannot reserve more than available | 400 |
| Negative Adjustment | Adjustment would create negative quantity | 400 |
| Duplicate Code | Warehouse code already in use | 400 |

---

## Usage Examples

### Basic Workflow

**1. Setup Warehouse**
```bash
curl -X POST http://localhost:3000/inventory/warehouses \
  -H "Authorization: Bearer jwt_token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Chennai Central",
    "code": "CHE-001",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "addressLine1": "123 Industrial St"
  }'
```

**2. Create Inventory Record**
```bash
curl -X POST http://localhost:3000/inventory \
  -H "Authorization: Bearer jwt_token" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "507f1f77bcf86cd799439011",
    "variantId": "507f1f77bcf86cd799439012",
    "warehouseId": "507f1f77bcf86cd799439013",
    "quantity": 100,
    "reorderLevel": 20,
    "reorderQuantity": 50
  }'
```

**3. Record Inbound Stock (Purchase)**
```bash
curl -X POST http://localhost:3000/inventory/inventory/purchase/507f1f77bcf86cd799439014 \
  -H "Authorization: Bearer jwt_token" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 50,
    "purchaseOrderId": "PO-2024-00456",
    "notes": "Received goods"
  }'
```

**4. Reserve for Order**
```bash
curl -X POST http://localhost:3000/inventory/inventory/507f1f77bcf86cd799439014/reserve \
  -H "Authorization: Bearer jwt_token" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 5,
    "reason": "ORD-2024-00123",
    "notes": "Order reserved"
  }'
```

**5. Record Sale**
```bash
curl -X POST http://localhost:3000/inventory/inventory/sale/507f1f77bcf86cd799439014 \
  -H "Authorization: Bearer jwt_token" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 5,
    "orderId": "ORD-2024-00123",
    "notes": "Order shipped"
  }'
```

**6. Check Audit Trail**
```bash
curl -X GET "http://localhost:3000/inventory/audit-trail/507f1f77bcf86cd799439014?limit=20" \
  -H "Authorization: Bearer jwt_token"
```

---

## Testing Recommendations

### Unit Tests
- Service layer methods (calculate available quantity, status updates)
- Transaction creation and inventory updates
- Error scenarios (insufficient stock, duplicate codes, etc.)

### Integration Tests
- Complete workflows (purchase → reserve → sale → audit trail)
- Multi-warehouse transfers
- Concurrent reservation handling
- Status transitions

### Load Tests
- Aggregate queries (getTotalStockByVariant)
- Transaction history retrieval
- Bulk operations (import, rebalancing)

---

## Performance Considerations

1. **Indexes:** All queries should hit compound or single-field indexes
2. **Aggregation:** Use MongoDB `$group` for sum operations across warehouses
3. **Pagination:** Always paginate transaction history (can grow large)
4. **Caching:** Cache `getActiveWarehouses()` as it changes rarely
5. **Bulk Operations:** Implement batch endpoints for:
   - Bulk inventory creation
   - Bulk transfers
   - Bulk adjustments

---

## Version History

- **v1.0.0** (2024-01-15) - Initial implementation with 3 collections, 20+ endpoints, 40+ service methods

