import { and, asc, desc, eq, gt, inArray, lt, ne, sql } from 'drizzle-orm';
import { db, describeSafeDbError } from './index.ts';
import {
  adminCredentials,
  adminLoginAttempts,
  adminSessions,
  categories,
  contactMessages,
  customers,
  orderItems,
  orders,
  products,
  productVariants,
  siteContentTable,
  users,
} from './schema.ts';
import { DEMO_DOVE_SEED_FLAG_ID, demoDoveProduct } from '../data/demoProduct.ts';
import {
  initialCategories,
  initialOrders,
  initialProducts,
  initialSiteContent,
} from '../data/mockData.ts';
import type {
  Category,
  CustomerInfo,
  CustomerMessage,
  MessageStatus,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductVariant,
  SiteContent,
} from '../types/store.ts';

const INITIAL_ADMIN_EMAIL = 'lamoudiisra@gmail.com';
const PRIMARY_ADMIN_ID = 'primary';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 3;

// In-memory fallback used ONLY when DATABASE_URL is not configured (e.g., preview without DB)
const memCategories: Category[] = [...initialCategories];
const memProducts: Product[] = [...initialProducts];
const memOrders: Order[] = [...initialOrders];
let memSiteContent: SiteContent = { ...initialSiteContent };
const memMessages: CustomerMessage[] = [];
const memCustomers: Array<{
  id: number;
  fullName: string;
  phone: string;
  state: string;
  city: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}> = [];
let memAdminCredential: {
  id: string;
  passwordHash: string;
  role: string;
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
} | null = null;
const memSessions = new Map<
  string,
  { credentialId: string; role: string; tokenVersion: number; expiresAt: Date }
>();
const memLoginAttempts = new Map<
  string,
  { failedCount: number; firstFailedAt: Date; lockedUntil?: Date }
>();

function assertDbReadyOrDevFallback(): boolean {
  if (db) return true;
  if (process.env['VERCEL'] === '1' || process.env['NODE_ENV'] === 'production') {
    throw new Error('DATABASE_URL is not configured on the server.');
  }
  return false;
}

function wrapDbError(context: string, error: unknown): never {
  const info = describeSafeDbError(error);
  console.error(`[DB:${context}]`, info);
  const wrapped = new Error(
    `Database query failed (${info.category}${info.code ? `:${info.code}` : ''}).`,
    { cause: error }
  ) as Error & { safeDbInfo?: typeof info };
  wrapped.safeDbInfo = info;
  throw wrapped;
}

function mapCategoryRow(row: typeof categories.$inferSelect): Category {
  return {
    id: row.id,
    name: row.name,
    englishName: row.englishName,
    slug: row.slug,
    description: row.description,
    image: row.image,
  };
}

function mapVariantRow(row: typeof productVariants.$inferSelect): ProductVariant {
  return {
    id: row.id,
    name: row.name,
    image: row.image,
    stock: row.stock,
    ...(row.price !== null && row.price !== undefined ? { price: Number(row.price) } : {}),
    sortOrder: row.sortOrder,
  };
}

function mapProductRow(
  row: typeof products.$inferSelect,
  variantRows?: Array<typeof productVariants.$inferSelect>
): Product {
  const mappedVariants = variantRows
    ? [...variantRows].sort((a, b) => a.sortOrder - b.sortOrder).map(mapVariantRow)
    : [];
  const hasRich = mappedVariants.length > 0;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.shortDescription,
    description: row.description,
    price: Number(row.price),
    originalPrice: row.originalPrice !== null ? Number(row.originalPrice) : undefined,
    categoryId: row.categoryId || '',
    brand: row.brand,
    image: row.image,
    variants: hasRich
      ? mappedVariants.map((v) => v.name)
      : Array.isArray(row.variants) && row.variants.length > 0
      ? row.variants
      : ['قياسي'],
    ...(hasRich ? { variantOptions: mappedVariants } : {}),
    notes: Array.isArray(row.notes) ? row.notes : undefined,
    inStock: hasRich ? mappedVariants.some((v) => v.stock > 0) : row.inStock,
    isBestSeller: row.isBestSeller,
    isNew: row.isNew,
    isFeatured: row.isFeatured,
    isDemo: Boolean(row.isDemo),
    createdAt: row.createdAt,
  };
}

export async function ensureVaselineRexonaDoveSeed(): Promise<void> {
  if (!assertDbReadyOrDevFallback() || !db) return;
  try {
    await db
      .insert(categories)
      .values({
        id: 'cat-personal-care',
        name: 'العناية الشخصية',
        englishName: 'Personal Care',
        slug: 'personal-care',
        description: 'مزيلات تعرق ومستحضرات حماية يومية منعشة وعالية الجودة.',
        image: '/assets/products/rexona-spray.webp',
        sortOrder: 2,
      })
      .onConflictDoNothing();

    const vrdProducts = initialProducts.filter((p) => p.id.startsWith('prod-vrd-'));
    for (const p of vrdProducts) {
      const existing = await db
        .select({ id: products.id })
        .from(products)
        .where(eq(products.id, p.id))
        .limit(1);
      if (existing.length > 0) continue;

      const catCheck = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.id, p.categoryId))
        .limit(1);
      const fallbackCat = catCheck[0]?.id ?? null;

      await db.transaction(async (tx) => {
        await tx
          .insert(products)
          .values({
            id: p.id,
            name: p.name,
            slug: p.slug,
            shortDescription: p.shortDescription,
            description: p.description,
            price: p.price,
            originalPrice: p.originalPrice ?? null,
            categoryId: fallbackCat,
            brand: p.brand,
            image: p.image,
            variants: p.variants,
            notes: p.notes ?? null,
            inStock: p.inStock,
            isBestSeller: p.isBestSeller,
            isNew: p.isNew,
            isFeatured: p.isFeatured,
            isDemo: false,
            createdAt: p.createdAt,
          })
          .onConflictDoNothing();

        const vOpts = p.variantOptions ?? [];
        for (let i = 0; i < vOpts.length; i++) {
          const v = vOpts[i];
          await tx
            .insert(productVariants)
            .values({
              id: v.id,
              productId: p.id,
              name: v.name,
              image: v.image,
              stock: v.stock,
              price: v.price ?? null,
              sortOrder: v.sortOrder ?? i,
            })
            .onConflictDoNothing();
        }
      });
    }
  } catch (error) {
    console.error('[DB:ensureVaselineRexonaDoveSeed]', error);
  }
}

