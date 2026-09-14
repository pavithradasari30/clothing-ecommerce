# 📦 Product Module - Example Workflows

## Real-World Examples

This document provides practical examples of common workflows using the Product Module API.

---

## Example 1: Create a New Product

### Step 1: Authenticate

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439001",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

### Step 2: Get Category & Brand IDs

```bash
GET /api/categories
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Electronics"
    }
  ]
}
```

```bash
GET /api/brands
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "AudioPro"
    }
  ]
}
```

### Step 3: Create the Product

```bash
POST /api/products
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "name": "Wireless Earbuds Pro",
  "description": "Premium wireless earbuds with noise cancellation",
  "sku": "EARBUDS-PRO-001",
  "price": 199.99,
  "categoryId": "507f1f77bcf86cd799439012",
  "brandId": "507f1f77bcf86cd799439013",
  "stock": 100,
  "images": [
    {
      "url": "https://cdn.example.com/earbuds-pro-1.jpg",
      "alt": "Front view",
      "isDefault": true
    },
    {
      "url": "https://cdn.example.com/earbuds-pro-2.jpg",
      "alt": "Side view",
      "isDefault": false
    }
  ],
  "isActive": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439100",
    "name": "Wireless Earbuds Pro",
    "sku": "EARBUDS-PRO-001",
    "price": 199.99,
    "stock": 100,
    "createdAt": "2024-01-20T10:30:00Z"
  }
}
```

---

## Example 2: Add Product Variants

### Scenario: Black and White color variants

```bash
POST /api/products/507f1f77bcf86cd799439100/variants
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "color": "Black",
  "size": "OneSize",
  "sku": "EARBUDS-PRO-001-BLK",
  "price": 199.99,
  "stock": 50
}
```

**Response:**
```json
{
  "success": true,
  "message": "Variant added successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439101",
    "productId": "507f1f77bcf86cd799439100",
    "color": "Black",
    "sku": "EARBUDS-PRO-001-BLK",
    "price": 199.99,
    "stock": 50,
    "createdAt": "2024-01-20T10:31:00Z"
  }
}
```

```bash
POST /api/products/507f1f77bcf86cd799439100/variants
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "color": "White",
  "size": "OneSize",
  "sku": "EARBUDS-PRO-001-WHT",
  "price": 199.99,
  "stock": 50
}
```

---

## Example 3: Add Product Attributes

### Scenario: Color and Battery Life attributes

```bash
POST /api/products/507f1f77bcf86cd799439100/attributes
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "name": "Color",
  "value": "Black",
  "type": "dropdown"
}
```

```bash
POST /api/products/507f1f77bcf86cd799439100/attributes
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "name": "Battery Life",
  "value": "8 hours",
  "type": "text"
}
```

---

## Example 4: Search & Filter Products

### Find all wireless earbuds under $300

```bash
GET /api/products/search?q=wireless+earbuds&maxPrice=300&limit=20
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439100",
      "name": "Wireless Earbuds Pro",
      "price": 199.99,
      "image": "https://cdn.example.com/earbuds-pro-1.jpg"
    }
  ]
}
```

### Filter by category and price

```bash
GET /api/products?categoryId=507f1f77bcf86cd799439012&minPrice=100&maxPrice=300&sort=price&order=asc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Example 5: Update Product Price

### Scenario: Price promotion

```bash
PUT /api/products/507f1f77bcf86cd799439100
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "price": 149.99,
  "description": "Wireless Earbuds Pro - Now on sale!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439100",
    "name": "Wireless Earbuds Pro",
    "price": 149.99,
    "updatedAt": "2024-01-20T11:00:00Z"
  }
}
```

---

## Example 6: Get Product with Full Details

```bash
GET /api/products/507f1f77bcf86cd799439100
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439100",
    "name": "Wireless Earbuds Pro",
    "description": "Premium wireless earbuds with noise cancellation",
    "sku": "EARBUDS-PRO-001",
    "price": 149.99,
    "category": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Electronics"
    },
    "brand": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "AudioPro"
    },
    "variants": [
      {
        "_id": "507f1f77bcf86cd799439101",
        "color": "Black",
        "sku": "EARBUDS-PRO-001-BLK",
        "price": 149.99,
        "stock": 50
      },
      {
        "_id": "507f1f77bcf86cd799439102",
        "color": "White",
        "sku": "EARBUDS-PRO-001-WHT",
        "price": 149.99,
        "stock": 50
      }
    ],
    "images": [
      {
        "url": "https://cdn.example.com/earbuds-pro-1.jpg",
        "alt": "Front view",
        "isDefault": true
      }
    ],
    "attributes": [
      {
        "name": "Color",
        "value": "Black"
      },
      {
        "name": "Battery Life",
        "value": "8 hours"
      }
    ],
    "stock": 100,
    "rating": 4.5,
    "reviews": 150,
    "isActive": true,
    "createdAt": "2024-01-20T10:30:00Z",
    "updatedAt": "2024-01-20T11:00:00Z"
  }
}
```

---

## Example 7: Paginated Product List

### Get page 1 with 10 products per page

```bash
GET /api/products?page=1&limit=10&sort=rating&order=desc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439100",
      "name": "Wireless Earbuds Pro",
      "price": 149.99,
      "rating": 4.8,
      "stock": 100
    }
    // ... 9 more products
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 250,
    "pages": 25
  }
}
```

---

## Example 8: Complete Product Workflow

### Full lifecycle of a product

```
1. Create Category (if needed)
   ↓
2. Create Brand (if needed)
   ↓
3. Create Product
   ↓
4. Add Product Variants (colors, sizes)
   ↓
5. Add Product Attributes (specs)
   ↓
6. Add Product Images
   ↓
7. Set Active Status
   ↓
8. View Product Details
   ↓
9. Update Product (price, description)
   ↓
10. Archive/Delete when needed
```

---

## Best Practices in these Examples

✅ **Always authenticate** before making requests  
✅ **Validate response codes** (200, 201, 400, 401, etc.)  
✅ **Check for errors** in response body  
✅ **Use proper HTTP methods** (GET, POST, PUT, DELETE)  
✅ **Include all required fields** when creating  
✅ **Handle paginated responses** with limit and page  
✅ **Use filters effectively** to reduce data  
✅ **Cache product data** to improve performance  

---

*Last Updated: September 14, 2026*
