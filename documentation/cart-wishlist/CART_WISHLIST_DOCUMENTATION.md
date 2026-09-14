# Cart & Wishlist Module - Complete API Reference

## Table of Contents

1. [Overview](#overview)
2. [Cart Endpoints](#cart-endpoints)
3. [Wishlist Endpoints](#wishlist-endpoints)
4. [Data Models](#data-models)
5. [Error Codes](#error-codes)
6. [Pagination](#pagination)

## Overview

Base URL: `/api/v1/cart-wishlist`

All endpoints require JWT authentication in the `Authorization: Bearer <token>` header, except for admin/analytics endpoints.

## Cart Endpoints

### GET /cart

**Get or Create User's Active Cart**

Gets the user's active ACTIVE status cart, or creates one if it doesn't exist.

```
GET /api/v1/cart-wishlist/cart
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439012",
  "status": "ACTIVE",
  "totalItems": 3,
  "totalAmount": 149.97,
  "items": [
    {
      "_id": "507f1f77bcf86cd799439020",
      "cartId": "507f1f77bcf86cd799439011",
      "productId": "507f1f77bcf86cd799439013",
      "variantId": "507f1f77bcf86cd799439014",
      "quantity": 2,
      "unitPrice": 49.99,
      "discountAmount": 0,
      "totalPrice": 99.98,
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

---

### GET /cart/:cartId

**Get Specific Cart by ID**

Retrieves a specific cart by its ID.

```
GET /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011
```

**Response** (200 OK): Cart object (same as above)

**Errors**:
- `404 Not Found` - Cart does not exist

---

### GET /cart/:cartId/items

**Get Cart Items with Pagination**

Retrieves all items in a cart with pagination support.

```
GET /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011/items?skip=0&limit=50
```

**Query Parameters**:
- `skip` (optional, default: 0) - Number of items to skip
- `limit` (optional, default: 50) - Maximum items to return

**Response** (200 OK):
```json
{
  "data": [
    {
      "_id": "507f1f77bcf86cd799439020",
      "cartId": "507f1f77bcf86cd799439011",
      "productId": "507f1f77bcf86cd799439013",
      "variantId": "507f1f77bcf86cd799439014",
      "quantity": 2,
      "unitPrice": 49.99,
      "discountAmount": 0,
      "totalPrice": 99.98,
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

---

### POST /cart/add

**Add Item to Cart**

Adds a new item to the user's active cart or updates quantity if the item already exists.

```
POST /api/v1/cart-wishlist/cart/add
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "productId": "507f1f77bcf86cd799439013",
  "variantId": "507f1f77bcf86cd799439014",
  "quantity": 2,
  "unitPrice": 49.99,
  "discountAmount": 0
}
```

**Request Body**:
- `productId` (string, required) - MongoDB ObjectId of the product
- `variantId` (string, required) - MongoDB ObjectId of the product variant
- `quantity` (number, required) - Number of items (minimum 1)
- `unitPrice` (number, required) - Price per unit at time of adding
- `discountAmount` (number, optional, default: 0) - Discount applied to this item

**Response** (201 Created): Updated cart with new/updated item

**Errors**:
- `400 Bad Request` - Missing required fields or validation error
- `401 Unauthorized` - Invalid or missing JWT token

---

### PUT /cart/:cartId/items/:cartItemId

**Update Cart Item**

Updates the quantity or discount for an existing cart item.

```
PUT /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011/items/507f1f77bcf86cd799439020
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "quantity": 5,
  "discountAmount": 10
}
```

**Request Body**:
- `quantity` (number, optional) - New quantity for the item (minimum 1)
- `discountAmount` (number, optional) - New discount amount

**Response** (200 OK): Updated cart with modified item

**Errors**:
- `400 Bad Request` - Invalid update data or item doesn't belong to cart
- `404 Not Found` - Cart item not found

---

### DELETE /cart/:cartId/items/:cartItemId

**Remove Item from Cart**

Removes a specific item from the cart.

```
DELETE /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011/items/507f1f77bcf86cd799439020
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK): Updated cart without removed item

**Errors**:
- `404 Not Found` - Cart item not found

---

### POST /cart/:cartId/clear

**Clear Entire Cart**

Removes all items from the cart.

```
POST /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011/clear
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK):
```json
{
  "message": "Cart cleared successfully"
}
```

---

### GET /cart/:cartId/item/:cartItemId

**Get Specific Cart Item**

Retrieves details of a specific cart item.

```
GET /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011/item/507f1f77bcf86cd799439020
```

**Response** (200 OK): CartItemResponseDto

**Errors**:
- `404 Not Found` - Cart item not found

---

### POST /cart/:cartId/validate

**Validate Cart**

Validates the cart against current inventory and pricing (checks if items are still in stock and prices haven't changed).

```
POST /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011/validate
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK):
```json
{
  "isValid": true,
  "errors": []
}
```

Or if invalid:
```json
{
  "isValid": false,
  "errors": [
    "Item XYZ is out of stock",
    "Price for item ABC has changed"
  ]
}
```

---

### POST /cart/:cartId/convert-to-order

**Convert Cart to Order**

Marks the cart as CONVERTED, indicating it has been successfully ordered. Prevents further modifications to this cart.

```
POST /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011/convert-to-order
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK): Cart with status CONVERTED

---

### POST /cart/:cartId/abandon

**Mark Cart as Abandoned**

Marks the cart as ABANDONED, useful for tracking recovery campaigns.

```
POST /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011/abandon
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK): Cart with status ABANDONED

---

### DELETE /cart/:cartId

**Delete Cart (Admin)**

Permanently deletes a cart and all its items.

```
DELETE /api/v1/cart-wishlist/cart/507f1f77bcf86cd799439011
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK):
```json
{
  "message": "Cart deleted successfully"
}
```

---

### GET /carts/abandoned

**Get Abandoned Carts**

Retrieves all carts with ABANDONED status (useful for recovery campaigns).

```
GET /api/v1/cart-wishlist/carts/abandoned?skip=0&limit=50
```

**Query Parameters**:
- `skip` (optional, default: 0) - Pagination offset
- `limit` (optional, default: 50) - Pagination limit

**Response** (200 OK):
```json
{
  "data": [
    // Array of carts with ABANDONED status
  ],
  "total": 15
}
```

---

### GET /carts/converted

**Get Converted Carts**

Retrieves all carts with CONVERTED status (successful orders).

```
GET /api/v1/cart-wishlist/carts/converted?skip=0&limit=50
```

**Response** (200 OK): Paginated list of converted carts

---

### GET /carts/recovery

**Get Carts Eligible for Recovery**

Retrieves carts that have been inactive for a specified number of hours and still have items (candidates for recovery email campaigns).

```
GET /api/v1/cart-wishlist/carts/recovery?hoursAgo=24
```

**Query Parameters**:
- `hoursAgo` (optional, default: 24) - Look for carts inactive for this many hours

**Response** (200 OK): Array of cart objects

---

### GET /carts/statistics

**Get Cart Statistics**

Retrieves analytics about cart usage: active count, conversion rate, abandonment rate, average cart value.

```
GET /api/v1/cart-wishlist/carts/statistics
```

**Response** (200 OK):
```json
{
  "activeCarts": 42,
  "convertedCarts": 180,
  "abandonedCarts": 58,
  "averageCartValue": 127.50,
  "conversionRate": 0.7561
}
```

---

## Wishlist Endpoints

### GET /wishlist

**Get or Create User's Wishlist**

Gets the user's active ACTIVE status wishlist, or creates one if it doesn't exist.

```
GET /api/v1/cart-wishlist/wishlist
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK):
```json
{
  "_id": "507f1f77bcf86cd799439030",
  "userId": "507f1f77bcf86cd799439012",
  "status": "ACTIVE",
  "itemCount": 5,
  "items": [
    {
      "_id": "507f1f77bcf86cd799439031",
      "wishlistId": "507f1f77bcf86cd799439030",
      "productId": "507f1f77bcf86cd799439013",
      "variantId": "507f1f77bcf86cd799439014",
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

---

### GET /wishlist/:wishlistId

**Get Specific Wishlist**

```
GET /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030
```

**Response** (200 OK): Wishlist object

---

### GET /wishlist/:wishlistId/items

**Get Wishlist Items**

```
GET /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/items?skip=0&limit=50
```

**Response** (200 OK): Paginated list of wishlist items

---

### POST /wishlist/add

**Add Item to Wishlist**

```
POST /api/v1/cart-wishlist/wishlist/add
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "productId": "507f1f77bcf86cd799439013",
  "variantId": "507f1f77bcf86cd799439014"
}
```

**Request Body**:
- `productId` (string, required) - MongoDB ObjectId of product
- `variantId` (string, optional) - MongoDB ObjectId of variant

Note: `variantId` is optional. Users can save a product without committing to a specific variant.

**Response** (201 Created): Updated wishlist

**Errors**:
- `400 Bad Request` - Item already in wishlist

---

### DELETE /wishlist/:wishlistId/items/:wishlistItemId

**Remove Item from Wishlist**

```
DELETE /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/items/507f1f77bcf86cd799439031
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK): Updated wishlist

---

### POST /wishlist/:wishlistId/move-to-cart

**Move Item from Wishlist to Cart**

Removes the item from the wishlist and returns both the moved item and updated wishlist.

```
POST /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/move-to-cart
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "wishlistItemId": "507f1f77bcf86cd799439031",
  "quantity": 1
}
```

**Response** (200 OK):
```json
{
  "movedItem": { /* WishlistItem object */ },
  "updatedWishlist": { /* Updated wishlist */ }
}
```

---

### POST /wishlist/:wishlistId/clear

**Clear Entire Wishlist**

```
POST /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/clear
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK):
```json
{
  "message": "Wishlist cleared successfully"
}
```

---

### GET /wishlist/:wishlistId/item/:wishlistItemId

**Get Specific Wishlist Item**

```
GET /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/item/507f1f77bcf86cd799439031
```

**Response** (200 OK): WishlistItemResponseDto

---

### POST /wishlist/:wishlistId/share

**Share Wishlist with Another User**

```
POST /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/share
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "shareWith": "user@example.com",
  "message": "Check out my wishlist!"
}
```

**Request Body**:
- `shareWith` (string, required) - Email or user ID to share with
- `message` (string, optional) - Custom message to include

**Response** (200 OK):
```json
{
  "message": "Wishlist shared with user...",
  "sharedLink": "/wishlists/507f1f77bcf86cd799439030?shared=true"
}
```

---

### POST /wishlist/:wishlistId/deactivate

**Deactivate Wishlist**

Changes wishlist status to INACTIVE.

```
POST /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/deactivate
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK): Updated wishlist with status INACTIVE

---

### POST /wishlist/:wishlistId/reactivate

**Reactivate Wishlist**

Changes wishlist status back to ACTIVE.

```
POST /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/reactivate
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK): Updated wishlist with status ACTIVE

---

### DELETE /wishlist/:wishlistId

**Delete Wishlist**

Permanently deletes a wishlist and all its items.

```
DELETE /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 OK):
```json
{
  "message": "Wishlist deleted successfully"
}
```

---

### GET /wishlists/statistics

**Get Wishlist Statistics**

Retrieves analytics about wishlist usage: active count, items per wishlist, most wished products.

```
GET /api/v1/cart-wishlist/wishlists/statistics
```

**Response** (200 OK):
```json
{
  "activeWishlists": 156,
  "inactiveWishlists": 23,
  "averageItemsPerWishlist": 7.5,
  "mostWishedProducts": [
    {
      "productId": "507f1f77bcf86cd799439013",
      "wishlistCount": 45
    }
  ]
}
```

---

### GET /wishlists/product/:productId

**Get All Wishlists Containing Product**

Useful for popularity analysis.

```
GET /api/v1/cart-wishlist/wishlists/product/507f1f77bcf86cd799439013
```

**Response** (200 OK):
```json
{
  "productId": "507f1f77bcf86cd799439013",
  "totalWishlists": 45,
  "items": [ /* Array of WishlistItems */ ]
}
```

---

### GET /wishlist/:wishlistId/has-product/:productId

**Check if Product in Wishlist**

Returns boolean indicating if a product (with optional variant) exists in the wishlist.

```
GET /api/v1/cart-wishlist/wishlist/507f1f77bcf86cd799439030/has-product/507f1f77bcf86cd799439013?variantId=507f1f77bcf86cd799439014
```

**Query Parameters**:
- `variantId` (optional) - Specific variant to check

**Response** (200 OK):
```json
{
  "exists": true
}
```

---

## Data Models

### Cart

```typescript
{
  _id: ObjectId;
  userId: ObjectId;
  status: 'ACTIVE' | 'CONVERTED' | 'ABANDONED';
  totalItems: number;
  totalAmount: number;
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
}
```

**Indexes**:
- `userId` (ascending)
- `status` (ascending)
- `(userId, status)` (unique, sparse)

---

### CartItem

```typescript
{
  _id: ObjectId;
  cartId: ObjectId;
  productId: ObjectId;
  variantId: ObjectId;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**Indexes**:
- `cartId` (ascending)
- `productId` (ascending)
- `variantId` (ascending)
- `(cartId, variantId)` (unique)

---

### Wishlist

```typescript
{
  _id: ObjectId;
  userId: ObjectId;
  status: 'ACTIVE' | 'INACTIVE';
  items: WishlistItem[];
  createdAt: Date;
  updatedAt: Date;
}
```

**Indexes**:
- `userId` (ascending)
- `status` (ascending)
- `(userId, status)` (unique, sparse)

---

### WishlistItem

```typescript
{
  _id: ObjectId;
  wishlistId: ObjectId;
  productId: ObjectId;
  variantId: ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}
```

**Indexes**:
- `wishlistId` (ascending)
- `productId` (ascending)
- `variantId` (ascending)
- `(wishlistId, productId, variantId)` (unique, sparse)

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| 400 | Bad Request | Invalid input, validation error, or business logic violation |
| 401 | Unauthorized | Missing or invalid JWT token |
| 404 | Not Found | Resource (cart/item/wishlist) not found |
| 500 | Internal Server Error | Server error |

---

## Pagination

List endpoints support pagination via query parameters:

```
?skip=0&limit=50
```

- `skip`: Number of results to skip (default: 0)
- `limit`: Maximum results to return (default: 50)

Response format:
```json
{
  "data": [ /* Array of items */ ],
  "total": 150  // Total count of items matching query
}
```

