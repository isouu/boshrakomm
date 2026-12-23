import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { SiteContent } from '../types/store.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('customer'), // 'admin' | 'customer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  englishName: text('english_name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull().default(''),
  image: text('image').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  shortDescription: text('short_description').notNull().default(''),
  description: text('description').notNull().default(''),
  price: doublePrecision('price').notNull(),
  originalPrice: doublePrecision('original_price'),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  brand: text('brand').notNull().default(''),
  image: text('image').notNull().default(''),
  variants: jsonb('variants').$type<string[]>().notNull().default(['قياسي']),
  notes: jsonb('notes').$type<string[]>(),
  inStock: boolean('in_stock').notNull().default(true),
  isBestSeller: boolean('is_best_seller').notNull().default(false),
  isNew: boolean('is_new').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: text('created_at').notNull(),
});

export const productVariants = pgTable('product_variants', {
  id: text('id').primaryKey(),
  productId: text('product_id')
    .references(() => products.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  image: text('image').notNull().default(''),
  stock: integer('stock').notNull().default(0),
  price: doublePrecision('price'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull().unique(),
  state: text('state').notNull().default(''),
  city: text('city').notNull().default(''),
  address: text('address').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  clientRequestId: text('client_request_id'),
  customerId: integer('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  customerFullName: text('customer_full_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  customerState: text('customer_state').notNull(),
  customerCity: text('customer_city').notNull(),
  customerAddress: text('customer_address').notNull(),
  customerPaymentMethod: text('customer_payment_method'),
  customerNotes: text('customer_notes'),
  total: doublePrecision('total').notNull(),
  status: text('status').notNull().default('new'), // 'new' | 'confirmed' | 'processing' | 'shipped' | 'completed' | 'cancelled'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: text('id').primaryKey(),
  clientRequestId: text('client_request_id'),
  customerName: text('customer_name').notNull(),
  phone: text('phone').notNull(),
  subject: text('subject').notNull().default(''),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'), // 'new' | 'read' | 'replied'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: text('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  productId: text('product_id').references(() => products.id, { onDelete: 'set null' }),
  productName: text('product_name').notNull(),
  variant: text('variant').notNull(),
  price: doublePrecision('price').notNull(),
  quantity: integer('quantity').notNull(),
  image: text('image').notNull().default(''),
});

export const siteContentTable = pgTable('site_content', {
  id: text('id').primaryKey(),
  data: jsonb('data').$type<SiteContent>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const adminCredentials = pgTable('admin_credentials', {
  id: text('id').primaryKey(), // singleton 'primary'
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('admin'),
  tokenVersion: integer('token_version').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const adminSessions = pgTable('admin_sessions', {
  id: text('id').primaryKey(), // SHA-256 hex hash of opaque session token
  credentialId: text('credential_id')
    .notNull()
    .references(() => adminCredentials.id, { onDelete: 'cascade' }),
  tokenVersion: integer('token_version').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const adminLoginAttempts = pgTable('admin_login_attempts', {
  ipKey: text('ip_key').primaryKey(), // SHA-256 hash of client IP
  failedCount: integer('failed_count').notNull().default(0),
  firstFailedAt: timestamp('first_failed_at').defaultNow().notNull(),
  lockedUntil: timestamp('locked_until'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  variantOptions: many(productVariants),
  orderItems: many(orderItems),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));