export async function ensureVariantSchemaAndDemoSeed(): Promise<void> {
  if (!assertDbReadyOrDevFallback() || !db) return;
  try {
    await ensureVaselineRexonaDoveSeed();

    await db.execute(
      sql`ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "is_demo" boolean NOT NULL DEFAULT false`
    );
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "product_variants" (
        "id" text PRIMARY KEY NOT NULL,
        "product_id" text NOT NULL REFERENCES "products"("id") ON DELETE cascade,
        "name" text NOT NULL,
        "image" text NOT NULL DEFAULT '',
        "stock" integer NOT NULL DEFAULT 0,
        "price" double precision,
        "sort_order" integer NOT NULL DEFAULT 0,
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `);
    await db.execute(
      sql`CREATE INDEX IF NOT EXISTS "product_variants_product_id_idx" ON "product_variants" ("product_id")`
    );
    await db.execute(
      sql`ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "client_request_id" text`
    );
    await db.execute(
      sql`CREATE UNIQUE INDEX IF NOT EXISTS "orders_client_request_id_idx" ON "orders" ("client_request_id") WHERE "client_request_id" IS NOT NULL`
    );
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "contact_messages" (
        "id" text PRIMARY KEY NOT NULL,
        "client_request_id" text,
        "customer_name" text NOT NULL,
        "phone" text NOT NULL,
        "subject" text NOT NULL DEFAULT '',
        "message" text NOT NULL,
        "status" text NOT NULL DEFAULT 'new',
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `);
    await db.execute(
      sql`CREATE UNIQUE INDEX IF NOT EXISTS "contact_messages_client_request_id_idx" ON "contact_messages" ("client_request_id") WHERE "client_request_id" IS NOT NULL`
    );
    await db.execute(sql`CREATE SEQUENCE IF NOT EXISTS "order_number_seq" START WITH 1043`);
    await db.execute(sql`
      SELECT setval(
        'order_number_seq',
        GREATEST(
          1042,
          COALESCE(
            (SELECT MAX(CAST(SUBSTRING(order_number FROM '^BR-([0-9]+)$') AS integer)) FROM orders WHERE order_number ~ '^BR-[0-9]+$'),
            1042
          )
        ),
        true
      )
    `);

    const flagRows = await db
      .select({ id: siteContentTable.id })
      .from(siteContentTable)
      .where(eq(siteContentTable.id, DEMO_DOVE_SEED_FLAG_ID))
      .limit(1);

    if (flagRows.length > 0) return;

    const existingDemo = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, demoDoveProduct.id))
      .limit(1);

    if (existingDemo.length === 0) {
      const catCheck = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.id, demoDoveProduct.categoryId))
        .limit(1);
      const fallbackCat = catCheck[0]?.id ?? null;

      await db.transaction(async (tx) => {
        await tx
          .insert(products)
          .values({
            id: demoDoveProduct.id,
            name: demoDoveProduct.name,
            slug: demoDoveProduct.slug,
            shortDescription: demoDoveProduct.shortDescription,
            description: demoDoveProduct.description,
            price: demoDoveProduct.price,
            originalPrice: null,
            categoryId: fallbackCat,
            brand: demoDoveProduct.brand,
            image: demoDoveProduct.image,
            variants: demoDoveProduct.variants,
            notes: demoDoveProduct.notes ?? null,
            inStock: true,
            isBestSeller: demoDoveProduct.isBestSeller,
            isNew: demoDoveProduct.isNew,
            isFeatured: demoDoveProduct.isFeatured,
            isDemo: true,
            createdAt: demoDoveProduct.createdAt,
          })
          .onConflictDoNothing();

        const variants = demoDoveProduct.variantOptions ?? [];
        for (let i = 0; i < variants.length; i++) {
          const v = variants[i];
          await tx
            .insert(productVariants)
            .values({
              id: v.id,
              productId: demoDoveProduct.id,
              name: v.name,
              image: v.image,
              stock: v.stock,
              price: v.price ?? null,
              sortOrder: v.sortOrder ?? i,
            })
            .onConflictDoNothing();
        }
      });
    }

    await db
      .insert(siteContentTable)
      .values({
        id: DEMO_DOVE_SEED_FLAG_ID,
        data: { marker: 'seeded' } as unknown as SiteContent,
        updatedAt: new Date(),
      })
      .onConflictDoNothing();
  } catch (error) {
    wrapDbError('ensureVariantSchemaAndDemoSeed', error);
  }
}

export async function ensureWhatsappNumberUpdate(): Promise<void> {
  if (!assertDbReadyOrDevFallback() || !db) return;
  const OLD_NUMBER = '213782296065';
  const NEW_NUMBER = '249964892079';
  try {
    const rows = await db
      .select()
      .from(siteContentTable)
      .where(eq(siteContentTable.id, 'default'))
      .limit(1);
    const current = rows[0]?.data;
    if (!current) return;

    const oldWhatsappDigits = (current.whatsapp || '').replace(/[^\d]/g, '');
    const oldPhoneDigits = (current.phone || '').replace(/[^\d]/g, '');
    const needsWhatsappUpdate = oldWhatsappDigits === OLD_NUMBER;
    const needsPhoneUpdate = oldPhoneDigits === OLD_NUMBER;

    if (!needsWhatsappUpdate && !needsPhoneUpdate) return;

    const updated: SiteContent = {
      ...current,
      ...(needsWhatsappUpdate ? { whatsapp: NEW_NUMBER } : {}),
      ...(needsPhoneUpdate ? { phone: NEW_NUMBER } : {}),
    };

    await db
      .update(siteContentTable)
      .set({ data: updated, updatedAt: new Date() })
      .where(eq(siteContentTable.id, 'default'));
  } catch (error) {
    wrapDbError('ensureWhatsappNumberUpdate', error);
  }
}

export async function clearAllLoginAttemptsOnce(flagId: string): Promise<void> {
  if (!assertDbReadyOrDevFallback() || !db) {
    memLoginAttempts.clear();
    return;
  }
  try {
    const existing = await db
      .select({ id: siteContentTable.id })
      .from(siteContentTable)
      .where(eq(siteContentTable.id, flagId))
      .limit(1);
    if (existing.length > 0) return;

    await db.delete(adminLoginAttempts);
    await db
      .insert(siteContentTable)
      .values({
        id: flagId,
        data: { marker: 'reset' } as unknown as SiteContent,
        updatedAt: new Date(),
      })
      .onConflictDoNothing();
  } catch (error) {
    console.error('[DB:clearAllLoginAttemptsOnce]', error);
  }
}

