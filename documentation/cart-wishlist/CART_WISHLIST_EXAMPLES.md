# Cart & Wishlist Module - Code Examples

Complete code examples for common use cases and workflows.

## Table of Contents

1. [Shopping Cart Flows](#shopping-cart-flows)
2. [Wishlist Operations](#wishlist-operations)
3. [Pagination Examples](#pagination-examples)
4. [Error Handling](#error-handling)
5. [Frontend Integration](#frontend-integration)

## Shopping Cart Flows

### Flow 1: Add Single Item and Checkout

```typescript
// 1. Get or create cart
const cartResponse = await fetch(
  'http://localhost:3000/api/v1/cart-wishlist/cart',
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
const cart = await cartResponse.json();
console.log('Cart ID:', cart._id);

// 2. Add item to cart
const addResponse = await fetch(
  'http://localhost:3000/api/v1/cart-wishlist/cart/add',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      productId: '507f1f77bcf86cd799439013',
      variantId: '507f1f77bcf86cd799439014',
      quantity: 1,
      unitPrice: 49.99,
      discountAmount: 0,
    }),
  }
);
const updatedCart = await addResponse.json();
console.log('Cart total:', updatedCart.totalAmount);

// 3. Validate cart before checkout
const validateResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cart._id}/validate`,
  {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }
);
const validation = await validateResponse.json();
if (!validation.isValid) {
  console.error('Cart validation failed:', validation.errors);
  return;
}

// 4. Convert to order
const orderResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cart._id}/convert-to-order`,
  {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }
);
const convertedCart = await orderResponse.json();
console.log('Order placed! Cart status:', convertedCart.status);
```

### Flow 2: Browse and Add Multiple Items

```typescript
// Product data
const products = [
  {
    id: '507f1f77bcf86cd799439013',
    name: 'T-Shirt',
    variant: '507f1f77bcf86cd799439014',
    price: 29.99,
    quantity: 2,
  },
  {
    id: '507f1f77bcf86cd799439015',
    name: 'Jeans',
    variant: '507f1f77bcf86cd799439016',
    price: 79.99,
    quantity: 1,
  },
  {
    id: '507f1f77bcf86cd799439017',
    name: 'Shoes',
    variant: '507f1f77bcf86cd799439018',
    price: 99.99,
    quantity: 1,
  },
];

// Get cart
const cartResponse = await fetch(
  'http://localhost:3000/api/v1/cart-wishlist/cart',
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
const cart = await cartResponse.json();

// Add each product
for (const product of products) {
  await fetch(
    'http://localhost:3000/api/v1/cart-wishlist/cart/add',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        productId: product.id,
        variantId: product.variant,
        quantity: product.quantity,
        unitPrice: product.price,
        discountAmount: 0,
      }),
    }
  );
}

console.log('All items added to cart');
```

### Flow 3: Apply Discount to Item

```typescript
// Get cart items
const itemsResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/items`,
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
const itemsData = await itemsResponse.json();
const firstItem = itemsData.data[0];

// Apply $10 discount to first item
const updateResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/items/${firstItem._id}`,
  {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      discountAmount: 10,
    }),
  }
);
const updatedItem = await updateResponse.json();
console.log('New item total:', updatedItem.items[0].totalPrice);
```

### Flow 4: Modify Quantities

```typescript
// Get cart items
const itemsResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/items`,
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
const itemsData = await itemsResponse.json();
const itemToModify = itemsData.data[0];

// Update quantity to 5
const updateResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/items/${itemToModify._id}`,
  {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      quantity: 5,
    }),
  }
);
const updatedCart = await updateResponse.json();
console.log('Updated cart total:', updatedCart.totalAmount);
```

### Flow 5: Remove Item and Clear Cart

```typescript
// Remove specific item
const itemToRemove = 'item-id-here';
const removeResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/items/${itemToRemove}`,
  {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  }
);
console.log('Item removed');

// Later: Clear entire cart
const clearResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/clear`,
  {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }
);
const result = await clearResponse.json();
console.log(result.message); // "Cart cleared successfully"
```

## Wishlist Operations

### Flow 1: Save Product to Wishlist

```typescript
// Get wishlist
const wishlistResponse = await fetch(
  'http://localhost:3000/api/v1/cart-wishlist/wishlist',
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
const wishlist = await wishlistResponse.json();

// Add product without variant
const addResponse = await fetch(
  'http://localhost:3000/api/v1/cart-wishlist/wishlist/add',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      productId: '507f1f77bcf86cd799439013',
      // No variantId - save product without specific variant
    }),
  }
);
const updatedWishlist = await addResponse.json();
console.log('Product added to wishlist');
```

### Flow 2: Save Product with Specific Variant

```typescript
// Add product with specific color/size variant
const addResponse = await fetch(
  'http://localhost:3000/api/v1/cart-wishlist/wishlist/add',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      productId: '507f1f77bcf86cd799439013',
      variantId: '507f1f77bcf86cd799439014', // Specific variant
    }),
  }
);
const wishlist = await addResponse.json();
console.log('Product with variant added to wishlist');
```

### Flow 3: Move from Wishlist to Cart

```typescript
// Get wishlist items
const itemsResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/wishlist/${wishlistId}/items`,
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
const itemsData = await itemsResponse.json();
const itemToMove = itemsData.data[0];

// Move to cart with quantity
const moveResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/wishlist/${wishlistId}/move-to-cart`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      wishlistItemId: itemToMove._id,
      quantity: 1,
    }),
  }
);
const result = await moveResponse.json();
console.log('Item moved to cart');
```

### Flow 4: Share Wishlist

```typescript
const shareResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/wishlist/${wishlistId}/share`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      shareWith: 'friend@example.com',
      message: 'Check out these items I like!',
    }),
  }
);
const result = await shareResponse.json();
console.log('Share link:', result.sharedLink);
```

### Flow 5: Check if Product in Wishlist

```typescript
const checkResponse = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/wishlist/${wishlistId}/has-product/${productId}?variantId=${variantId}`,
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
const result = await checkResponse.json();
if (result.exists) {
  console.log('Product is in wishlist');
} else {
  console.log('Product not in wishlist');
}
```

