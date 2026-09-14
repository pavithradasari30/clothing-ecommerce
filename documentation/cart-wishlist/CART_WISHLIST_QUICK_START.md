# Cart & Wishlist Module - Quick Start Guide

## Overview

The Cart & Wishlist Module provides complete shopping cart and wishlist management for an e-commerce application. It supports:

- **Shopping Carts**: Add, update, remove items, track cart state (ACTIVE, CONVERTED, ABANDONED)
- **Wishlists**: Save products for later, optional variant selection, item tracking
- **Price Snapshots**: Cart stores prices at time of addition for historical accuracy
- **User-Based Management**: One active cart and wishlist per user
- **Analytics**: Cart abandonment tracking, conversion metrics, popular products

## Architecture

### Collections

The module uses 4 MongoDB collections with a normalized design (separate items collections, not embedded):

1. **Carts** - Main cart documents per user
2. **CartItems** - Individual line items (quantity, price snapshot, discounts)
3. **Wishlists** - Wishlist containers per user
4. **WishlistItems** - Individual wishlist items (product + optional variant)

### Key Design Decisions

- **Separate Items Collections**: CartItems and WishlistItems are stored separately, not embedded in the cart/wishlist documents. This allows for:
  - Efficient pagination of large carts
  - Separate indexing on items
  - Easier item-level operations
  
- **Price Snapshots**: CartItems store the `unitPrice` at the time of adding to cart. This ensures cart total is accurate even if product prices change.

- **Unique Cart/Wishlist Per User**: Each user can have exactly one ACTIVE cart and one ACTIVE wishlist, enforced by compound unique indexes on `(userId, status)`.

- **Optional Variants in Wishlist**: WishlistItems allow optional `variantId`, letting users save products without committing to specific variants (color, size, etc).

## Getting Started

### 1. Initialize User's Cart

```bash
GET /api/v1/cart-wishlist/cart
```

Response:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439012",
  "status": "ACTIVE",
  "totalItems": 0,
  "totalAmount": 0,
  "items": [],
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

### 2. Add Item to Cart

```bash
POST /api/v1/cart-wishlist/cart/add
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>

{
  "productId": "507f1f77bcf86cd799439013",
  "variantId": "507f1f77bcf86cd799439014",
  "quantity": 2,
  "unitPrice": 49.99,
  "discountAmount": 0
}
```

Response returns updated cart with new item.

### 3. View Cart Items

```bash
GET /api/v1/cart-wishlist/cart/:cartId/items?skip=0&limit=50
```

### 4. Convert Cart to Order

When user is ready to checkout:

```bash
POST /api/v1/cart-wishlist/cart/:cartId/convert-to-order
```

This marks the cart as CONVERTED and prevents further modifications.

## Wishlist Operations

### 1. Get Wishlist

```bash
GET /api/v1/cart-wishlist/wishlist
```

### 2. Add to Wishlist

```bash
POST /api/v1/cart-wishlist/wishlist/add
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>

{
  "productId": "507f1f77bcf86cd799439013",
  "variantId": "507f1f77bcf86cd799439014"  // Optional
}
```

### 3. Move to Cart

```bash
POST /api/v1/cart-wishlist/wishlist/:wishlistId/move-to-cart
Content-Type: application/json

{
  "wishlistItemId": "507f1f77bcf86cd799439015",
  "quantity": 1
}
```

## Authentication

All endpoints except analytics require JWT authentication via the `Authorization: Bearer <TOKEN>` header. The JWT token's `sub` claim is used to identify the user.

## Error Handling

Common error responses:

- `400 Bad Request` - Invalid input or validation error
- `401 Unauthorized` - Missing or invalid JWT token
- `404 Not Found` - Cart/item/wishlist not found
- `500 Internal Server Error` - Server error

## Next Steps

- Review the [detailed API documentation](./CART_WISHLIST_DOCUMENTATION.md)
- Check [implementation details](./CART_WISHLIST_IMPLEMENTATION_REPORT.md)
- See [code examples](./CART_WISHLIST_EXAMPLES.md)