export async function getOrCreateUser(uid: string, email: string) {
  if (!assertDbReadyOrDevFallback() || !db) {
    return {
      id: 1,
      uid,
      email: email.trim().toLowerCase(),
      role: email.trim().toLowerCase() === INITIAL_ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer',
      createdAt: new Date(),
    };
  }
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const isInitialAdmin = normalizedEmail === INITIAL_ADMIN_EMAIL.toLowerCase();

    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing[0]) {
      const nextRole =
        isInitialAdmin && existing[0].role !== 'admin' ? 'admin' : existing[0].role;
      const updated = await db
        .update(users)
        .set({ email: normalizedEmail, role: nextRole })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        role: isInitialAdmin ? 'admin' : 'customer',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          ...(isInitialAdmin ? { role: 'admin' } : {}),
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    wrapDbError('getOrCreateUser', error);
  }
}

export async function listCategories(): Promise<Category[]> {
  if (!assertDbReadyOrDevFallback() || !db) return [...memCategories];
  try {
    const rows = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.createdAt));
    return rows.map(mapCategoryRow);
  } catch (error) {
    wrapDbError('listCategories', error);
  }
}

export async function createCategory(cat: Category): Promise<Category> {
  if (!assertDbReadyOrDevFallback() || !db) {
    memCategories.push(cat);
    return cat;
  }
  try {
    const [row] = await db
      .insert(categories)
      .values({
        id: cat.id,
        name: cat.name,
        englishName: cat.englishName,
        slug: cat.slug,
        description: cat.description,
        image: cat.image,
      })
      .returning();
    return mapCategoryRow(row);
  } catch (error) {
    wrapDbError('createCategory', error);
  }
}

export async function updateCategoryById(
  id: string,
  updates: Partial<Omit<Category, 'id'>>
): Promise<Category | null> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memCategories.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    memCategories[idx] = { ...memCategories[idx], ...updates };
    return memCategories[idx];
  }
  try {
    const [row] = await db
      .update(categories)
      .set({
        ...(updates.name !== undefined ? { name: updates.name } : {}),
        ...(updates.englishName !== undefined ? { englishName: updates.englishName } : {}),
        ...(updates.slug !== undefined ? { slug: updates.slug } : {}),
        ...(updates.description !== undefined ? { description: updates.description } : {}),
        ...(updates.image !== undefined ? { image: updates.image } : {}),
      })
      .where(eq(categories.id, id))
      .returning();
    return row ? mapCategoryRow(row) : null;
  } catch (error) {
    wrapDbError('updateCategoryById', error);
  }
}

export async function deleteCategoryById(id: string): Promise<boolean> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memCategories.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    memCategories.splice(idx, 1);
    return true;
  }
  try {
    const deleted = await db
      .delete(categories)
      .where(eq(categories.id, id))
      .returning({ id: categories.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteCategoryById', error);
  }
}

export async function listProducts(): Promise<Product[]> {
  if (!assertDbReadyOrDevFallback() || !db) return [...memProducts];
  try {
    const rows = await db.select().from(products).orderBy(desc(products.createdAt));
    if (rows.length === 0) return [];
    const prodIds = rows.map((r) => r.id);
    const variantRows = await db
      .select()
      .from(productVariants)
      .where(inArray(productVariants.productId, prodIds))
      .orderBy(asc(productVariants.sortOrder));

    const variantsByProduct = new Map<string, Array<typeof productVariants.$inferSelect>>();
    for (const v of variantRows) {
      const list = variantsByProduct.get(v.productId) ?? [];
      list.push(v);
      variantsByProduct.set(v.productId, list);
    }

    return rows.map((row) => mapProductRow(row, variantsByProduct.get(row.id)));
  } catch (error) {
    wrapDbError('listProducts', error);
  }
}

export async function createProduct(prod: Product): Promise<Product> {
  if (!assertDbReadyOrDevFallback() || !db) {
    memProducts.unshift(prod);
    return prod;
  }
  try {
    const richVariants = Array.isArray(prod.variantOptions) ? prod.variantOptions : [];
    const hasRich = richVariants.length > 0;
    const computedInStock = hasRich
      ? richVariants.some((v) => v.stock > 0)
      : prod.inStock;
    const computedVariantNames = hasRich
      ? richVariants.map((v) => v.name)
      : prod.variants.length > 0
      ? prod.variants
      : ['قياسي'];

    return await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(products)
        .values({
          id: prod.id,
          name: prod.name,
          slug: prod.slug,
          shortDescription: prod.shortDescription,
          description: prod.description,
          price: prod.price,
          originalPrice: prod.originalPrice ?? null,
          categoryId: prod.categoryId || null,
          brand: prod.brand,
          image: prod.image,
          variants: computedVariantNames,
          notes: prod.notes ?? null,
          inStock: computedInStock,
          isBestSeller: prod.isBestSeller,
          isNew: prod.isNew,
          isFeatured: prod.isFeatured,
          isDemo: Boolean(prod.isDemo),
          createdAt: prod.createdAt,
        })
        .returning();

      const insertedVariants: Array<typeof productVariants.$inferSelect> = [];
      for (let i = 0; i < richVariants.length; i++) {
        const v = richVariants[i];
        const [vr] = await tx
          .insert(productVariants)
          .values({
            id: v.id || `var-${prod.id}-${i}-${Date.now().toString(36)}`,
            productId: prod.id,
            name: v.name.trim(),
            image: (v.image || prod.image || '').trim(),
            stock: Math.max(0, Math.floor(v.stock)),
            price: typeof v.price === 'number' && v.price > 0 ? v.price : null,
            sortOrder: v.sortOrder ?? i,
          })
          .returning();
        insertedVariants.push(vr);
      }

      return mapProductRow(row, insertedVariants);
    });
  } catch (error) {
    wrapDbError('createProduct', error);
  }
}