## Pagination Examples

### Example 1: Get First Page of Cart Items

```typescript
// Get first 20 items
const response = await fetch(
  `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/items?skip=0&limit=20`,
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
const result = await response.json();
console.log('Items:', result.data);
console.log('Total items in cart:', result.total);
```

### Example 2: Implement Infinite Scroll

```typescript
async function loadMoreItems(cartId, currentPage = 0) {
  const limit = 10;
  const skip = currentPage * limit;

  const response = await fetch(
    `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/items?skip=${skip}&limit=${limit}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const result = await response.json();
  const items = result.data;
  const totalItems = result.total;
  const hasMore = skip + items.length < totalItems;

  return {
    items,
    hasMore,
    nextPage: currentPage + 1,
  };
}

// Usage
let page = 0;
let allLoaded = false;

while (!allLoaded) {
  const { items, hasMore, nextPage } = await loadMoreItems(cartId, page);
  console.log(`Loaded ${items.length} items`);
  page = nextPage;
  allLoaded = !hasMore;
}
```

### Example 3: Get Abandoned Carts for Email Campaign

```typescript
// Get first batch of abandoned carts
let skip = 0;
const limit = 100;
const abandonedCarts = [];

async function getAbandonedCarts() {
  while (true) {
    const response = await fetch(
      `http://localhost:3000/api/v1/cart-wishlist/carts/abandoned?skip=${skip}&limit=${limit}`,
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      }
    );

    const result = await response.json();
    abandonedCarts.push(...result.data);

    if (result.data.length < limit) {
      break; // No more results
    }

    skip += limit;
  }

  return abandonedCarts;
}

