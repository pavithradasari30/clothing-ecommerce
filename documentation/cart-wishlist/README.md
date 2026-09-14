# 🛒 Cart & Wishlist Module - Shopping Features

Welcome to the **Cart & Wishlist Module** documentation. This section covers shopping cart management, wishlist functionality, and customer shopping features.

**Status**: ✅ Complete Cart & Wishlist Implementation

---

## 🚀 Quick Navigation

| Document | Purpose | Time | For Whom |
|----------|---------|------|----------|
| **[CART_WISHLIST_README.md](./CART_WISHLIST_README.md)** | Overview & getting started | 15 min | Everyone |
| **[CART_WISHLIST_QUICK_START.md](./CART_WISHLIST_QUICK_START.md)** | 5-minute quick start | 5 min | Developers |
| **[CART_WISHLIST_DOCUMENTATION.md](./CART_WISHLIST_DOCUMENTATION.md)** | Complete feature documentation | 30 min | Developers/QA |
| **[CART_WISHLIST_EXAMPLES.md](./CART_WISHLIST_EXAMPLES.md)** | Code examples & workflows | 20 min | Developers |
| **[CART_WISHLIST_IMPLEMENTATION_REPORT.md](./CART_WISHLIST_IMPLEMENTATION_REPORT.md)** | Implementation details | 15 min | Architects |
| **[CART_WISHLIST_SUMMARY.md](./CART_WISHLIST_SUMMARY.md)** | Feature summary | 10 min | Everyone |

---

## 📖 What's Included

### 1. **CART_WISHLIST_README.md**
- ✅ Module overview
- ✅ Feature list
- ✅ Quick start
- ✅ File structure

### 2. **CART_WISHLIST_QUICK_START.md**
- ✅ 5-minute setup
- ✅ Basic usage
- ✅ Common operations
- ✅ Testing examples

### 3. **CART_WISHLIST_DOCUMENTATION.md**
- ✅ Complete API reference
- ✅ All endpoints
- ✅ Request/response examples
- ✅ Error handling

### 4. **CART_WISHLIST_EXAMPLES.md**
- ✅ Real-world examples
- ✅ Code samples
- ✅ Workflows
- ✅ Best practices

### 5. **CART_WISHLIST_IMPLEMENTATION_REPORT.md**
- ✅ Implementation overview
- ✅ Database schema
- ✅ Architecture
- ✅ Features built

### 6. **CART_WISHLIST_SUMMARY.md**
- ✅ Feature summary
- ✅ Quick reference
- ✅ Key points
- ✅ Statistics

---

## ✨ Key Features

### Shopping Cart
- ✅ **Add to Cart** - Add products to cart
- ✅ **Remove from Cart** - Remove items
- ✅ **Update Quantity** - Change item quantities
- ✅ **Cart Persistence** - Save across sessions
- ✅ **Cart Totals** - Automatic calculations
- ✅ **Tax Calculation** - Automatic tax
- ✅ **Shipping Options** - Multiple shipping methods

### Wishlist
- ✅ **Add to Wishlist** - Save products for later
- ✅ **Remove from Wishlist** - Delete saved items
- ✅ **Share Wishlist** - Share with others
- ✅ **Wishlist Notifications** - Price drop alerts
- ✅ **Move to Cart** - Add to cart from wishlist

### Advanced Features
- ✅ Cart recovery emails
- ✅ Abandoned cart tracking
- ✅ Price comparison
- ✅ Quantity limits
- ✅ Stock validation

---

## 🎯 By Use Case

### I want to...

| Action | Read This | Time |
|--------|-----------|------|
| Get an overview | [CART_WISHLIST_README.md](./CART_WISHLIST_README.md) | 15 min |
| Quick setup | [CART_WISHLIST_QUICK_START.md](./CART_WISHLIST_QUICK_START.md) | 5 min |
| See API docs | [CART_WISHLIST_DOCUMENTATION.md](./CART_WISHLIST_DOCUMENTATION.md) | 30 min |
| Find examples | [CART_WISHLIST_EXAMPLES.md](./CART_WISHLIST_EXAMPLES.md) | 20 min |
| Understand design | [CART_WISHLIST_IMPLEMENTATION_REPORT.md](./CART_WISHLIST_IMPLEMENTATION_REPORT.md) | 15 min |
| Quick reference | [CART_WISHLIST_SUMMARY.md](./CART_WISHLIST_SUMMARY.md) | 10 min |

---

## 📊 Database Schema

### Cart Collection
```typescript
{
  _id: ObjectId,
  userId: ObjectId (ref: users),
  items: [
    {
      productId: ObjectId (ref: products),
      variantId: ObjectId (ref: product-variants),
      quantity: number,
      price: number,
      discount: number,
      tax: number,
      addedAt: Date
    }
  ],
  subTotal: number,
  tax: number,
  shipping: number,
  discount: number,
  total: number,
  status: enum ['active', 'abandoned', 'converted'],
  lastModified: Date,
  createdAt: Date
}
```