export async function updateProductById(
  id: string,
  updates: Partial<Omit<Product, 'id'>>
): Promise<Product | null> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memProducts.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    memProducts[idx] = { ...memProducts[idx], ...updates };
    return memProducts[idx];
  }
  try {
    return await db.transaction(async (tx) => {
      const hasVariantUpdate = updates.variantOptions !== undefined;
      const incomingVariants = hasVariantUpdate ? updates.variantOptions ?? [] : [];
      const hasRich = incomingVariants.length > 0;

      const [row] = await tx
        .update(products)
        .set({
          ...(updates.name !== undefined ? { name: updates.name } : {}),
          ...(updates.slug !== undefined ? { slug: updates.slug } : {}),
          ...(updates.shortDescription !== undefined
            ? { shortDescription: updates.shortDescription }
            : {}),
          ...(updates.description !== undefined ? { description: updates.description } : {}),
          ...(updates.price !== undefined ? { price: updates.price } : {}),
          ...(updates.originalPrice !== undefined
            ? { originalPrice: updates.originalPrice ?? null }
            : {}),
          ...(updates.categoryId !== undefined ? { categoryId: updates.categoryId || null } : {}),
          ...(updates.brand !== undefined ? { brand: updates.brand } : {}),
          ...(updates.image !== undefined ? { image: updates.image } : {}),
          ...(hasVariantUpdate
            ? {
                variants: hasRich
                  ? incomingVariants.map((v) => v.name.trim())
                  : updates.variants && updates.variants.length > 0
                  ? updates.variants
                  : ['قياسي'],
                ...(hasRich
                  ? { inStock: incomingVariants.some((v) => v.stock > 0) }
                  : {}),
              }
            : updates.variants !== undefined
            ? { variants: updates.variants }
            : {}),
          ...(updates.notes !== undefined ? { notes: updates.notes ?? null } : {}),
          ...(!hasRich && updates.inStock !== undefined ? { inStock: updates.inStock } : {}),
          ...(updates.isBestSeller !== undefined ? { isBestSeller: updates.isBestSeller } : {}),
          ...(updates.isNew !== undefined ? { isNew: updates.isNew } : {}),
          ...(updates.isFeatured !== undefined ? { isFeatured: updates.isFeatured } : {}),
          ...(updates.isDemo !== undefined ? { isDemo: updates.isDemo } : {}),
        })
        .where(eq(products.id, id))
        .returning();

      if (!row) return null;

      let finalVariantRows: Array<typeof productVariants.$inferSelect>;
      if (hasVariantUpdate) {
        await tx.delete(productVariants).where(eq(productVariants.productId, id));
        finalVariantRows = [];
        for (let i = 0; i < incomingVariants.length; i++) {
          const v = incomingVariants[i];
          const [vr] = await tx
            .insert(productVariants)
            .values({
              id: v.id || `var-${id}-${i}-${Date.now().toString(36)}`,
              productId: id,
              name: v.name.trim(),
              image: (v.image || row.image || '').trim(),
              stock: Math.max(0, Math.floor(v.stock)),
              price: typeof v.price === 'number' && v.price > 0 ? v.price : null,
              sortOrder: i,
            })
            .returning();
          finalVariantRows.push(vr);
        }
      } else {
        finalVariantRows = await tx
          .select()
          .from(productVariants)
          .where(eq(productVariants.productId, id))
          .orderBy(asc(productVariants.sortOrder));
      }

      return mapProductRow(row, finalVariantRows);
    });
  } catch (error) {
    wrapDbError('updateProductById', error);
  }
}

export async function getProductWithVariantsById(id: string): Promise<Product | null> {
  if (!assertDbReadyOrDevFallback() || !db) return memProducts.find((p) => p.id === id) ?? null;
  try {
    const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    if (!row) return null;
    const variantRows = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, id))
      .orderBy(asc(productVariants.sortOrder));
    return mapProductRow(row, variantRows);
  } catch (error) {
    wrapDbError('getProductWithVariantsById', error);
  }
}

export async function collectAllReferencedImageUrls(
  excludeProductId?: string
): Promise<Set<string>> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const urls = new Set<string>();
    for (const p of memProducts) {
      if (excludeProductId && p.id === excludeProductId) continue;
      if (p.image?.trim()) urls.add(p.image.trim());
      if (Array.isArray(p.variantOptions)) {
        for (const v of p.variantOptions) {
          if (v.image?.trim()) urls.add(v.image.trim());
        }
      }
    }
    for (const c of memCategories) {
      if (c.image?.trim()) urls.add(c.image.trim());
    }
    if (memSiteContent.heroImage?.trim()) urls.add(memSiteContent.heroImage.trim());
    return urls;
  }

  try {
    const urls = new Set<string>();

    const prodRows = excludeProductId
      ? await db
          .select({ image: products.image })
          .from(products)
          .where(ne(products.id, excludeProductId))
      : await db.select({ image: products.image }).from(products);
    for (const r of prodRows) {
      if (r.image && r.image.trim()) urls.add(r.image.trim());
    }

    const variantRows = excludeProductId
      ? await db
          .select({ image: productVariants.image })
          .from(productVariants)
          .where(ne(productVariants.productId, excludeProductId))
      : await db.select({ image: productVariants.image }).from(productVariants);
    for (const v of variantRows) {
      if (v.image && v.image.trim()) urls.add(v.image.trim());
    }

    const catRows = await db.select({ image: categories.image }).from(categories);
    for (const c of catRows) {
      if (c.image && c.image.trim()) urls.add(c.image.trim());
    }

    const content = await getSiteContent();
    if (content?.heroImage && content.heroImage.trim()) {
      urls.add(content.heroImage.trim());
    }

    return urls;
  } catch (error) {
    wrapDbError('collectAllReferencedImageUrls', error);
  }
}

export async function deleteProductById(id: string): Promise<boolean> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memProducts.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    memProducts.splice(idx, 1);
    return true;
  }
  try {
    const deleted = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning({ id: products.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteProductById', error);
  }
}

export async function getSiteContent(): Promise<SiteContent | null> {
  if (!assertDbReadyOrDevFallback() || !db) return { ...memSiteContent };
  try {
    const rows = await db
      .select()
      .from(siteContentTable)
      .where(eq(siteContentTable.id, 'default'))
      .limit(1);
    return rows[0]?.data ?? null;
  } catch (error) {
    wrapDbError('getSiteContent', error);
  }
}

export async function saveSiteContent(data: SiteContent): Promise<SiteContent> {
  if (!assertDbReadyOrDevFallback() || !db) {
    memSiteContent = { ...data };
    return memSiteContent;
  }
  try {
    const [row] = await db
      .insert(siteContentTable)
      .values({ id: 'default', data, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteContentTable.id,
        set: { data, updatedAt: new Date() },
      })
      .returning();
    return row.data;
  } catch (error) {
    wrapDbError('saveSiteContent', error);
  }
}

export async function listOrders(): Promise<Order[]> {
  if (!assertDbReadyOrDevFallback() || !db) return [...memOrders];
  try {
    const orderRows = await db.select().from(orders).orderBy(desc(orders.createdAt));
    if (orderRows.length === 0) return [];

    const orderIds = orderRows.map((o) => o.id);
    const itemRows = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    const itemsByOrder = new Map<string, OrderItem[]>();
    for (const row of itemRows) {
      const list = itemsByOrder.get(row.orderId) ?? [];
      list.push({
        productId: row.productId || '',
        productName: row.productName,
        variant: row.variant,
        price: Number(row.price),
        quantity: row.quantity,
        image: row.image,
      });
      itemsByOrder.set(row.orderId, list);
    }

    return orderRows.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customer: {
        fullName: o.customerFullName,
        phone: o.customerPhone,
        state: o.customerState,
        city: o.customerCity,
        address: o.customerAddress,
        paymentMethod: (o.customerPaymentMethod as PaymentMethod | null) ?? undefined,
        notes: o.customerNotes ?? undefined,
      },
      items: itemsByOrder.get(o.id) ?? [],
      total: Number(o.total),
      status: o.status as OrderStatus,
      createdAt: o.createdAt.toISOString(),
    }));
  } catch (error) {
    wrapDbError('listOrders', error);
  }
}

