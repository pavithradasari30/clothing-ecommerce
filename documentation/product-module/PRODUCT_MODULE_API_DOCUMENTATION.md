# 📦 Product Module - Complete API Documentation

## Overview

The Product Module provides comprehensive REST APIs for managing products, categories, brands, variants, and attributes in the e-commerce system.

---

## Table of Contents

1. [Base URL & Authentication](#base-url--authentication)
2. [Products API](#products-api)
3. [Categories API](#categories-api)
4. [Brands API](#brands-api)
5. [Variants API](#variants-api)
6. [Attributes API](#attributes-api)
7. [Search & Filters](#search--filters)
8. [Error Handling](#error-handling)
9. [Rate Limiting](#rate-limiting)
10. [Examples](#examples)

---

## Base URL & Authentication

```
Base URL: http://localhost:3000/api
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Header
```bash
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Products API

### 1. Get All Products

**Endpoint:** `GET /api/products`

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 10, max: 100) |
| sort | string | Sort field (name, price, rating) |
| order | string | Sort order (asc, desc) |
| categoryId | string | Filter by category ID |
| brandId | string | Filter by brand ID |
| minPrice | number | Minimum price |
| maxPrice | number | Maximum price |
| rating | number | Minimum rating (1-5) |
| inStock | boolean | Only in-stock items |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Premium Headphones",
      "description": "High-quality wireless headphones",
      "sku": "HEAD-001",
      "price": 299.99,
      "category": "507f1f77bcf86cd799439012",
      "brand": "507f1f77bcf86cd799439013",
      "images": [
        {
          "url": "https://example.com/image1.jpg",
          "alt": "Front view",
          "isDefault": true
        }
      ],
      "stock": 50,
      "rating": 4.5,
      "reviews": 120,
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-20T15:45:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 250,
    "pages": 25
  }
}
```

**Status Codes:**
- `200` - Success
- `400` - Invalid parameters
- `401` - Unauthorized
- `500` - Server error

---

### 2. Get Product by ID

**Endpoint:** `GET /api/products/:id`

**Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Product ID (required) |

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Premium Headphones",
    "description": "High-quality wireless headphones with noise cancellation",
    "sku": "HEAD-001",
    "price": 299.99,
    "category": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Electronics",
      "slug": "electronics"
    },
    "brand": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "AudioPro",
      "code": "AUDIOPRO"
    },
    "variants": [
      {
        "_id": "507f1f77bcf86cd799439014",
        "color": "Black",
        "size": "OneSize",
        "sku": "HEAD-001-BLK",
        "price": 299.99,
        "stock": 30
      }
    ],
    "images": [
      {
        "url": "https://example.com/image1.jpg",
        "alt": "Front view",
        "isDefault": true
      }
    ],
    "attributes": [
      {
        "_id": "507f1f77bcf86cd799439015",
        "name": "Color",
        "value": "Black"
      }
    ],
    "stock": 50,
    "rating": 4.5,
    "reviews": 120,
    "isActive": true
  }
}
```

---

### 3. Create Product

**Endpoint:** `POST /api/products`

**Authentication:** Required (Admin only)

**Request Body:**
```json
{
  "name": "Premium Headphones",
  "description": "High-quality wireless headphones",
  "sku": "HEAD-001",
  "price": 299.99,
  "categoryId": "507f1f77bcf86cd799439012",
  "brandId": "507f1f77bcf86cd799439013",
  "stock": 50,
  "images": [
    {
      "url": "https://example.com/image1.jpg",
      "alt": "Front view",
      "isDefault": true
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
    "_id": "507f1f77bcf86cd799439011",
    "name": "Premium Headphones",
    "sku": "HEAD-001",
    "price": 299.99,
    "stock": 50,
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

**Status Codes:**
- `201` - Created
- `400` - Invalid data
- `401` - Unauthorized
- `403` - Forbidden
- `409` - Duplicate SKU

---

### 4. Update Product

**Endpoint:** `PUT /api/products/:id`

**Authentication:** Required (Admin only)

**Request Body:** (all fields optional)
```json
{
  "name": "Premium Headphones v2",
  "description": "Updated description",
  "price": 349.99,
  "stock": 40,
  "isActive": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Premium Headphones v2",
    "price": 349.99,
    "updatedAt": "2024-01-20T15:45:00Z"
  }
}
```

---

### 5. Delete Product

**Endpoint:** `DELETE /api/products/:id`

**Authentication:** Required (Admin only)

**Response:**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

### 6. Search Products

**Endpoint:** `GET /api/products/search`

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| q | string | Search query (required) |
| limit | number | Max results (default: 10) |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Premium Headphones",
      "price": 299.99,
      "image": "https://example.com/image1.jpg"
    }
  ]
}
```

---

## Categories API

### 1. Get All Categories

**Endpoint:** `GET /api/categories`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Electronics",
      "slug": "electronics",
      "description": "Electronic devices and accessories",
      "image": "https://example.com/electronics.jpg",
      "parentId": null,
      "isActive": true
    }
  ]
}
```

### 2. Create Category

**Endpoint:** `POST /api/categories`

**Authentication:** Required (Admin only)

**Request Body:**
```json
{
  "name": "Electronics",
  "slug": "electronics",
  "description": "Electronic devices",
  "image": "https://example.com/electronics.jpg",
  "parentId": null
}
```

---

## Brands API

### 1. Get All Brands

**Endpoint:** `GET /api/brands`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "AudioPro",
      "code": "AUDIOPRO",
      "logo": "https://example.com/audiopro.jpg",
      "isActive": true
    }
  ]
}
```

### 2. Create Brand

**Endpoint:** `POST /api/brands`

**Authentication:** Required (Admin only)

**Request Body:**
```json
{
  "name": "AudioPro",
  "code": "AUDIOPRO",
  "logo": "https://example.com/audiopro.jpg"
}
```

---

## Variants API

### 1. Add Product Variant

**Endpoint:** `POST /api/products/:productId/variants`

**Authentication:** Required (Admin only)

**Request Body:**
```json
{
  "color": "Black",
  "size": "OneSize",
  "sku": "HEAD-001-BLK",
  "price": 299.99,
  "stock": 30
}
```

**Response:**
```json
{
  "success": true,
  "message": "Variant added successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "productId": "507f1f77bcf86cd799439011",
    "color": "Black",
    "sku": "HEAD-001-BLK",
    "price": 299.99,
    "stock": 30
  }
}
```

### 2. Update Variant

**Endpoint:** `PUT /api/variants/:variantId`

**Authentication:** Required (Admin only)

**Request Body:**
```json
{
  "price": 349.99,
  "stock": 25
}
```

### 3. Delete Variant

**Endpoint:** `DELETE /api/variants/:variantId`

**Authentication:** Required (Admin only)

---

## Attributes API

### 1. Add Product Attribute

**Endpoint:** `POST /api/products/:productId/attributes`

**Authentication:** Required (Admin only)

**Request Body:**
```json
{
  "name": "Color",
  "value": "Black",
  "type": "dropdown"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Attribute added successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "productId": "507f1f77bcf86cd799439011",
    "name": "Color",
    "value": "Black"
  }
}
```

### 2. Update Attribute

**Endpoint:** `PUT /api/attributes/:attributeId`

**Request Body:**
```json
{
  "value": "White"
}
```

### 3. Delete Attribute

**Endpoint:** `DELETE /api/attributes/:attributeId`

---

## Search & Filters

### Filter by Multiple Criteria

```bash
GET /api/products?categoryId=507f&brandId=508f&minPrice=100&maxPrice=500&rating=4&inStock=true&page=1&limit=20&sort=price&order=asc
```

### Filter Examples

**By Category:**
```bash
GET /api/products?categoryId=507f1f77bcf86cd799439012
```

**By Price Range:**
```bash
GET /api/products?minPrice=100&maxPrice=500
```

**By Rating:**
```bash
GET /api/products?rating=4
```

**In Stock Only:**
```bash
GET /api/products?inStock=true
```

**Sorted by Price (Ascending):**
```bash
GET /api/products?sort=price&order=asc
```

---

## Error Handling

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "PRODUCT_NOT_FOUND",
    "message": "Product with ID 507f... not found",
    "statusCode": 404
  }
}
```

### Common Error Codes

| Code | Message | Status |
|------|---------|--------|
| PRODUCT_NOT_FOUND | Product not found | 404 |
| INVALID_INPUT | Invalid input data | 400 |
| DUPLICATE_SKU | SKU already exists | 409 |
| UNAUTHORIZED | Missing/invalid token | 401 |
| FORBIDDEN | Insufficient permissions | 403 |
| SERVER_ERROR | Internal server error | 500 |

---

## Rate Limiting

**Limits:**
- Public endpoints: 100 requests per minute
- Authenticated endpoints: 1000 requests per hour
- Admin endpoints: 10,000 requests per day

**Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1234567890
```

---

## Examples

### Example 1: Get Top-Rated Products

```bash
curl -X GET "http://localhost:3000/api/products?rating=5&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Example 2: Create New Product

```bash
curl -X POST "http://localhost:3000/api/products" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Product",
    "sku": "PROD-001",
    "price": 99.99,
    "stock": 100,
    "categoryId": "507f1f77bcf86cd799439012",
    "isActive": true
  }'
```

### Example 3: Search Products

```bash
curl -X GET "http://localhost:3000/api/products/search?q=headphones&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example 4: Update Product Price

```bash
curl -X PUT "http://localhost:3000/api/products/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 349.99
  }'
```

---

## Response Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid data |
| 401 | Unauthorized - No/invalid token |
| 403 | Forbidden - No permission |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Duplicate data |
| 500 | Server Error |

---

## Best Practices

1. **Always include JWT token** in Authorization header
2. **Validate input data** before sending
3. **Use pagination** for large result sets
4. **Cache responses** where appropriate
5. **Handle errors gracefully** in your application
6. **Monitor rate limits** and adjust requests accordingly
7. **Use appropriate HTTP methods** (GET, POST, PUT, DELETE)

---

*Last Updated: September 14, 2026*  
*API Version: 1.0*
