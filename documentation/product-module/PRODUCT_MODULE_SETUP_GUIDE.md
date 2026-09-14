# 🚀 Product Module - Setup Guide

## Prerequisites

Before setting up the Product Module, ensure you have:

- Node.js 18+ installed
- MongoDB 4.4+ running locally or accessible via connection string
- npm or yarn package manager
- TypeScript knowledge (basic)
- REST API client (Postman, Insomnia, or VS Code REST Client)

---

## Installation Steps

### 1. Verify NestJS Project Setup

The project should already be scaffolded. If not, create it:

```bash
# Using Nest CLI
npx @nestjs/cli@latest new your-project-name
cd your-project-name
```

### 2. Install Dependencies

```bash
# Install all dependencies
npm install

# Or with yarn
yarn install
```

### 3. MongoDB Configuration

#### Local MongoDB Setup
```bash
# Install MongoDB locally (if not already installed)
# Windows: Download from https://www.mongodb.com/try/download/community
# macOS: brew install mongodb-community
# Linux: apt-get install mongodb

# Start MongoDB service
# Windows: net start MongoDB (or use MongoDB Compass)
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Verify MongoDB is running
mongosh
# Should connect successfully
```

#### MongoDB Connection String
- **Local**: `mongodb://localhost:27017/ecommerce`
- **Atlas (Cloud)**: `mongodb+srv://user:password@cluster.mongodb.net/ecommerce`

### 4. Environment Variables

Create a `.env` file in the project root:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/ecommerce
DB_NAME=ecommerce

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRATION=24h

# Email (Optional)
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_email_password

# API
API_VERSION=v1
API_PREFIX=api

# Logging
LOG_LEVEL=debug
```

### 5. Database Setup

#### Create Collections
```bash
# Connect to MongoDB
mongosh

# Switch to your database
use ecommerce

# Create collections (optional - MongoDB will auto-create)
db.createCollection("products")
db.createCollection("categories")
db.createCollection("brands")
db.createCollection("variants")
db.createCollection("attributes")
db.createCollection("images")
```

#### Create Indexes
```javascript
// Products indexes
db.products.createIndex({ "sku": 1 }, { unique: true })
db.products.createIndex({ "name": "text" })
db.products.createIndex({ "category": 1 })
db.products.createIndex({ "brand": 1 })
db.products.createIndex({ "createdAt": -1 })

// Categories index
db.categories.createIndex({ "slug": 1 }, { unique: true })

// Brands index
db.brands.createIndex({ "code": 1 }, { unique: true })

// Variants index
db.variants.createIndex({ "sku": 1 }, { unique: true })
db.variants.createIndex({ "productId": 1 })

// Images index
db.images.createIndex({ "productId": 1 })

// Attributes index
db.attributes.createIndex({ "productId": 1 })
```

---

## Configuration

### 1. Module Import

Add ProductModule to `app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductModule } from './modules/products/product.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce'),
    ProductModule,
    // ... other modules
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

### 2. Database Connection

The connection is configured in:
- `src/modules/products/schemas/product.schema.ts`
- `src/modules/products/product.module.ts`

Verify connection in `src/main.ts`:

```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Optional: Test database connection
  const db = app.get(MongooseConnection);
  console.log('Database connected:', db.connection.db.databaseName);
  
  await app.listen(process.env.PORT || 3000);
}

bootstrap();
```

### 3. Mongoose Configuration

```typescript
// In product.module.ts
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Product', schema: ProductSchema },
      { name: 'Category', schema: CategorySchema },
      { name: 'Brand', schema: BrandSchema },
      { name: 'Variant', schema: VariantSchema },
      { name: 'Attribute', schema: AttributeSchema },
      { name: 'Image', schema: ImageSchema },
    ]),
  ],
})
export class ProductModule {}
```

---

## Running the Application

### Development Mode

```bash
# Start development server with auto-reload
npm run start:dev

# Expected output:
# [Nest] 12345  - 01/15/2025, 10:30:00 AM     LOG [NestFactory] Starting Nest application...
# [Nest] 12345  - 01/15/2025, 10:30:02 AM     LOG [InstanceLoader] MongooseModule dependencies initialized
# [Nest] 12345  - 01/15/2025, 10:30:02 AM     LOG [InstanceLoader] ProductModule dependencies initialized
# [Nest] 12345  - 01/15/2025, 10:30:02 AM     LOG [NestApplication] Nest application successfully started
# Server listening on port 3000
```

### Production Mode

```bash
# Build the project
npm run build

# Start production server
npm start

# Or with PM2
pm2 start dist/main.js --name "product-api"
```

---

## Verification

### 1. Health Check

```bash
curl http://localhost:3000/api/health

# Expected response:
# {
#   "status": "ok",
#   "timestamp": "2025-01-15T10:30:00Z"
# }
```