export async function listCustomers() {
  if (!assertDbReadyOrDevFallback() || !db) return [...memCustomers];
  try {
    return await db.select().from(customers).orderBy(desc(customers.updatedAt));
  } catch (error) {
    wrapDbError('listCustomers', error);
  }
}

export async function createOrderFromCheckout(
  customer: CustomerInfo,
  requestedItems: { productId: string; variant: string; quantity: number }[],
  clientRequestId?: string
): Promise<{ order: Order; deduplicated: boolean }> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const resolvedItems: OrderItem[] = [];
    for (const item of requestedItems) {
      const prod = memProducts.find((p) => p.id === item.productId);
      if (!prod) continue;
      const qty = Math.max(1, Math.min(99, Math.floor(item.quantity)));
      resolvedItems.push({
        productId: prod.id,
        productName: prod.name,
        variant: item.variant.trim() || prod.variants[0] || 'قياسي',
        price: Number(prod.price),
        quantity: qty,
        image: prod.image,
      });
    }
    if (resolvedItems.length === 0) throw new Error('NO_VALID_ITEMS');
    const total = resolvedItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const newOrder: Order = {
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderNumber: `BR-${Math.floor(1000 + Math.random() * 9000)}`,
      customer,
      items: resolvedItems,
      total,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    memOrders.unshift(newOrder);
    memCustomers.unshift({
      id: memCustomers.length + 1,
      fullName: customer.fullName,
      phone: customer.phone,
      state: customer.state,
      city: customer.city,
      address: customer.address,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return { order: newOrder, deduplicated: false };
  }

  try {
    const cleanRequestId = clientRequestId?.trim() || null;

    return await db.transaction(async (tx) => {
      if (cleanRequestId) {
        const existingOrders = await tx
          .select()
          .from(orders)
          .where(eq(orders.clientRequestId, cleanRequestId))
          .limit(1);
        const existing = existingOrders[0];
        if (existing) {
          const existingItems = await tx
            .select()
            .from(orderItems)
            .where(eq(orderItems.orderId, existing.id));
          return {
            deduplicated: true,
            order: {
              id: existing.id,
              orderNumber: existing.orderNumber,
              customer: {
                fullName: existing.customerFullName,
                phone: existing.customerPhone,
                state: existing.customerState,
                city: existing.customerCity,
                address: existing.customerAddress,
                paymentMethod: (existing.customerPaymentMethod as PaymentMethod | null) ?? undefined,
                notes: existing.customerNotes ?? undefined,
              },
              items: existingItems.map((it) => ({
                productId: it.productId || '',
                productName: it.productName,
                variant: it.variant,
                price: Number(it.price),
                quantity: it.quantity,
                image: it.image,
              })),
              total: Number(existing.total),
              status: existing.status as OrderStatus,
              createdAt: existing.createdAt.toISOString(),
            },
          };
        }
      }

      const productIds = Array.from(new Set(requestedItems.map((i) => i.productId)));
      const dbProducts = await tx
        .select()
        .from(products)
        .where(inArray(products.id, productIds));

      const variantRows = productIds.length
        ? await tx
            .select()
            .from(productVariants)
            .where(inArray(productVariants.productId, productIds))
            .orderBy(asc(productVariants.sortOrder))
        : [];

      const variantsByProduct = new Map<string, Array<typeof productVariants.$inferSelect>>();
      for (const vr of variantRows) {
        const list = variantsByProduct.get(vr.productId) ?? [];
        list.push(vr);
        variantsByProduct.set(vr.productId, list);
      }

      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      const resolvedItems: OrderItem[] = [];
      const affectedProductIds = new Set<string>();

      for (const item of requestedItems) {
        const prod = productMap.get(item.productId);
        if (!prod) continue;
        const qty = Math.max(1, Math.min(99, Math.floor(item.quantity)));
        const prodVariants = variantsByProduct.get(prod.id) ?? [];

        if (prodVariants.length > 0) {
          const requestedVariantName = item.variant.trim();
          const matchedVariant =
            prodVariants.find((v) => v.name === requestedVariantName) ??
            (requestedVariantName === '' ? prodVariants[0] : undefined);

          if (!matchedVariant) {
            const err = new Error('INVALID_VARIANT') as Error & { variantName?: string };
            err.variantName = requestedVariantName || prod.name;
            throw err;
          }

          const decremented = await tx
            .update(productVariants)
            .set({ stock: sql`${productVariants.stock} - ${qty}` })
            .where(
              and(
                eq(productVariants.id, matchedVariant.id),
                sql`${productVariants.stock} >= ${qty}`
              )
            )
            .returning({ id: productVariants.id });

          if (decremented.length === 0) {
            const err = new Error('INSUFFICIENT_STOCK') as Error & { variantName?: string };
            err.variantName = `${prod.name} (${matchedVariant.name})`;
            throw err;
          }

          affectedProductIds.add(prod.id);
          const effectivePrice =
            matchedVariant.price !== null &&
            matchedVariant.price !== undefined &&
            Number(matchedVariant.price) > 0
              ? Number(matchedVariant.price)
              : Number(prod.price);

          resolvedItems.push({
            productId: prod.id,
            productName: prod.name,
            variant: matchedVariant.name,
            price: effectivePrice,
            quantity: qty,
            image: matchedVariant.image || prod.image,
          });
        } else {
          if (!prod.inStock) {
            const err = new Error('INSUFFICIENT_STOCK') as Error & { variantName?: string };
            err.variantName = prod.name;
            throw err;
          }
          resolvedItems.push({
            productId: prod.id,
            productName: prod.name,
            variant: item.variant.trim() || prod.variants?.[0] || 'قياسي',
            price: Number(prod.price),
            quantity: qty,
            image: prod.image,
          });
        }
      }

      if (resolvedItems.length === 0) {
        throw new Error('NO_VALID_ITEMS');
      }

      for (const prodId of affectedProductIds) {
        const remaining = await tx
          .select({ stock: productVariants.stock })
          .from(productVariants)
          .where(eq(productVariants.productId, prodId));
        const anyInStock = remaining.some((r) => r.stock > 0);
        await tx.update(products).set({ inStock: anyInStock }).where(eq(products.id, prodId));
      }

      const total = resolvedItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
      const cleanPhone = customer.phone.trim();

      const [savedCustomer] = await tx
        .insert(customers)
        .values({
          fullName: customer.fullName.trim(),
          phone: cleanPhone,
          state: customer.state.trim(),
          city: customer.city.trim(),
          address: customer.address.trim(),
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: customers.phone,
          set: {
            fullName: customer.fullName.trim(),
            state: customer.state.trim(),
            city: customer.city.trim(),
            address: customer.address.trim(),
            updatedAt: new Date(),
          },
        })
        .returning();

      const seqRes = await tx.execute(sql`SELECT nextval('order_number_seq') AS num`);
      const seqRow = (seqRes.rows?.[0] ?? {}) as { num?: string | number };
      const nextSeqNum = Number(seqRow.num) || Math.floor(Date.now() / 1000);
      const orderId = `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const orderNumber = `BR-${nextSeqNum}`;

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          id: orderId,
          orderNumber,
          clientRequestId: cleanRequestId,
          customerId: savedCustomer.id,
          customerFullName: customer.fullName.trim(),
          customerPhone: cleanPhone,
          customerState: customer.state.trim(),
          customerCity: customer.city.trim(),
          customerAddress: customer.address.trim(),
          customerPaymentMethod: customer.paymentMethod ?? null,
          customerNotes: customer.notes?.trim() || null,
          total,
          status: 'new',
        })
        .returning();

      await tx.insert(orderItems).values(
        resolvedItems.map((it) => ({
          orderId: createdOrder.id,
          productId: it.productId || null,
          productName: it.productName,
          variant: it.variant,
          price: it.price,
          quantity: it.quantity,
          image: it.image,
        }))
      );

      return {
        deduplicated: false,
        order: {
          id: createdOrder.id,
          orderNumber: createdOrder.orderNumber,
          customer: {
            fullName: createdOrder.customerFullName,
            phone: createdOrder.customerPhone,
            state: createdOrder.customerState,
            city: createdOrder.customerCity,
            address: createdOrder.customerAddress,
            paymentMethod: (createdOrder.customerPaymentMethod as PaymentMethod | null) ?? undefined,
            notes: createdOrder.customerNotes ?? undefined,
          },
          items: resolvedItems,
          total: Number(createdOrder.total),
          status: createdOrder.status as OrderStatus,
          createdAt: createdOrder.createdAt.toISOString(),
        },
      };
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'NO_VALID_ITEMS' ||
        error.message === 'INSUFFICIENT_STOCK' ||
        error.message === 'INVALID_VARIANT')
    ) {
      throw error;
    }
    wrapDbError('createOrderFromCheckout', error);
  }
}

export async function updateOrderStatusById(
  id: string,
  status: OrderStatus
): Promise<boolean> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const ord = memOrders.find((o) => o.id === id);
    if (!ord) return false;
    ord.status = status;
    return true;
  }
  try {
    const updated = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning({ id: orders.id });
    return updated.length > 0;
  } catch (error) {
    wrapDbError('updateOrderStatusById', error);
  }
}

export async function deleteOrderById(id: string): Promise<boolean> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const idx = memOrders.findIndex((o) => o.id === id);
    if (idx === -1) return false;
    memOrders.splice(idx, 1);
    return true;
  }
  try {
    const deleted = await db
      .delete(orders)
      .where(eq(orders.id, id))
      .returning({ id: orders.id });
    return deleted.length > 0;
  } catch (error) {
    wrapDbError('deleteOrderById', error);
  }
}

export async function createContactMessage(
  input: {
    customerName: string;
    phone: string;
    subject: string;
    message: string;
  },
  clientRequestId?: string
): Promise<{ message: CustomerMessage; deduplicated: boolean }> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const msg: CustomerMessage = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    memMessages.unshift(msg);
    return { message: msg, deduplicated: false };
  }
  try {
    const cleanRequestId = clientRequestId?.trim() || null;

    if (cleanRequestId) {
      const existing = await db
        .select()
        .from(contactMessages)
        .where(eq(contactMessages.clientRequestId, cleanRequestId))
        .limit(1);
      if (existing[0]) {
        const row = existing[0];
        return {
          deduplicated: true,
          message: {
            id: row.id,
            customerName: row.customerName,
            phone: row.phone,
            subject: row.subject,
            message: row.message,
            status: row.status as MessageStatus,
            createdAt: row.createdAt.toISOString(),
          },
        };
      }
    }

    const msgId = `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const [inserted] = await db
      .insert(contactMessages)
      .values({
        id: msgId,
        clientRequestId: cleanRequestId,
        customerName: input.customerName.trim(),
        phone: input.phone.trim(),
        subject: input.subject.trim(),
        message: input.message.trim(),
        status: 'new',
      })
      .returning();

    return {
      deduplicated: false,
      message: {
        id: inserted.id,
        customerName: inserted.customerName,
        phone: inserted.phone,
        subject: inserted.subject,
        message: inserted.message,
        status: inserted.status as MessageStatus,
        createdAt: inserted.createdAt.toISOString(),
      },
    };
  } catch (error) {
    wrapDbError('createContactMessage', error);
  }
}

export async function listContactMessages(): Promise<CustomerMessage[]> {
  if (!assertDbReadyOrDevFallback() || !db) return [...memMessages];
  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
    return rows.map((row) => ({
      id: row.id,
      customerName: row.customerName,
      phone: row.phone,
      subject: row.subject,
      message: row.message,
      status: row.status as MessageStatus,
      createdAt: row.createdAt.toISOString(),
    }));
  } catch (error) {
    wrapDbError('listContactMessages', error);
  }
}

export async function updateContactMessageStatusById(
  id: string,
  status: MessageStatus
): Promise<boolean> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const m = memMessages.find((msg) => msg.id === id);
    if (!m) return false;
    m.status = status;
    return true;
  }
  try {
    const updated = await db
      .update(contactMessages)
      .set({ status })
      .where(eq(contactMessages.id, id))
      .returning({ id: contactMessages.id });
    return updated.length > 0;
  } catch (error) {
    wrapDbError('updateContactMessageStatusById', error);
  }
}