const carts = await getAbandonedCarts();
console.log(`Found ${carts.length} abandoned carts to email`);
```

## Error Handling

### Example 1: Handle Add to Cart Error

```typescript
async function addToCartSafely(cartData) {
  try {
    const response = await fetch(
      'http://localhost:3000/api/v1/cart-wishlist/cart/add',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(cartData),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      
      switch (response.status) {
        case 400:
          console.error('Invalid input:', error.message);
          break;
        case 401:
          console.error('Unauthorized - token invalid or expired');
          break;
        case 404:
          console.error('Product or variant not found');
          break;
        default:
          console.error('Server error:', error.message);
      }
      
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Network error:', error);
    return null;
  }
}
```

### Example 2: Validate Before Checkout

```typescript
async function validateAndCheckout(cartId) {
  try {
    // Validate cart
    const validateResponse = await fetch(
      `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/validate`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const validation = await validateResponse.json();

    if (!validation.isValid) {
      // Show validation errors
      console.error('Cart validation failed:');
      validation.errors.forEach((error) => {
        console.error('- ' + error);
      });

      // Could also show user-friendly message
      alert('Some items in your cart are no longer available.\nPlease review and update.');
      return false;
    }

    // Proceed with checkout
    const orderResponse = await fetch(
      `http://localhost:3000/api/v1/cart-wishlist/cart/${cartId}/convert-to-order`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const order = await orderResponse.json();
    console.log('Order created:', order._id);
    return true;
  } catch (error) {
    console.error('Checkout error:', error);
    return false;
  }
}
```

## Frontend Integration

### Example 1: React Component - Cart Summary

```typescript
import React, { useEffect, useState } from 'react';

function CartSummary({ token }) {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCart() {
      const response = await fetch(
        'http://localhost:3000/api/v1/cart-wishlist/cart',
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      setCart(data);
      setLoading(false);
    }

    loadCart();
  }, [token]);

  if (loading) return <div>Loading cart...</div>;

  return (
    <div className="cart-summary">
      <h2>Shopping Cart</h2>
      <p>Items: {cart.totalItems}</p>
      <p>Total: ${cart.totalAmount.toFixed(2)}</p>
      <button
        onClick={() => checkout(cart._id)}
        disabled={cart.totalItems === 0}
      >
        Checkout
      </button>
    </div>
  );
}
```

### Example 2: Vue Component - Add to Cart

```vue
<template>
  <div class="add-to-cart">
    <input v-model.number="quantity" type="number" min="1" />
    <button @click="addToCart" :disabled="loading">
      {{ loading ? 'Adding...' : 'Add to Cart' }}
    </button>
    <span v-if="error" class="error">{{ error }}</span>
  </div>
</template>

<script>
export default {
  props: ['productId', 'variantId', 'price', 'token'],
  data() {
    return {
      quantity: 1,
      loading: false,
      error: null,
    };
  },
  methods: {
    async addToCart() {
      this.loading = true;
      this.error = null;

      try {
        const response = await fetch(
          'http://localhost:3000/api/v1/cart-wishlist/cart/add',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${this.token}`,
            },
            body: JSON.stringify({
              productId: this.productId,
              variantId: this.variantId,
              quantity: this.quantity,
              unitPrice: this.price,
            }),
          }
        );

        if (response.ok) {
          this.$emit('item-added');
          this.quantity = 1;
        } else {
          this.error = 'Failed to add item to cart';
        }
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
```

### Example 3: Angular Service - Cart Management

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private apiUrl = 'http://localhost:3000/api/v1/cart-wishlist';

  constructor(private http: HttpClient) {}

  getCart(token: string): Observable<any> {
    const headers = new HttpHeaders().set(
      'Authorization',
      `Bearer ${token}`
    );
    return this.http.get(`${this.apiUrl}/cart`, { headers });
  }

  addToCart(cartData: any, token: string): Observable<any> {
    const headers = new HttpHeaders()
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json');

    return this.http.post(`${this.apiUrl}/cart/add`, cartData, {
      headers,
    });
  }

  removeFromCart(
    cartId: string,
    cartItemId: string,
    token: string
  ): Observable<any> {
    const headers = new HttpHeaders().set(
      'Authorization',
      `Bearer ${token}`
    );
    return this.http.delete(
      `${this.apiUrl}/cart/${cartId}/items/${cartItemId}`,
      { headers }
    );
  }
}
```