### Wishlist Collection
```typescript
{
  _id: ObjectId,
  userId: ObjectId (ref: users),
  items: [
    {
      productId: ObjectId (ref: products),
      variantId: ObjectId (ref: product-variants),
      priceAtSave: number,
      currentPrice: number,
      notifyOnDiscount: boolean,
      savedAt: Date
    }
  ],
  isPublic: boolean,
  shareCode: string,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔗 Related Documentation

- **Main Documentation Hub**: [../README.md](../README.md)
- **Setup Guides**: [../setup-guides/README.md](../setup-guides/README.md)
- **Product Module**: [../product-module/README.md](../product-module/README.md)
- **Inventory**: [../inventory/README.md](../inventory/README.md)
- **Email**: [../email/README.md](../email/README.md) (cart recovery emails)
- **Root Docs**: [../root-docs/README.md](../root-docs/README.md)

---

## 🆘 Troubleshooting

### Cart not persisting
→ See: [CART_WISHLIST_IMPLEMENTATION_REPORT.md](./CART_WISHLIST_IMPLEMENTATION_REPORT.md)

### Items not adding
→ See: [CART_WISHLIST_DOCUMENTATION.md](./CART_WISHLIST_DOCUMENTATION.md) - Add to cart endpoint

### Total calculation wrong
→ See: [CART_WISHLIST_EXAMPLES.md](./CART_WISHLIST_EXAMPLES.md) - Tax calculation example

### Wishlist sharing issues
→ See: [CART_WISHLIST_QUICK_START.md](./CART_WISHLIST_QUICK_START.md) - Sharing section

---

## 📋 File Details

### Total Files: 6
```
✅ CART_WISHLIST_README.md
✅ CART_WISHLIST_QUICK_START.md
✅ CART_WISHLIST_DOCUMENTATION.md
✅ CART_WISHLIST_EXAMPLES.md
✅ CART_WISHLIST_IMPLEMENTATION_REPORT.md
✅ CART_WISHLIST_SUMMARY.md
```

---

## 🚀 Getting Started (10 min)

1. **Read**: [CART_WISHLIST_README.md](./CART_WISHLIST_README.md) (5 min)
2. **Quick Start**: [CART_WISHLIST_QUICK_START.md](./CART_WISHLIST_QUICK_START.md) (5 min)
3. **Explore**: Check [CART_WISHLIST_DOCUMENTATION.md](./CART_WISHLIST_DOCUMENTATION.md)
4. **Try**: Use [CART_WISHLIST_EXAMPLES.md](./CART_WISHLIST_EXAMPLES.md)

---

## ✅ API Endpoints Quick Reference

### Cart Operations
- `GET /api/cart` - Get user's cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/:itemId` - Update item quantity
- `DELETE /api/cart/items/:itemId` - Remove item
- `DELETE /api/cart` - Clear cart
- `POST /api/cart/checkout` - Proceed to checkout

### Wishlist Operations
- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist/items` - Add to wishlist
- `DELETE /api/wishlist/items/:itemId` - Remove from wishlist
- `POST /api/wishlist/share` - Share wishlist
- `POST /api/wishlist/items/:itemId/move-to-cart` - Move to cart
- `PUT /api/wishlist/items/:itemId/notify` - Set price drop notification

### Cart Analysis
- `GET /api/cart/abandoned` - Abandoned carts
- `GET /api/cart/recovery` - Cart recovery emails

*For complete endpoint documentation, see: [CART_WISHLIST_DOCUMENTATION.md](./CART_WISHLIST_DOCUMENTATION.md)*

---

## 📈 Key Statistics

- **Endpoints**: 15+ cart & wishlist APIs
- **Collections**: 2 MongoDB collections (cart, wishlist)
- **Validation**: Full input validation
- **Error Handling**: Comprehensive error management
- **Documentation**: 2,000+ lines

---

## 🎓 Learning Path

### Beginner (20 min)
1. [CART_WISHLIST_README.md](./CART_WISHLIST_README.md)
2. [CART_WISHLIST_QUICK_START.md](./CART_WISHLIST_QUICK_START.md)

### Intermediate (1 hour)
1. [CART_WISHLIST_DOCUMENTATION.md](./CART_WISHLIST_DOCUMENTATION.md)
2. [CART_WISHLIST_EXAMPLES.md](./CART_WISHLIST_EXAMPLES.md)

### Advanced (1.5+ hours)
1. [CART_WISHLIST_IMPLEMENTATION_REPORT.md](./CART_WISHLIST_IMPLEMENTATION_REPORT.md)
2. [CART_WISHLIST_SUMMARY.md](./CART_WISHLIST_SUMMARY.md)

---

## 🌟 Integration with Email

The cart module integrates with the email system to send:
- ✅ Cart abandonment emails
- ✅ Price drop notifications
- ✅ Wishlist reminder emails

See: [../email/README.md](../email/README.md)

---

**👉 Start Here**: [CART_WISHLIST_README.md](./CART_WISHLIST_README.md)

**⚡ Quick Start**: [CART_WISHLIST_QUICK_START.md](./CART_WISHLIST_QUICK_START.md)

**📚 API Docs**: [CART_WISHLIST_DOCUMENTATION.md](./CART_WISHLIST_DOCUMENTATION.md)

---

*Last Updated: September 14, 2026*  
*Status: ✅ Complete & Organized*