export async function seedDatabase(
  seedCategories: Category[],
  seedProducts: Product[],
  seedOrders: Order[],
  seedSiteContent: SiteContent,
  forceReset = false
) {
  if (!assertDbReadyOrDevFallback() || !db) return;
  try {
    if (forceReset) {
      await db.delete(orderItems);
      await db.delete(orders);
      await db.delete(products);
      await db.delete(categories);
      await db.delete(customers);
      await db.delete(siteContentTable);
    }

    const existingCats = await db.select({ id: categories.id }).from(categories).limit(1);
    if (existingCats.length === 0 || forceReset) {
      for (let i = 0; i < seedCategories.length; i++) {
        const c = seedCategories[i];
        await db
          .insert(categories)
          .values({
            id: c.id,
            name: c.name,
            englishName: c.englishName,
            slug: c.slug,
            description: c.description,
            image: c.image,
            sortOrder: i,
          })
          .onConflictDoNothing();
      }
    }

    const existingProds = await db.select({ id: products.id }).from(products).limit(1);
    if (existingProds.length === 0 || forceReset) {
      for (const p of seedProducts) {
        await db
          .insert(products)
          .values({
            id: p.id,
            name: p.name,
            slug: p.slug,
            shortDescription: p.shortDescription,
            description: p.description,
            price: p.price,
            originalPrice: p.originalPrice ?? null,
            categoryId: p.categoryId || null,
            brand: p.brand,
            image: p.image,
            variants: p.variants,
            notes: p.notes ?? null,
            inStock: p.inStock,
            isBestSeller: p.isBestSeller,
            isNew: p.isNew,
            isFeatured: p.isFeatured,
            createdAt: p.createdAt,
          })
          .onConflictDoNothing();
      }
    }

    const existingOrders = await db.select({ id: orders.id }).from(orders).limit(1);
    if (existingOrders.length === 0 || forceReset) {
      for (const o of seedOrders) {
        const [cust] = await db
          .insert(customers)
          .values({
            fullName: o.customer.fullName,
            phone: o.customer.phone,
            state: o.customer.state,
            city: o.customer.city,
            address: o.customer.address,
          })
          .onConflictDoUpdate({
            target: customers.phone,
            set: { fullName: o.customer.fullName, updatedAt: new Date() },
          })
          .returning();

        await db
          .insert(orders)
          .values({
            id: o.id,
            orderNumber: o.orderNumber,
            customerId: cust.id,
            customerFullName: o.customer.fullName,
            customerPhone: o.customer.phone,
            customerState: o.customer.state,
            customerCity: o.customer.city,
            customerAddress: o.customer.address,
            customerPaymentMethod: o.customer.paymentMethod ?? null,
            customerNotes: o.customer.notes ?? null,
            total: o.total,
            status: o.status,
            createdAt: new Date(o.createdAt),
          })
          .onConflictDoNothing();

        const existingItems = await db
          .select({ id: orderItems.id })
          .from(orderItems)
          .where(eq(orderItems.orderId, o.id))
          .limit(1);

        if (existingItems.length === 0) {
          await db.insert(orderItems).values(
            o.items.map((it) => ({
              orderId: o.id,
              productId: it.productId || null,
              productName: it.productName,
              variant: it.variant,
              price: it.price,
              quantity: it.quantity,
              image: it.image,
            }))
          );
        }
      }
    }

    const existingContent = await db
      .select({ id: siteContentTable.id })
      .from(siteContentTable)
      .where(eq(siteContentTable.id, 'default'))
      .limit(1);
    if (existingContent.length === 0 || forceReset) {
      await db
        .insert(siteContentTable)
        .values({ id: 'default', data: seedSiteContent, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteContentTable.id,
          set: { data: seedSiteContent, updatedAt: new Date() },
        });
    }
  } catch (error) {
    wrapDbError('seedDatabase', error);
  }
}