### 2. Database Connection Test

```bash
# Check MongoDB is connected
mongosh
use ecommerce
db.stats()
```

### 3. API Test

```bash
# Test endpoint (no auth required)
curl http://localhost:3000/api/products

# Expected response:
# {
#   "success": true,
#   "data": [],
#   "meta": { "total": 0, "page": 1, "limit": 10 }
# }
```

### 4. Create Test Category

```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Electronics",
    "slug": "electronics",
    "description": "Electronic products"
  }'
```

---

## Troubleshooting

### MongoDB Connection Issues

**Problem**: `Error: connect ECONNREFUSED`

**Solutions**:
1. Verify MongoDB is running:
   ```bash
   mongosh
   ```

2. Check connection string in `.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/ecommerce
   ```

3. Ensure MongoDB port (27017) is accessible

4. For Atlas connection, verify:
   - IP whitelist includes your current IP
   - Username and password are correct
   - Database name exists

### Port Already in Use

**Problem**: `Error: listen EADDRINUSE :::3000`

**Solution**:
```bash
# Kill process using port 3000
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :3000
kill -9 <PID>
```

### Module Not Found

**Problem**: `Cannot find module 'src/modules/products/product.module'`

**Solution**:
1. Verify file exists: `src/modules/products/product.module.ts`
2. Check import path matches file location
3. Rebuild project: `npm run build`

### Build Errors

**Problem**: `error TS2307: Cannot find module`

**Solution**:
```bash
# Clear build cache
rm -rf dist

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

---

## File Locations

| File | Path |
|------|------|
| Product Schema | `src/modules/products/schemas/product.schema.ts` |
| Product Controller | `src/modules/products/product.controller.ts` |
| Product Service | `src/modules/products/product.service.ts` |
| Product Module | `src/modules/products/product.module.ts` |
| DTOs | `src/modules/products/dto/` |
| Environment | `.env` |

---

## Testing Setup

### 1. Unit Tests

```bash
# Run all tests
npm run test

# Run tests for products module
npm test -- --testPathPattern=products

# Run with coverage
npm run test:cov
```

### 2. E2E Tests

```bash
# Run E2E tests
npm run test:e2e

# Run specific test
npm run test:e2e -- --testNamePattern=products
```

### 3. Test Database

Create `.env.test`:
```env
MONGODB_URI=mongodb://localhost:27017/ecommerce_test
NODE_ENV=test
```

---

## Development Workflow

### 1. Start Development Server

```bash
npm run start:dev
```

### 2. Create Test Data

```bash
# Create category
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"name":"Electronics","slug":"electronics"}'

# Create brand
curl -X POST http://localhost:3000/api/brands \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"name":"Samsung","code":"samsung"}'

# Create product
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "name":"Galaxy S21",
    "sku":"SAM-GS21-001",
    "price":999,
    "stock":50,
    "categoryId":"...",
    "brandId":"..."
  }'
```

### 3. Test Endpoints

Use Postman or VS Code REST Client:

```rest
### List Products
GET http://localhost:3000/api/products
Authorization: Bearer YOUR_JWT_TOKEN

### Get Product
GET http://localhost:3000/api/products/:id
Authorization: Bearer YOUR_JWT_TOKEN

### Create Product
POST http://localhost:3000/api/products
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Product Name",
  "sku": "SKU-001",
  "price": 99.99,
  "stock": 50
}
```

---

## Performance Optimization

### 1. Indexing

Already configured indexes:
- Product SKU (unique)
- Product name (text search)
- Category reference
- Brand reference
- Created date (for sorting)

### 2. Caching

Enable Redis caching (optional):

```typescript
// In product.service.ts
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [CacheModule.register()],
})
export class ProductModule {}
```

### 3. Pagination

Default pagination:
- Page size: 10 items
- Max page size: 100 items
- Page number: starts at 1

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure MongoDB
3. ✅ Set up environment variables
4. ✅ Start development server
5. ✅ Verify API endpoints
6. ✅ Create test data
7. ✅ Run tests
8. ✅ Deploy to production

---

## Additional Resources

- **API Documentation**: See `PRODUCT_MODULE_API_DOCUMENTATION.md`
- **Architecture Guide**: See `PRODUCT_MODULE_ARCHITECTURE.md`
- **Examples**: See `PRODUCT_MODULE_EXAMPLE_WORKFLOW.md`
- **File Manifest**: See `PRODUCT_MODULE_FILE_MANIFEST.md`
- **NestJS Docs**: https://docs.nestjs.com
- **MongoDB Docs**: https://docs.mongodb.com

---

*Last Updated: September 14, 2026*  
*Version: 1.0.0*  
*Status: ✅ Setup Complete*
