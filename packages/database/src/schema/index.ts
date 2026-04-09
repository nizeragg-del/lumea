import { pgTable, uuid, text, timestamp, decimal, jsonb, boolean, pgSchema } from 'drizzle-orm/pg-core';

export const saasSchema = pgSchema('saas');

// Stores table - The heart of the multitenancy
export const stores = saasSchema.table('stores', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  domain: text('domain').unique().notNull(),
  plan: text('plan').default('free').notNull(),
  settings: jsonb('settings').default({}),
  stripeConnectId: text('stripe_connect_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Users table - Auth and permissions
export const users = saasSchema.table('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  storeId: uuid('store_id').references(() => stores.id).notNull(),
  email: text('email').unique().notNull(),
  name: text('name').notNull(),
  role: text('role').default('admin').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Products table - Catalog
export const products = saasSchema.table('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  storeId: uuid('store_id').references(() => stores.id).notNull(),
  name: text('name').notNull(),
  description: text('description'),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  stock: decimal('stock', { precision: 10, scale: 2 }).default('0').notNull(),
  images: jsonb('images').default([]),
  active: boolean('active').default(true).notNull(),
  stripeProductId: text('stripe_product_id'),
  stripePriceId: text('stripe_price_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Pages / Layouts table - Visual Editor Data
export const pages = saasSchema.table('pages', {
  id: uuid('id').primaryKey().defaultRandom(),
  storeId: uuid('store_id').references(() => stores.id).notNull(),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  content: jsonb('content').notNull(), // This will store the JSON tree for the editor
  isHome: boolean('is_home').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Customers table
export const customers = saasSchema.table('customers', {
  id: uuid('id').primaryKey().defaultRandom(),
  storeId: uuid('store_id').references(() => stores.id).notNull(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  totalSpent: decimal('total_spent', { precision: 10, scale: 2 }).default('0').notNull(),
  ordersCount: decimal('orders_count', { precision: 10, scale: 2 }).default('0').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Orders table
export const orders = saasSchema.table('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  storeId: uuid('store_id').references(() => stores.id).notNull(),
  customerId: uuid('customer_id').references(() => customers.id),
  status: text('status').default('pending').notNull(),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  paymentStatus: text('payment_status').default('unpaid').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Order Items table
export const orderItems = saasSchema.table('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  quantity: decimal('quantity', { precision: 10, scale: 2 }).notNull(),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }).notNull(),
});

// Collections table
export const collections = saasSchema.table('collections', {
  id: uuid('id').primaryKey().defaultRandom(),
  storeId: uuid('store_id').references(() => stores.id).notNull(),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  description: text('description'),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Product Collections junction table (N:M relationship)
export const productCollections = saasSchema.table('product_collections', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  collectionId: uuid('collection_id').references(() => collections.id).notNull(),
});

// Navigation Menus table
export const menus = saasSchema.table('menus', {
  id: uuid('id').primaryKey().defaultRandom(),
  storeId: uuid('store_id').references(() => stores.id).notNull(),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Navigation Menu Items table (supports nesting via parentId)
import { AnyPgColumn } from 'drizzle-orm/pg-core';
export const menuItems = saasSchema.table('menu_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  menuId: uuid('menu_id').references(() => menus.id).notNull(),
  parentId: uuid('parent_id').references((): AnyPgColumn => menuItems.id), // self-referencing for nesting
  label: text('label').notNull(),
  href: text('href').notNull(),
  order: decimal('order', { precision: 10, scale: 2 }).default('0').notNull(),
});