export async function getPrimaryAdminCredential() {
  if (!assertDbReadyOrDevFallback() || !db) return memAdminCredential;
  try {
    const rows = await db
      .select()
      .from(adminCredentials)
      .where(eq(adminCredentials.id, PRIMARY_ADMIN_ID))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('getPrimaryAdminCredential', error);
  }
}

export async function bootstrapPrimaryAdminCredential(passwordHash: string): Promise<boolean> {
  if (!assertDbReadyOrDevFallback() || !db) {
    if (memAdminCredential) return false;
    memAdminCredential = {
      id: PRIMARY_ADMIN_ID,
      passwordHash,
      role: 'admin',
      tokenVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return true;
  }
  try {
    const inserted = await db
      .insert(adminCredentials)
      .values({
        id: PRIMARY_ADMIN_ID,
        passwordHash,
        role: 'admin',
        tokenVersion: 1,
      })
      .onConflictDoNothing({ target: adminCredentials.id })
      .returning({ id: adminCredentials.id });
    return inserted.length > 0;
  } catch (error) {
    wrapDbError('bootstrapPrimaryAdminCredential', error);
  }
}

export async function rotatePrimaryAdminPassword(newPasswordHash: string): Promise<boolean> {
  if (!assertDbReadyOrDevFallback() || !db) {
    if (!memAdminCredential) return false;
    memAdminCredential.passwordHash = newPasswordHash;
    memAdminCredential.tokenVersion += 1;
    memAdminCredential.updatedAt = new Date();
    memSessions.clear();
    return true;
  }
  try {
    return await db.transaction(async (tx) => {
      const updated = await tx
        .update(adminCredentials)
        .set({
          passwordHash: newPasswordHash,
          tokenVersion: sql`${adminCredentials.tokenVersion} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(adminCredentials.id, PRIMARY_ADMIN_ID))
        .returning({ id: adminCredentials.id });

      if (updated.length === 0) return false;

      await tx.delete(adminSessions).where(eq(adminSessions.credentialId, PRIMARY_ADMIN_ID));
      return true;
    });
  } catch (error) {
    wrapDbError('rotatePrimaryAdminPassword', error);
  }
}

export async function createAdminSession(
  credentialId: string,
  tokenVersion: number,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  if (!assertDbReadyOrDevFallback() || !db) {
    memSessions.set(tokenHash, { credentialId, role: 'admin', tokenVersion, expiresAt });
    return;
  }
  try {
    await db.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()));
    await db.insert(adminSessions).values({
      id: tokenHash,
      credentialId,
      tokenVersion,
      expiresAt,
    });
  } catch (error) {
    wrapDbError('createAdminSession', error);
  }
}

export async function findValidAdminSession(tokenHash: string): Promise<{
  sessionId: string;
  credentialId: string;
  role: string;
  tokenVersion: number;
} | null> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const session = memSessions.get(tokenHash);
    if (!session || session.expiresAt.getTime() <= Date.now()) return null;
    if (session.role !== 'admin') return null;
    if (memAdminCredential && session.tokenVersion !== memAdminCredential.tokenVersion) {
      return null;
    }
    return {
      sessionId: tokenHash,
      credentialId: session.credentialId,
      role: session.role,
      tokenVersion: session.tokenVersion,
    };
  }
  try {
    const now = new Date();
    const rows = await db
      .select({
        sessionId: adminSessions.id,
        credentialId: adminCredentials.id,
        role: adminCredentials.role,
        sessionVersion: adminSessions.tokenVersion,
        credVersion: adminCredentials.tokenVersion,
        expiresAt: adminSessions.expiresAt,
      })
      .from(adminSessions)
      .innerJoin(adminCredentials, eq(adminSessions.credentialId, adminCredentials.id))
      .where(and(eq(adminSessions.id, tokenHash), gt(adminSessions.expiresAt, now)))
      .limit(1);

    const row = rows[0];
    if (!row) return null;
    if (row.role !== 'admin') return null;
    if (row.sessionVersion !== row.credVersion) return null;

    return {
      sessionId: row.sessionId,
      credentialId: row.credentialId,
      role: row.role,
      tokenVersion: row.credVersion,
    };
  } catch (error) {
    wrapDbError('findValidAdminSession', error);
  }
}

export async function deleteAdminSession(tokenHash: string): Promise<void> {
  if (!assertDbReadyOrDevFallback() || !db) {
    memSessions.delete(tokenHash);
    return;
  }
  try {
    await db.delete(adminSessions).where(eq(adminSessions.id, tokenHash));
  } catch (error) {
    wrapDbError('deleteAdminSession', error);
  }
}

export async function getLoginAttemptStatus(ipKey: string): Promise<{
  locked: boolean;
  retryAfterSeconds: number;
  failedCount: number;
}> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const attempt = memLoginAttempts.get(ipKey);
    if (!attempt) return { locked: false, retryAfterSeconds: 0, failedCount: 0 };
    const nowMs = Date.now();
    if (attempt.lockedUntil && attempt.lockedUntil.getTime() > nowMs) {
      return {
        locked: true,
        retryAfterSeconds: Math.max(1, Math.ceil((attempt.lockedUntil.getTime() - nowMs) / 1000)),
        failedCount: attempt.failedCount,
      };
    }
    if (nowMs - attempt.firstFailedAt.getTime() > LOGIN_WINDOW_MS) {
      memLoginAttempts.delete(ipKey);
      return { locked: false, retryAfterSeconds: 0, failedCount: 0 };
    }
    return { locked: false, retryAfterSeconds: 0, failedCount: attempt.failedCount };
  }

  try {
    const rows = await db
      .select()
      .from(adminLoginAttempts)
      .where(eq(adminLoginAttempts.ipKey, ipKey))
      .limit(1);
    const row = rows[0];
    if (!row) {
      return { locked: false, retryAfterSeconds: 0, failedCount: 0 };
    }

    const nowMs = Date.now();
    if (row.lockedUntil && row.lockedUntil.getTime() > nowMs) {
      return {
        locked: true,
        retryAfterSeconds: Math.max(1, Math.ceil((row.lockedUntil.getTime() - nowMs) / 1000)),
        failedCount: row.failedCount,
      };
    }

    if (nowMs - row.firstFailedAt.getTime() > LOGIN_WINDOW_MS) {
      await db.delete(adminLoginAttempts).where(eq(adminLoginAttempts.ipKey, ipKey));
      return { locked: false, retryAfterSeconds: 0, failedCount: 0 };
    }

    return { locked: false, retryAfterSeconds: 0, failedCount: row.failedCount };
  } catch (error) {
    wrapDbError('getLoginAttemptStatus', error);
  }
}

export async function recordFailedLoginAttempt(ipKey: string): Promise<{
  locked: boolean;
  retryAfterSeconds: number;
  failedCount: number;
}> {
  if (!assertDbReadyOrDevFallback() || !db) {
    const now = new Date();
    const existing = memLoginAttempts.get(ipKey);
    const withinWindow = existing && now.getTime() - existing.firstFailedAt.getTime() <= LOGIN_WINDOW_MS;
    const failedCount = withinWindow ? existing.failedCount + 1 : 1;
    const firstFailedAt = withinWindow ? existing.firstFailedAt : now;
    const lockedUntil =
      failedCount >= LOGIN_MAX_FAILURES ? new Date(now.getTime() + LOGIN_WINDOW_MS) : undefined;
    memLoginAttempts.set(ipKey, { failedCount, firstFailedAt, lockedUntil });
    return {
      locked: Boolean(lockedUntil),
      retryAfterSeconds: lockedUntil ? Math.ceil(LOGIN_WINDOW_MS / 1000) : 0,
      failedCount,
    };
  }

  try {
    const now = new Date();
    const existingRows = await db
      .select()
      .from(adminLoginAttempts)
      .where(eq(adminLoginAttempts.ipKey, ipKey))
      .limit(1);
    const existing = existingRows[0];
    const withinWindow =
      existing && now.getTime() - existing.firstFailedAt.getTime() <= LOGIN_WINDOW_MS;

    const failedCount = withinWindow ? existing.failedCount + 1 : 1;
    const firstFailedAt = withinWindow ? existing.firstFailedAt : now;
    const lockedUntil =
      failedCount >= LOGIN_MAX_FAILURES ? new Date(now.getTime() + LOGIN_WINDOW_MS) : null;

    await db
      .insert(adminLoginAttempts)
      .values({
        ipKey,
        failedCount,
        firstFailedAt,
        lockedUntil,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: adminLoginAttempts.ipKey,
        set: {
          failedCount,
          firstFailedAt,
          lockedUntil,
          updatedAt: now,
        },
      });

    return {
      locked: Boolean(lockedUntil),
      retryAfterSeconds: lockedUntil ? Math.ceil(LOGIN_WINDOW_MS / 1000) : 0,
      failedCount,
    };
  } catch (error) {
    wrapDbError('recordFailedLoginAttempt', error);
  }
}

export async function resetLoginAttempts(ipKey: string): Promise<void> {
  if (!assertDbReadyOrDevFallback() || !db) {
    memLoginAttempts.delete(ipKey);
    return;
  }
  try {
    await db.delete(adminLoginAttempts).where(eq(adminLoginAttempts.ipKey, ipKey));
  } catch (error) {
    wrapDbError('resetLoginAttempts', error);
  }
}
