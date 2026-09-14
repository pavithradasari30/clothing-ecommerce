// User & Authentication Schemas
export { User, UserSchema, UserStatus, Gender } from './user.schema';
export { UserSession, UserSessionSchema } from './user-session.schema';
export { UserAddress, UserAddressSchema, AddressType } from './user-address.schema';
export { UserOTP, UserOTPSchema, OTPPurpose, OTPStatus } from './user-otp.schema';

// Role & Permission Schemas
export { Role, RoleSchema, RoleStatus, RoleCode } from './role.schema';
export { Permission, PermissionSchema, PermissionStatus, PermissionCode, PermissionModule } from './permission.schema';
export { RolePermission, RolePermissionSchema } from './role-permission.schema';

// Category & Brand Schemas
export { Category, CategorySchema, CategoryStatus } from './category.schema';
export { Brand, BrandSchema, BrandStatus } from './brand.schema';

// Product Schemas
export { Product, ProductSchema, ProductStatus, Gender as ProductGender } from './product.schema';
export { ProductVariant, ProductVariantSchema, VariantStatus } from './product-variant.schema';
export { ProductImage, ProductImageSchema, ImageStatus } from './product-image.schema';
export { ProductAttribute, ProductAttributeSchema, AttributeStatus } from './product-attribute.schema';
export { ProductAttributeValue, ProductAttributeValueSchema, AttributeValueStatus } from './product-attribute-value.schema';

// Cart & Order Schemas
export { Cart, CartSchema, CartStatus } from './cart.schema';
export { CartItem, CartItemSchema } from './cart-item.schema';
export { Wishlist, WishlistSchema, WishlistStatus } from './wishlist.schema';
export { WishlistItem, WishlistItemSchema } from './wishlist-item.schema';
export { Order, OrderItem, OrderSchema } from './order.schema';

// Inventory & Warehouse Schemas
export { Warehouse, WarehouseSchema, WarehouseStatus } from './warehouse.schema';
export { Inventory, InventorySchema, InventoryStatus } from './inventory.schema';
export { InventoryTransaction, InventoryTransactionSchema, TransactionType, ReferenceType } from './inventory-transaction.schema';
