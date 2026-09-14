# 📦 Product Module - Architecture & Design

## System Architecture

### Module Structure

```
product-module/
├── controllers/
│   └── products.controller.ts
├── services/
│   └── products.service.ts
├── schemas/
│   ├── product.schema.ts
│   ├── category.schema.ts
│   ├── brand.schema.ts
│   ├── product-variant.schema.ts
│   ├── product-attribute.schema.ts
│   └── product-image.schema.ts
├── dto/
│   ├── create-product.dto.ts
│   ├── update-product.dto.ts
│   ├── create-category.dto.ts
│   └── create-brand.dto.ts
└── products.module.ts
```

---

## Data Flow Architecture

### Create Product Flow

```
Client Request
    ↓
ProductsController.create()
    ↓
Input Validation (DTO)
    ↓
ProductsService.create()
    ↓
Product Schema Validation
    ↓
MongoDB Save
    ↓
Return Response
    ↓
Client Response
```

---

## Database Schema Relationships

### Entity Relationship Diagram

```
┌─────────────────┐
│    Product      │
├─────────────────┤
│ _id (PK)        │
│ name            │
│ sku (unique)    │
│ price           │
│ stock           │
│ categoryId (FK) │──→ Category
│ brandId (FK)    │──→ Brand
└─────────────────┘
        ↓
        ├─→ Variants (1:M)
        ├─→ Attributes (1:M)
        └─→ Images (1:M)
```

---

## Module Dependencies

```
ProductsModule
    ├─→ MongooseModule (Products, Categories, Brands, Variants, Attributes, Images)
    ├─→ ConfigModule (environment variables)
    ├─→ Passport (authentication)
    └─→ Class-Validator (input validation)
```

---

## API Endpoint Architecture

### Endpoint Hierarchy

```
/api/products/
├── GET      /              (List all products)
├── POST     /              (Create product) - Admin
├── GET      /:id           (Get product details)
├── PUT      /:id           (Update product) - Admin
├── DELETE   /:id           (Delete product) - Admin
├── GET      /search        (Search products)
├── POST     /:id/variants  (Add variant) - Admin
└── POST     /:id/attributes (Add attribute) - Admin

/api/categories/
├── GET      /              (List categories)
├── POST     /              (Create category) - Admin
└── PUT      /:id           (Update category) - Admin

/api/brands/
├── GET      /              (List brands)
├── POST     /              (Create brand) - Admin
└── PUT      /:id           (Update brand) - Admin
```

---

## Authentication & Authorization

### Guard Chain

```
Request
    ↓
JwtAuthGuard (verify token)
    ↓
Token valid?
├─→ Yes: Extract user data
├─→ No: Return 401 Unauthorized
    ↓
Check user role
├─→ Admin: Allow all operations
├─→ User: Allow GET only
└─→ Guest: Return 403 Forbidden
```

---

## Error Handling Architecture

```
Try-Catch Block
    ↓
Error occurs?
├─→ Validation Error → 400 Bad Request
├─→ Duplicate SKU → 409 Conflict
├─→ Not Found → 404 Not Found
├─→ Unauthorized → 401 Unauthorized
├─→ Forbidden → 403 Forbidden
└─→ Server Error → 500 Internal Error
    ↓
Log Error
    ↓
Return Error Response
    ↓
Client receives error
```

---

## Caching Architecture

### Cache Strategy

```
Request for Product
    ↓
Check Cache
├─→ Hit: Return cached data (fast)
└─→ Miss: Query database
         ↓
      Process data
         ↓
      Store in cache
         ↓
      Return to client
```

### Cache Invalidation

- Cache TTL: 1 hour
- Invalidate on: Create, Update, Delete
- Invalidate scope: Specific product + product list

---

## Search & Filter Architecture

### Search Flow

```
Search Query
    ↓
Parse Query Parameters
    ↓
Build MongoDB Query
├─→ Text search on name, description
├─→ Price range filter
├─→ Category filter
├─→ Brand filter
├─→ Rating filter
└─→ Stock availability filter
    ↓
Apply Sorting
    ↓
Apply Pagination
    ↓
Execute Query
    ↓
Return Results with Pagination
```

---

## Performance Optimization

### Database Indexes

```
Products Collection:
├─ Index on "sku" (unique)
├─ Index on "name" (text search)
├─ Index on "categoryId"
├─ Index on "brandId"
├─ Index on "price"
├─ Index on "rating"
└─ Compound index on (categoryId, price, rating)
```

### Query Optimization

1. **Pagination**: Limit results per page (10-100)
2. **Projection**: Select only needed fields
3. **Indexes**: Use database indexes for common queries
4. **Aggregation**: Use MongoDB aggregation for complex queries
5. **Caching**: Cache frequently accessed data

---

## Scalability Considerations

### Horizontal Scaling

```
Load Balancer
    ↓
    ├─→ Server 1 (read products)
    ├─→ Server 2 (read products)
    ├─→ Server 3 (admin operations)
    ↓
Shared MongoDB
```

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Increase database resources
- Optimize queries and indexes
- Implement caching layer

---

## Concurrency Handling

### Update Conflicts

```
User A updates product
    ↓
User B updates same product
    ↓
Last-write-wins strategy
    ↓
User B's update overwrites User A's update
    ↓
Log both updates for audit trail
```

---

## Transaction Flow

### Product Creation Transaction

1. Validate input data
2. Check SKU uniqueness
3. Create product document
4. Create default variant (optional)
5. Create default images (optional)
6. Save to database
7. Return created product
8. Update cache

---

## Integration Points

### With Other Modules

```
Products
    ├─→ Cart Module (add product to cart)
    ├─→ Orders Module (order contains products)
    ├─→ Inventory Module (check stock)
    ├─→ Wishlist Module (add to wishlist)
    └─→ Email Module (product notifications)
```

---

## Monitoring & Logging

### Logged Events

- Product creation
- Product updates
- Product deletion
- Search queries
- Filter operations
- Error occurrences

### Metrics to Monitor

- Total products
- Search performance
- API response time
- Cache hit rate
- Error rate
- Active users

---

## Security Architecture

### Input Validation

```
Client Data
    ↓
DTO Validation (class-validator)
    ├─→ Check data types
    ├─→ Check data length
    ├─→ Check required fields
    └─→ Sanitize input
    ↓
Proceed to business logic
```

### Data Protection

- Encrypt sensitive data (passwords not applicable here)
- Validate all inputs
- Prevent SQL injection (N/A for MongoDB)
- Validate authorization on every request
- Rate limiting on endpoints

---

## Deployment Architecture

### Production Environment

```
┌────────────────────────────────┐
│        Client Browser           │
└──────────┬─────────────────────┘
           ↓
┌────────────────────────────────┐
│      API Gateway / Proxy       │
└──────────┬─────────────────────┘
           ↓
┌────────────────────────────────┐
│    Load Balancer (Nginx)       │
└──────────┬─────────────────────┘
           ↓
┌────────────────────────────────┐
│  ┌─────────┬─────────┬───────┐ │
│  │ Server1 │ Server2 │Server3 │ │
│  └────┬────┴────┬────┴───┬───┘ │
└───────┼─────────┼────────┼──────┘
        ↓
┌────────────────────────────────┐
│   MongoDB Replica Set          │
│  (Primary + Secondaries)       │
└────────────────────────────────┘
```

---

## Version Management

### API Versioning Strategy

- Current version: v1
- Endpoint: `/api/v1/products`
- Backwards compatibility maintained
- Deprecation notice on major changes

---

*Last Updated: September 14, 2026*
