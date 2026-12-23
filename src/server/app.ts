import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import {
  initialCategories,
  initialOrders,
  initialProducts,
  initialSiteContent,
} from '../data/mockData.ts';
import {
  checkDatabaseHealth,
  describeSafeDbError,
  getDatabaseUrl,
} from '../db/index.ts';
import {
  bootstrapPrimaryAdminCredential,
  clearAllLoginAttemptsOnce,
  collectAllReferencedImageUrls,
  createAdminSession,
  createCategory,
  createContactMessage,
  createOrderFromCheckout,
  createProduct,
  deleteAdminSession,
  deleteCategoryById,
  deleteProductById,
  ensureVariantSchemaAndDemoSeed,
  ensureWhatsappNumberUpdate,
  findValidAdminSession,
  getLoginAttemptStatus,
  getPrimaryAdminCredential,
  getProductWithVariantsById,
  getSiteContent,
  listCategories,
  listContactMessages,
  listCustomers,
  listOrders,
  listProducts,
  recordFailedLoginAttempt,
  resetLoginAttempts,
  rotatePrimaryAdminPassword,
  saveSiteContent,
  seedDatabase,
  updateCategoryById,
  updateContactMessageStatusById,
  updateOrderStatusById,
  updateProductById,
} from '../db/repository.ts';
import {
  clearAdminSessionCookie,
  generateSessionToken,
  getAdminSessionCookie,
  getProgressiveDelayMs,
  hashClientIp,
  hashOpaqueToken,
  hashPassword,
  isOriginAllowedForRequest,
  SESSION_TTL_MS,
  setAdminSessionCookie,
  sleep,
  validateStrongPassword,
  verifyPassword,
} from '../lib/adminAuth.ts';
import {
  deleteCloudinaryAssets,
  extractCloudinaryPublicId,
  extractSafeCloudinaryError,
  getMissingCloudinaryVars,
  isCloudinaryConfigured,
  uploadWebpBufferToCloudinary,
  verifyCloudinaryConnection,
} from '../lib/cloudinary.ts';
import { convertImageDataUrlToWebp } from '../lib/imageProcessor.ts';
import {
  broadcastAdminEvent,
  closeAdminSseBySessionHash,
  closeAllAdminSseClients,
  registerAdminSseClient,
} from '../lib/adminSse.ts';
import {
  getCachedByTag,
  revalidateTag,
  revalidateTags,
} from '../lib/storeCache.ts';
import {
  requireAdminSession,
  requireCsrfProtection,
  type AuthRequest,
} from '../middleware/auth.ts';
import type {
  Category,
  MessageStatus,
  OrderStatus,
  Product,
  ProductVariant,
  SiteContent,
} from '../types/store.ts';
import { createSlug } from '../utils/format.ts';

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'new',
  'confirmed',
  'processing',
  'shipped',
  'completed',
  'cancelled',
]);

const VALID_MESSAGE_STATUSES = new Set<MessageStatus>(['new', 'read', 'replied']);

const inflightIdempotentRequests = new Map<string, Promise<unknown>>();

function extractClientRequestId(req: express.Request): string | undefined {
  const headerVal = req.get('Idempotency-Key')?.trim();
  const bodyVal =
    req.body &&
    typeof req.body === 'object' &&
    typeof (req.body as { clientRequestId?: unknown }).clientRequestId === 'string'
      ? (req.body as { clientRequestId: string }).clientRequestId.trim()
      : '';
  const raw = headerVal || bodyVal;
  if (!raw) return undefined;
  return /^[a-zA-Z0-9_-]{8,80}$/.test(raw) ? raw : undefined;
}

function sendWithEtag(
  req: express.Request,
  res: express.Response,
  etag: string,
  cacheStatus: string,
  payload: unknown
): void {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.setHeader('ETag', etag);
  res.setHeader('X-Cache', cacheStatus);
  const ifNoneMatch = req.get('If-None-Match');
  if (ifNoneMatch && ifNoneMatch === etag) {
    res.status(304).end();
    return;
  }
  res.json(payload);
}

let initialSeedPromise: Promise<void> | null = null;
async function ensureSeededOnce(): Promise<void> {
  // Never run DDL/ALTER TABLE/seeding writes on read-only production GET requests
  if (process.env['VERCEL'] === '1' || process.env['NODE_ENV'] === 'production') {
    return;
  }
  if (!initialSeedPromise) {
    initialSeedPromise = (async () => {
      await seedDatabase(
        initialCategories,
        initialProducts,
        initialOrders,
        initialSiteContent,
        false
      );
      await ensureVariantSchemaAndDemoSeed();
      await ensureWhatsappNumberUpdate();
      await clearAllLoginAttemptsOnce('admin_attempts_reset_20261223_v1');
    })().catch((err) => {
      initialSeedPromise = null;
      throw err;
    });
  }
  await initialSeedPromise;
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeVariantOptions(
  raw: unknown,
  fallbackImage: string,
  productIdHint: string
): { variants: ProductVariant[]; error?: string } {
  if (raw === undefined || raw === null) return { variants: [] };
  if (!Array.isArray(raw)) {
    return { variants: [], error: 'قائمة المتغيرات غير صالحة.' };
  }
  const seenNames = new Set<string>();
  const clean: ProductVariant[] = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const name = typeof obj.name === 'string' ? obj.name.trim() : '';
    if (!name) {
      return { variants: [], error: 'يجب إدخال اسم لكل متغير (رائحة / خيار).' };
    }
    const lowerName = name.toLowerCase();
    if (seenNames.has(lowerName)) {
      return { variants: [], error: `تم تكرار اسم المتغير «${name}».` };
    }
    seenNames.add(lowerName);

    const imageRaw = typeof obj.image === 'string' ? obj.image.trim() : '';
    const image = imageRaw || fallbackImage;
    if (!isSafeImageUrl(image)) {
      return { variants: [], error: `رابط صورة المتغير «${name}» غير صالح.` };
    }

    const stockNum = Number(obj.stock);
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      return { variants: [], error: `كمية المخزون للمتغير «${name}» غير صالحة.` };
    }

    let price: number | undefined;
    if (obj.price !== undefined && obj.price !== null && obj.price !== '') {
      const priceNum = Number(obj.price);
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        return { variants: [], error: `سعر المتغير «${name}» يجب أن يكون أكبر من صفر.` };
      }
      price = priceNum;
    }

    const rawId = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : '';
    clean.push({
      id: rawId || `var-${productIdHint}-${i}-${Date.now().toString(36)}`,
      name,
      image,
      stock: Math.floor(stockNum),
      ...(price !== undefined ? { price } : {}),
      sortOrder: i,
    });
  }
  return { variants: clean };
}

let envAdminBootstrapPromise: Promise<void> | null = null;
async function ensureEnvAdminBootstrapped(): Promise<void> {
  const initialEnvPassword = process.env['ADMIN_INITIAL_PASSWORD']?.trim();
  if (!initialEnvPassword) return;
  if (!envAdminBootstrapPromise) {
    envAdminBootstrapPromise = (async () => {
      const existing = await getPrimaryAdminCredential();
      if (existing) return;
      const hash = await hashPassword(initialEnvPassword);
      await bootstrapPrimaryAdminCredential(hash);
    })().catch((err) => {
      envAdminBootstrapPromise = null;
      throw err;
    });
  }
  await envAdminBootstrapPromise;
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Baseline security headers (avoid X-Frame-Options because preview runs in an iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });


  // CORS support for deployed Vercel frontends (same-origin & explicit ALLOWED_ORIGINS / CORS_ORIGIN)
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && isOriginAllowedForRequest(req, origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With, Idempotency-Key');
    }
    if (req.method === 'OPTIONS' && req.path.startsWith('/api')) {
      if (origin && !isOriginAllowedForRequest(req, origin)) {
        res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
        return;
      }
      res.status(204).end();
      return;
    }
    next();
  });

  // Higher limit strictly for authenticated image uploads (converted to WebP server-side)
  app.use('/api/uploads/cloudinary', express.json({ limit: '12mb' }));
  app.use('/api/uploads/image', express.json({ limit: '12mb' }));
  app.use(express.json({ limit: '1mb' }));

  // Lightweight health check + optional live DB ping (?db=1) with no secrets or customer data exposed
  app.get('/api/health', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const databaseConfigured = Boolean(getDatabaseUrl() || process.env['SQL_HOST']?.trim());
    const basePayload = {
      ok: true,
      databaseConfigured,
      usingNeonUrl: Boolean(getDatabaseUrl()),
      cloudinaryConfigured: isCloudinaryConfigured(),
      vercel: Boolean(process.env['VERCEL']),
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };

    if (req.query['db'] === '1' || req.query['db'] === 'true') {
      const dbHealth = await checkDatabaseHealth();
      res.status(dbHealth.connected ? 200 : 503).json({
        ...basePayload,
        ok: dbHealth.connected,
        database: dbHealth,
      });
      return;
    }

    res.json(basePayload);
  });

  // Public Storefront Read (strictly read-only in production; cached per tag with ETag 304; no PII/orders)
  app.get('/api/storefront', async (req, res) => {
    try {
      await ensureSeededOnce();
      const [prodCached, catCached, contentCached] = await Promise.all([
        getCachedByTag('products', listProducts),
        getCachedByTag('categories', listCategories),
        getCachedByTag('site-content', getSiteContent),
      ]);
      const combinedEtag = `"${crypto
        .createHash('sha256')
        .update(`${prodCached.etag}:${catCached.etag}:${contentCached.etag}`)
        .digest('base64url')
        .slice(0, 22)}"`;
      const cacheStatus =
        prodCached.cacheStatus === 'HIT' &&
        catCached.cacheStatus === 'HIT' &&
        contentCached.cacheStatus === 'HIT'
          ? 'HIT'
          : 'MISS';

      sendWithEtag(req, res, combinedEtag, cacheStatus, {
        products: prodCached.data,
        categories: catCached.data,
        siteContent: contentCached.data ?? initialSiteContent,
        cloudinaryEnabled: isCloudinaryConfigured(),
      });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error('[API /api/storefront]', info);
      res.setHeader('Cache-Control', 'no-store');
      res.status(503).json({
        error:
          info.category === 'DATABASE_URL_MISSING'
            ? 'قاعدة البيانات غير مهيأة على الخادم (DATABASE_URL غير مضبوط).'
            : info.category === 'DB_SCHEMA_ERROR'
            ? 'تعذّر قراءة جداول المتجر في قاعدة البيانات. تحقق من بنية الجداول.'
            : info.category === 'DB_AUTH_ERROR'
            ? 'فشل التحقق من بيانات الاتصال بقاعدة البيانات.'
            : 'تعذّر تحميل بيانات المتجر من قاعدة البيانات حالياً.',
        errorCode: info.category,
        ...(info.code ? { dbCode: info.code } : {}),
      });
    }
  });

  app.get('/api/products', async (req, res) => {
    try {
      await ensureSeededOnce();
      const cached = await getCachedByTag('products', listProducts);
      sendWithEtag(req, res, cached.etag, cached.cacheStatus, { products: cached.data });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error('[API GET /api/products]', info);
      res.setHeader('Cache-Control', 'no-store');
      res.status(503).json({ error: 'تعذّر تحميل المنتجات حالياً.', errorCode: info.category });
    }
  });

  app.get('/api/categories', async (req, res) => {
    try {
      await ensureSeededOnce();
      const cached = await getCachedByTag('categories', listCategories);
      sendWithEtag(req, res, cached.etag, cached.cacheStatus, { categories: cached.data });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error('[API GET /api/categories]', info);
      res.setHeader('Cache-Control', 'no-store');
      res.status(503).json({ error: 'تعذّر تحميل التصنيفات حالياً.', errorCode: info.category });
    }
  });

  app.get('/api/site-content', async (req, res) => {
    try {
      await ensureSeededOnce();
      const cached = await getCachedByTag('site-content', getSiteContent);
      sendWithEtag(req, res, cached.etag, cached.cacheStatus, {
        siteContent: cached.data ?? initialSiteContent,
      });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error('[API GET /api/site-content]', info);
      res.setHeader('Cache-Control', 'no-store');
      res.status(503).json({ error: 'تعذّر تحميل محتوى المتجر حالياً.', errorCode: info.category });
    }
  });

  // Public Customer Checkout — always reads & decrements live PostgreSQL stock/prices inside transaction
  app.post('/api/orders', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await ensureSeededOnce();
      const body = req.body as {
        customer?: Record<string, unknown>;
        items?: Array<{ productId?: unknown; variant?: unknown; quantity?: unknown }>;
      };
      const rawCustomer = body?.customer;
      const rawItems = body?.items;

      if (!rawCustomer || typeof rawCustomer !== 'object') {
        res.status(400).json({ error: 'بيانات العميل مطلوبة.' });
        return;
      }
      if (!Array.isArray(rawItems) || rawItems.length === 0) {
        res.status(400).json({ error: 'سلة التسوق فارغة.' });
        return;
      }

      const fullName = typeof rawCustomer.fullName === 'string' ? rawCustomer.fullName.trim() : '';
      const phone = typeof rawCustomer.phone === 'string' ? rawCustomer.phone.trim() : '';
      const state = typeof rawCustomer.state === 'string' ? rawCustomer.state.trim() : '';
      const city = typeof rawCustomer.city === 'string' ? rawCustomer.city.trim() : '';
      const address = typeof rawCustomer.address === 'string' ? rawCustomer.address.trim() : '';
      const notes =
        typeof rawCustomer.notes === 'string' ? rawCustomer.notes.trim().slice(0, 500) : undefined;
      const paymentMethod =
        rawCustomer.paymentMethod === 'cod' || rawCustomer.paymentMethod === 'bankak'
          ? rawCustomer.paymentMethod
          : undefined;

      if (
        fullName.length < 2 ||
        phone.replace(/[^\d]/g, '').length < 9 ||
        !state ||
        city.length < 2 ||
        address.length < 4
      ) {
        res.status(400).json({ error: 'يرجى إكمال جميع حقول التوصيل المطلوبة بشكل صحيح.' });
        return;
      }

      const cleanItems = rawItems
        .map((it) => ({
          productId: typeof it.productId === 'string' ? it.productId : '',
          variant: typeof it.variant === 'string' ? it.variant : 'قياسي',
          quantity: typeof it.quantity === 'number' && Number.isFinite(it.quantity) ? it.quantity : 1,
        }))
        .filter((it) => it.productId.length > 0);

      const clientRequestId = extractClientRequestId(req);
      const flightKey = clientRequestId ? `order:${clientRequestId}` : null;

      let result: { order: Awaited<ReturnType<typeof createOrderFromCheckout>>['order']; deduplicated: boolean };
      if (flightKey) {
        let pending = inflightIdempotentRequests.get(flightKey) as
          | Promise<{ order: Awaited<ReturnType<typeof createOrderFromCheckout>>['order']; deduplicated: boolean }>
          | undefined;
        if (!pending) {
          pending = createOrderFromCheckout(
            { fullName, phone, state, city, address, paymentMethod, notes },
            cleanItems,
            clientRequestId
          );
          inflightIdempotentRequests.set(flightKey, pending);
        }
        try {
          result = await pending;
        } finally {
          if (inflightIdempotentRequests.get(flightKey) === pending) {
            inflightIdempotentRequests.delete(flightKey);
          }
        }
      } else {
        result = await createOrderFromCheckout(
          { fullName, phone, state, city, address, paymentMethod, notes },
          cleanItems
        );
      }

      if (!result.deduplicated) {
        revalidateTag('products');
        broadcastAdminEvent('order:created', result.order);
        broadcastAdminEvent('catalog:updated', { tags: ['products'] });
      }

      res.status(result.deduplicated ? 200 : 201).json({ order: result.order });
    } catch (error) {
      if (error instanceof Error && error.message === 'NO_VALID_ITEMS') {
        res.status(400).json({ error: 'لم يتم العثور على منتجات صالحة في الطلب.' });
        return;
      }
      if (error instanceof Error && error.message === 'INVALID_VARIANT') {
        res.status(400).json({ error: 'الخيار المحدد لهذا المنتج غير متاح.' });
        return;
      }
      if (error instanceof Error && error.message === 'INSUFFICIENT_STOCK') {
        const label = (error as Error & { variantName?: string }).variantName || '';
        res.status(409).json({
          error: label
            ? `الكمية المطلوبة غير متوفرة حالياً: ${label}.`
            : 'الكمية المطلوبة غير متوفرة حالياً في المخزون.',
        });
        return;
      }
      console.error('[API POST /api/orders]', error);
      res.status(500).json({ error: 'تعذّر حفظ الطلب حالياً.' });
    }
  });

  // Public Customer Contact Message — saves to PostgreSQL first, then notifies Admin SSE
  app.post('/api/messages', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await ensureSeededOnce();
      const body = req.body as Record<string, unknown>;
      const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : '';
      const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
      const subject = typeof body?.subject === 'string' ? body.subject.trim().slice(0, 120) : '';
      const message = typeof body?.message === 'string' ? body.message.trim() : '';

      if (customerName.length < 2) {
        res.status(400).json({ error: 'يرجى إدخال اسمك الكامل.' });
        return;
      }
      if (phone.replace(/[^\d]/g, '').length < 9) {
        res.status(400).json({ error: 'يرجى إدخال رقم هاتف صحيح (9 أرقام على الأقل).' });
        return;
      }
      if (message.length < 5 || message.length > 2000) {
        res.status(400).json({ error: 'يرجى كتابة نص الرسالة (5 أحرف على الأقل).' });
        return;
      }

      const clientRequestId = extractClientRequestId(req);
      const flightKey = clientRequestId ? `msg:${clientRequestId}` : null;

      let result: Awaited<ReturnType<typeof createContactMessage>>;
      if (flightKey) {
        let pending = inflightIdempotentRequests.get(flightKey) as
          | Promise<Awaited<ReturnType<typeof createContactMessage>>>
          | undefined;
        if (!pending) {
          pending = createContactMessage(
            { customerName, phone, subject, message },
            clientRequestId
          );
          inflightIdempotentRequests.set(flightKey, pending);
        }
        try {
          result = await pending;
        } finally {
          if (inflightIdempotentRequests.get(flightKey) === pending) {
            inflightIdempotentRequests.delete(flightKey);
          }
        }
      } else {
        result = await createContactMessage({ customerName, phone, subject, message });
      }

      if (!result.deduplicated) {
        broadcastAdminEvent('message:created', result.message);
      }

      res.status(result.deduplicated ? 200 : 201).json({ message: result.message });
    } catch (error) {
      console.error('[API POST /api/messages]', error);
      res.status(500).json({ error: 'تعذّر إرسال الرسالة حالياً. يرجى المحاولة مجدداً.' });
    }
  });

  // Admin Auth Status (never returns credentials or hashes)
  app.get('/api/auth/status', async (req, res) => {
    try {
      await ensureEnvAdminBootstrapped();
      const cred = await getPrimaryAdminCredential();
      const setupLockedByEnv = Boolean(process.env['ADMIN_INITIAL_PASSWORD']?.trim());
      const rawToken = getAdminSessionCookie(req);
      let authenticated = false;
      if (rawToken) {
        const session = await findValidAdminSession(hashOpaqueToken(rawToken));
        authenticated = Boolean(session && session.role === 'admin');
      }
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        initialized: Boolean(cred),
        needsSetup: !cred && !setupLockedByEnv,
        setupLockedByEnv,
        authenticated,
        role: authenticated ? 'admin' : null,
        cloudinaryEnabled: isCloudinaryConfigured(),
        databaseUnavailable: false,
      });
    } catch (error) {
      const info = describeSafeDbError(error);
      console.error('[API GET /api/auth/status]', info);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        initialized: false,
        needsSetup: false,
        setupLockedByEnv: Boolean(process.env['ADMIN_INITIAL_PASSWORD']?.trim()),
        authenticated: false,
        role: null,
        cloudinaryEnabled: isCloudinaryConfigured(),
        databaseUnavailable: true,
        errorCode: info.category,
        error:
          info.category === 'DATABASE_URL_MISSING'
            ? 'قاعدة البيانات غير مهيأة على الخادم (DATABASE_URL غير مضبوط).'
            : 'تعذّر الاتصال بجداول حساب المدير. يرجى التحقق من إعدادات قاعدة البيانات.',
      });
    }
  });

  // One-time Admin Setup (password only, disabled permanently once created or when ADMIN_INITIAL_PASSWORD is set)
  app.post('/api/auth/setup', requireCsrfProtection, async (req, res) => {
    try {
      if (process.env['ADMIN_INITIAL_PASSWORD']?.trim()) {
        res.status(409).json({ error: 'تم قفل الإعداد الأولي لأن كلمة المرور الأولية مضبوطة في إعدادات الخادم.' });
        return;
      }

      const existing = await getPrimaryAdminCredential();
      if (existing) {
        res.status(409).json({ error: 'تم إعداد حساب المدير مسبقاً. يرجى تسجيل الدخول.' });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const confirmPassword =
        typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

      if (password !== confirmPassword) {
        res.status(400).json({ error: 'كلمة المرور وتأكيدها غير متطابقين.' });
        return;
      }

      const policyError = validateStrongPassword(password);
      if (policyError) {
        res.status(400).json({ error: policyError });
        return;
      }

      const passwordHash = await hashPassword(password);
      const inserted = await bootstrapPrimaryAdminCredential(passwordHash);
      if (!inserted) {
        res.status(409).json({ error: 'تم إعداد حساب المدير مسبقاً. يرجى تسجيل الدخول.' });
        return;
      }

      const token = generateSessionToken();
      await createAdminSession(
        'primary',
        1,
        hashOpaqueToken(token),
        new Date(Date.now() + SESSION_TTL_MS)
      );
      setAdminSessionCookie(res, token);
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({
        authenticated: true,
        role: 'admin',
        cloudinaryEnabled: isCloudinaryConfigured(),
      });
    } catch (error) {
      console.error('[API POST /api/auth/setup]', error instanceof Error ? error.message : 'Error');
      res.status(500).json({ error: 'تعذّر إكمال إعداد حساب المدير حالياً.' });
    }
  });

  // Password-only Admin Login with DB-backed Rate Limiting & Progressive Delay
  app.post('/api/auth/login', requireCsrfProtection, async (req, res) => {
    try {
      await ensureEnvAdminBootstrapped();
      const ipKey = hashClientIp(req);
      const attemptStatus = await getLoginAttemptStatus(ipKey);
      if (attemptStatus.locked) {
        res.setHeader('Retry-After', String(attemptStatus.retryAfterSeconds));
        const minutes = Math.max(1, Math.ceil(attemptStatus.retryAfterSeconds / 60));
        res.status(429).json({
          error: `تم تجاوز عدد المحاولات المسموح به. يرجى المحاولة مرة أخرى بعد ${minutes} دقيقة.`,
        });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!password) {
        res.status(400).json({ error: 'يرجى إدخال كلمة المرور.' });
        return;
      }

      const cred = await getPrimaryAdminCredential();
      const matched = await verifyPassword(password, cred?.passwordHash ?? null);

      if (!cred || !matched || cred.role !== 'admin') {
        const nextStatus = await recordFailedLoginAttempt(ipKey);
        await sleep(getProgressiveDelayMs(nextStatus.failedCount));
        if (nextStatus.locked) {
          res.setHeader('Retry-After', String(nextStatus.retryAfterSeconds));
          res.status(429).json({
            error: 'تم قفل تسجيل الدخول مؤقتاً بسبب كثرة المحاولات الخاطئة. يرجى الانتظار 15 دقيقة.',
          });
          return;
        }
        res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
        return;
      }

      await resetLoginAttempts(ipKey);
      const token = generateSessionToken();
      await createAdminSession(
        cred.id,
        cred.tokenVersion,
        hashOpaqueToken(token),
        new Date(Date.now() + SESSION_TTL_MS)
      );
      setAdminSessionCookie(res, token);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        authenticated: true,
        role: 'admin',
        cloudinaryEnabled: isCloudinaryConfigured(),
      });
    } catch (error) {
      console.error('[API POST /api/auth/login]', error instanceof Error ? error.message : 'Error');
      res.status(500).json({ error: 'تعذّر تسجيل الدخول حالياً.' });
    }
  });

  // Logout: revoke session in DB, close active SSE streams, and clear cookie
  app.post('/api/auth/logout', requireCsrfProtection, async (req, res) => {
    try {
      const rawToken = getAdminSessionCookie(req);
      if (rawToken) {
        const tokenHash = hashOpaqueToken(rawToken);
        closeAdminSseBySessionHash(tokenHash);
        await deleteAdminSession(tokenHash);
      }
    } catch (error) {
      console.error('[API POST /api/auth/logout]', error instanceof Error ? error.message : 'Error');
    } finally {
      clearAdminSessionCookie(res);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ ok: true });
    }
  });

  // Verify Admin session
  app.get('/api/auth/me', requireAdminSession, (req: AuthRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      authenticated: true,
      role: req.userRole ?? 'admin',
      cloudinaryEnabled: isCloudinaryConfigured(),
    });
  });

  // Change Admin Password (requires active session + current password; invalidates all sessions)
  app.post('/api/auth/change-password', requireAdminSession, async (req, res) => {
    try {
      const ipKey = `pw:${hashClientIp(req)}`;
      const attemptStatus = await getLoginAttemptStatus(ipKey);
      if (attemptStatus.locked) {
        res.setHeader('Retry-After', String(attemptStatus.retryAfterSeconds));
        res.status(429).json({
          error: 'تم تجاوز عدد المحاولات المسموح به. يرجى المحاولة لاحقاً.',
        });
        return;
      }

      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
      const confirmNewPassword =
        typeof req.body?.confirmNewPassword === 'string' ? req.body.confirmNewPassword : '';

      if (!currentPassword || !newPassword || !confirmNewPassword) {
        res.status(400).json({ error: 'يرجى تعبئة جميع حقول كلمة المرور.' });
        return;
      }

      if (newPassword !== confirmNewPassword) {
        res.status(400).json({ error: 'كلمة المرور الجديدة وتأكيدها غير متطابقين.' });
        return;
      }

      const policyError = validateStrongPassword(newPassword);
      if (policyError) {
        res.status(400).json({ error: policyError });
        return;
      }

      if (newPassword === currentPassword) {
        res.status(400).json({ error: 'يجب أن تكون كلمة المرور الجديدة مختلفة عن الحالية.' });
        return;
      }

      const cred = await getPrimaryAdminCredential();
      const matched = await verifyPassword(currentPassword, cred?.passwordHash ?? null);
      if (!cred || !matched) {
        const nextStatus = await recordFailedLoginAttempt(ipKey);
        await sleep(getProgressiveDelayMs(nextStatus.failedCount));
        res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة.' });
        return;
      }

      await resetLoginAttempts(ipKey);
      const nextHash = await hashPassword(newPassword);
      const updated = await rotatePrimaryAdminPassword(nextHash);
      if (!updated) {
        res.status(500).json({ error: 'تعذّر تحديث كلمة المرور.' });
        return;
      }

      clearAdminSessionCookie(res);
      closeAllAdminSseClients();
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        reauthRequired: true,
        message: 'تم تغيير كلمة المرور بنجاح. يرجى تسجيل الدخول مجدداً بكلمة المرور الجديدة.',
      });
    } catch (error) {
      console.error(
        '[API POST /api/auth/change-password]',
        error instanceof Error ? error.message : 'Error'
      );
      res.status(500).json({ error: 'تعذّر تغيير كلمة المرور حالياً.' });
    }
  });

  // Explicitly block any public registration attempt
  app.post('/api/auth/register', (_req, res) => {
    res.status(403).json({ error: 'التسجيل العام غير متاح.' });
  });

  // Admin: Protected Real-Time SSE Events Stream
  app.get('/api/admin/events', requireAdminSession, (req: AuthRequest, res) => {
    const rawToken = getAdminSessionCookie(req);
    const sessionHash = rawToken ? hashOpaqueToken(rawToken) : req.adminSession?.sessionId || 'admin';
    registerAdminSseClient(req, res, sessionHash);
  });

  // Admin: Orders, Messages & Customers (never cached in shared cache)
  app.get('/api/orders', requireAdminSession, async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await ensureSeededOnce();
      const rows = await listOrders();
      res.json({ orders: rows });
    } catch (error) {
      console.error('[API GET /api/orders]', error);
      res.status(500).json({ error: 'تعذّر تحميل الطلبات.' });
    }
  });

  app.patch('/api/orders/:id/status', requireAdminSession, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params['id'] || '');
      const status = req.body?.status as OrderStatus;
      if (!id || !VALID_ORDER_STATUSES.has(status)) {
        res.status(400).json({ error: 'حالة الطلب غير صالحة.' });
        return;
      }
      const updated = await updateOrderStatusById(id, status);
      if (!updated) {
        res.status(404).json({ error: 'الطلب غير موجود.' });
        return;
      }
      broadcastAdminEvent('order:updated', { id, status });
      res.json({ ok: true });
    } catch (error) {
      console.error('[API PATCH /api/orders/:id/status]', error);
      res.status(500).json({ error: 'تعذّر تحديث حالة الطلب.' });
    }
  });

  app.get('/api/messages', requireAdminSession, async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await ensureSeededOnce();
      const rows = await listContactMessages();
      res.json({ messages: rows });
    } catch (error) {
      console.error('[API GET /api/messages]', error);
      res.status(500).json({ error: 'تعذّر تحميل رسائل العملاء.' });
    }
  });

  app.patch('/api/messages/:id/status', requireAdminSession, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const id = String(req.params['id'] || '');
      const status = req.body?.status as MessageStatus;
      if (!id || !VALID_MESSAGE_STATUSES.has(status)) {
        res.status(400).json({ error: 'حالة الرسالة غير صالحة.' });
        return;
      }
      const updated = await updateContactMessageStatusById(id, status);
      if (!updated) {
        res.status(404).json({ error: 'الرسالة غير موجودة.' });
        return;
      }
      broadcastAdminEvent('message:updated', { id, status });
      res.json({ ok: true });
    } catch (error) {
      console.error('[API PATCH /api/messages/:id/status]', error);
      res.status(500).json({ error: 'تعذّر تحديث حالة الرسالة.' });
    }
  });

  app.get('/api/customers', requireAdminSession, async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const rows = await listCustomers();
      res.json({ customers: rows });
    } catch (error) {
      console.error('[API GET /api/customers]', error);
      res.status(500).json({ error: 'تعذّر تحميل بيانات العملاء.' });
    }
  });

  // Admin: Products CRUD
  app.post('/api/products', requireAdminSession, async (req, res) => {
    try {
      const body = req.body as Partial<Product>;
      const name = typeof body?.name === 'string' ? body.name.trim() : '';
      const price = Number(body?.price);
      if (!name || !Number.isFinite(price) || price <= 0) {
        res.status(400).json({ error: 'اسم المنتج والسعر الصحيح مطلوبان.' });
        return;
      }
      const rawImage = typeof body.image === 'string' ? body.image.trim() : '';
      if (!isSafeImageUrl(rawImage)) {
        res.status(400).json({ error: 'رابط الصورة غير صالح.' });
        return;
      }
      const originalPriceNum =
        body.originalPrice !== undefined && body.originalPrice !== null
          ? Number(body.originalPrice)
          : undefined;

      const prodId = `prod-${Date.now()}`;
      const sanitizedVariants = sanitizeVariantOptions(body.variantOptions, rawImage, prodId);
      if (sanitizedVariants.error) {
        res.status(400).json({ error: sanitizedVariants.error });
        return;
      }

      const product: Product = {
        id: prodId,
        name,
        slug: `${createSlug(body.slug || name)}-${Date.now().toString(36)}`,
        shortDescription: typeof body.shortDescription === 'string' ? body.shortDescription.trim() : name,
        description: typeof body.description === 'string' ? body.description.trim() : name,
        price,
        originalPrice:
          originalPriceNum && Number.isFinite(originalPriceNum) && originalPriceNum > price
            ? originalPriceNum
            : undefined,
        categoryId: typeof body.categoryId === 'string' ? body.categoryId : '',
        brand: typeof body.brand === 'string' ? body.brand.trim() : 'BOSHRakom Privé',
        image: rawImage,
        variants:
          sanitizedVariants.variants.length > 0
            ? sanitizedVariants.variants.map((v) => v.name)
            : Array.isArray(body.variants) && body.variants.length > 0
            ? body.variants.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
            : ['قياسي'],
        ...(sanitizedVariants.variants.length > 0
          ? { variantOptions: sanitizedVariants.variants }
          : {}),
        notes: Array.isArray(body.notes)
          ? body.notes.filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
          : undefined,
        inStock:
          sanitizedVariants.variants.length > 0
            ? sanitizedVariants.variants.some((v) => v.stock > 0)
            : typeof body.inStock === 'boolean'
            ? body.inStock
            : true,
        isBestSeller: Boolean(body.isBestSeller),
        isNew: Boolean(body.isNew),
        isFeatured: Boolean(body.isFeatured),
        isDemo: Boolean(body.isDemo),
        createdAt: new Date().toISOString().slice(0, 10),
      };

      const created = await createProduct(product);
      revalidateTag('products');
      broadcastAdminEvent('catalog:updated', { tags: ['products'] });
      res.status(201).json({ product: created });
    } catch (error) {
      console.error('[API POST /api/products]', error);
      res.status(500).json({ error: 'تعذّر إضافة المنتج.' });
    }
  });

  const collectProductImageUrls = (prod: Product): string[] => {
    const urls = new Set<string>();
    if (prod.image && prod.image.trim()) urls.add(prod.image.trim());
    if (Array.isArray(prod.variantOptions)) {
      for (const v of prod.variantOptions) {
        if (v.image && v.image.trim()) urls.add(v.image.trim());
      }
    }
    return Array.from(urls);
  };

  const findUnreferencedCloudinaryPublicIds = async (
    candidateUrls: string[],
    excludeProductId?: string
  ): Promise<string[]> => {
    const candidateIds = Array.from(
      new Set(
        candidateUrls
          .map((url) => extractCloudinaryPublicId(url))
          .filter((pid): pid is string => pid !== null)
      )
    );
    if (candidateIds.length === 0) return [];

    const referencedUrls = await collectAllReferencedImageUrls(excludeProductId);
    const referencedIds = new Set<string>();
    for (const url of referencedUrls) {
      const pid = extractCloudinaryPublicId(url);
      if (pid) referencedIds.add(pid);
    }

    return candidateIds.filter((pid) => !referencedIds.has(pid));
  };

  app.patch('/api/products/:id', requireAdminSession, async (req, res) => {
    try {
      const id = String(req.params['id'] || '');
      const body = req.body as Partial<Omit<Product, 'id'>>;
      if (body.image !== undefined && (typeof body.image !== 'string' || !isSafeImageUrl(body.image))) {
        res.status(400).json({ error: 'رابط الصورة غير صالح.' });
        return;
      }
      if (body.price !== undefined && (!Number.isFinite(Number(body.price)) || Number(body.price) <= 0)) {
        res.status(400).json({ error: 'السعر غير صالح.' });
        return;
      }
      const before = await getProductWithVariantsById(id);
      if (!before) {
        res.status(404).json({ error: 'المنتج غير موجود.' });
        return;
      }
      let nextVariantOptions: ProductVariant[] | undefined;
      if (body.variantOptions !== undefined) {
        const sanitized = sanitizeVariantOptions(
          body.variantOptions,
          typeof body.image === 'string' ? body.image : '',
          id
        );
        if (sanitized.error) {
          res.status(400).json({ error: sanitized.error });
          return;
        }
        nextVariantOptions = sanitized.variants;
      }
      const updated = await updateProductById(id, {
        ...body,
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.variantOptions !== undefined ? { variantOptions: nextVariantOptions } : {}),
      });
      if (!updated) {
        res.status(404).json({ error: 'المنتج غير موجود.' });
        return;
      }

      // Safely remove replaced product/variant images only after verifying no product/category/hero references them
      let cleanedImagesCount = 0;
      if (isCloudinaryConfigured()) {
        const beforeUrls = collectProductImageUrls(before);
        const afterUrlSet = new Set(collectProductImageUrls(updated));
        const removedUrls = beforeUrls.filter((u) => !afterUrlSet.has(u));
        if (removedUrls.length > 0) {
          const unusedOldIds = await findUnreferencedCloudinaryPublicIds(removedUrls);
          if (unusedOldIds.length > 0) {
            const cleanup = await deleteCloudinaryAssets(unusedOldIds);
            cleanedImagesCount = cleanup.deleted.length;
            if (cleanup.failed.length > 0) {
              console.warn('[API PATCH /api/products/:id] Partial image cleanup failure:', cleanup.failed);
            }
          }
        }
      }

      revalidateTag('products');
      broadcastAdminEvent('catalog:updated', { tags: ['products'] });
      res.json({ product: updated, cleanedImagesCount });
    } catch (error) {
      console.error('[API PATCH /api/products/:id]', error);
      res.status(500).json({ error: 'تعذّر تحديث المنتج.' });
    }
  });

  app.delete('/api/products/:id', requireAdminSession, async (req, res) => {
    try {
      const id = String(req.params['id'] || '');
      const existing = await getProductWithVariantsById(id);
      if (!existing) {
        res.status(404).json({ error: 'المنتج غير موجود.' });
        return;
      }

      const candidateUrls = collectProductImageUrls(existing);
      const hasCloudinaryUrls = candidateUrls.some((u) => u.startsWith('https://res.cloudinary.com/'));

      if (hasCloudinaryUrls && !isCloudinaryConfigured()) {
        res.status(503).json({
          error: 'إعدادات Cloudinary غير مكتملة؛ تعذّر حذف صور المنتج من التخزين السحابي.',
        });
        return;
      }

      let deletedImagesCount = 0;
      if (isCloudinaryConfigured() && candidateUrls.length > 0) {
        const unreferencedIds = await findUnreferencedCloudinaryPublicIds(candidateUrls, id);
        if (unreferencedIds.length > 0) {
          const cloudRes = await deleteCloudinaryAssets(unreferencedIds);
          if (cloudRes.failed.length > 0) {
            console.error('[API DELETE /api/products/:id] Cloudinary deletion failed:', cloudRes.failed);
            res.status(502).json({
              error: 'تعذّر حذف صور المنتج من التخزين السحابي، لم يتم حذف المنتج.',
            });
            return;
          }
          deletedImagesCount = cloudRes.deleted.length;
        }
      }

      const ok = await deleteProductById(id);
      if (!ok) {
        res.status(404).json({ error: 'المنتج غير موجود.' });
        return;
      }
      revalidateTag('products');
      broadcastAdminEvent('catalog:updated', { tags: ['products'] });
      res.json({ ok: true, deletedImagesCount });
    } catch (error) {
      console.error('[API DELETE /api/products/:id]', error);
      res.status(500).json({ error: 'تعذّر حذف المنتج.' });
    }
  });

  // Admin: Categories CRUD
  app.post('/api/categories', requireAdminSession, async (req, res) => {
    try {
      const body = req.body as Partial<Category>;
      const name = typeof body?.name === 'string' ? body.name.trim() : '';
      if (!name) {
        res.status(400).json({ error: 'اسم التصنيف مطلوب.' });
        return;
      }
      const rawImage = typeof body.image === 'string' ? body.image.trim() : '';
      if (!isSafeImageUrl(rawImage)) {
        res.status(400).json({ error: 'رابط الصورة غير صالح.' });
        return;
      }
      const cat: Category = {
        id: `cat-${Date.now()}`,
        name,
        englishName: typeof body.englishName === 'string' && body.englishName.trim() ? body.englishName.trim() : 'Collection',
        slug: `${createSlug(body.slug || body.englishName || name)}-${Date.now().toString(36)}`,
        description: typeof body.description === 'string' ? body.description.trim() : name,
        image: rawImage,
      };
      const created = await createCategory(cat);
      revalidateTag('categories');
      broadcastAdminEvent('catalog:updated', { tags: ['categories'] });
      res.status(201).json({ category: created });
    } catch (error) {
      console.error('[API POST /api/categories]', error);
      res.status(500).json({ error: 'تعذّر إضافة التصنيف.' });
    }
  });

  app.patch('/api/categories/:id', requireAdminSession, async (req, res) => {
    try {
      const id = String(req.params['id'] || '');
      const body = req.body as Partial<Omit<Category, 'id'>>;
      if (body.image !== undefined && (typeof body.image !== 'string' || !isSafeImageUrl(body.image))) {
        res.status(400).json({ error: 'رابط الصورة غير صالح.' });
        return;
      }
      const updated = await updateCategoryById(id, body);
      if (!updated) {
        res.status(404).json({ error: 'التصنيف غير موجود.' });
        return;
      }
      revalidateTag('categories');
      broadcastAdminEvent('catalog:updated', { tags: ['categories'] });
      res.json({ category: updated });
    } catch (error) {
      console.error('[API PATCH /api/categories/:id]', error);
      res.status(500).json({ error: 'تعذّر تحديث التصنيف.' });
    }
  });

  app.delete('/api/categories/:id', requireAdminSession, async (req, res) => {
    try {
      const id = String(req.params['id'] || '');
      const ok = await deleteCategoryById(id);
      if (!ok) {
        res.status(404).json({ error: 'التصنيف غير موجود.' });
        return;
      }
      revalidateTags(['categories', 'products']);
      broadcastAdminEvent('catalog:updated', { tags: ['categories', 'products'] });
      res.json({ ok: true });
    } catch (error) {
      console.error('[API DELETE /api/categories/:id]', error);
      res.status(500).json({ error: 'تعذّر حذف التصنيف.' });
    }
  });

  // Admin: Site Content
  app.put('/api/site-content', requireAdminSession, async (req, res) => {
    try {
      const body = req.body as Partial<SiteContent>;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'بيانات المحتوى غير صالحة.' });
        return;
      }
      if (body.heroImage !== undefined && !isSafeImageUrl(body.heroImage)) {
        res.status(400).json({ error: 'رابط صورة الواجهة غير صالح.' });
        return;
      }
      const current = (await getSiteContent()) ?? initialSiteContent;
      const saved = await saveSiteContent({ ...current, ...body });
      revalidateTag('site-content');
      broadcastAdminEvent('catalog:updated', { tags: ['site-content'] });
      res.json({ siteContent: saved });
    } catch (error) {
      console.error('[API PUT /api/site-content]', error);
      res.status(500).json({ error: 'تعذّر حفظ محتوى الموقع.' });
    }
  });

  // Admin: Reset database to default seed data
  app.post('/api/admin/reset', requireAdminSession, async (_req, res) => {
    try {
      await seedDatabase(
        initialCategories,
        initialProducts,
        initialOrders,
        initialSiteContent,
        true
      );
      revalidateTags(['products', 'categories', 'site-content']);
      const [dbProducts, dbCategories, dbOrders, dbContent] = await Promise.all([
        listProducts(),
        listCategories(),
        listOrders(),
        getSiteContent(),
      ]);
      broadcastAdminEvent('catalog:updated', { tags: ['products', 'categories', 'site-content'] });
      res.json({
        products: dbProducts,
        categories: dbCategories,
        orders: dbOrders,
        siteContent: dbContent ?? initialSiteContent,
      });
    } catch (error) {
      console.error('[API POST /api/admin/reset]', error);
      res.status(500).json({ error: 'تعذّر استعادة البيانات الافتراضية.' });
    }
  });

  // Admin: Verify live Cloudinary configuration without exposing secrets
  app.get('/api/uploads/cloudinary/status', requireAdminSession, async (_req, res) => {
    const missingCloudinary = getMissingCloudinaryVars();
    if (missingCloudinary.length > 0) {
      res.json({
        storage: 'cloudinary',
        configured: false,
        reachable: false,
        missingVars: missingCloudinary,
        error: 'لم يتم إعداد بيانات Cloudinary بعد.',
      });
      return;
    }
    const ping = await verifyCloudinaryConnection();
    res.json({
      storage: 'cloudinary',
      configured: true,
      reachable: ping.ok,
      missingVars: [],
      ...(ping.ok ? {} : { error: ping.error }),
    });
  });

  // Shared server-side handler: validate actual image bytes -> convert to optimized WebP -> store in Cloudinary
  const handleWebpImageUpload = async (req: express.Request, res: express.Response) => {
    if (!isCloudinaryConfigured()) {
      res.status(503).json({
        error: 'يرجى إعداد متغيرات Cloudinary في إعدادات الأسرار أولاً.',
      });
      return;
    }

    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const rawFolder = typeof req.body?.folder === 'string' ? req.body.folder : 'boshrakom/products';
    const folder =
      rawFolder === 'boshrakom/categories' || rawFolder === 'boshrakom/hero'
        ? rawFolder
        : 'boshrakom/products';

    let converted;
    try {
      converted = await convertImageDataUrlToWebp(dataUrl, folder);
    } catch (error) {
      const code = error instanceof Error ? error.message : 'INVALID_IMAGE_CONTENT';
      if (code === 'IMAGE_TOO_LARGE') {
        res.status(413).json({ error: 'حجم الصورة يتجاوز الحد المسموح به (7 ميجابايت).' });
        return;
      }
      if (code === 'CORRUPTED_IMAGE') {
        res.status(400).json({ error: 'ملف الصورة تالف أو غير قابل للقراءة.' });
        return;
      }
      if (code === 'UNSUPPORTED_IMAGE_FORMAT' || code === 'INVALID_IMAGE_FORMAT' || code === 'INVALID_IMAGE_CONTENT') {
        res.status(400).json({ error: 'محتوى الملف ليس صورة صالحة (JPG, PNG, WebP, GIF, AVIF, TIFF).' });
        return;
      }
      if (code === 'SHARP_UNAVAILABLE') {
        res.status(503).json({ error: 'مكتبة معالجة الصور غير متوفرة في بيئة الخادم الحالية.' });
        return;
      }
      res.status(500).json({ error: 'تعذّر تحويل الصورة إلى صيغة WebP.' });
      return;
    }

    try {
      const stored = await uploadWebpBufferToCloudinary(
        converted.buffer,
        converted.filename,
        folder
      );

      res.status(201).json({
        url: stored.url,
        publicId: stored.publicId,
        filename: converted.filename,
        format: 'webp',
        width: converted.width,
        height: converted.height,
        sizeBytes: converted.webpBytes,
        originalFormat: converted.originalFormat,
        originalBytes: converted.originalBytes,
        storage: 'cloudinary',
      });
    } catch (error) {
      const detail = extractSafeCloudinaryError(error);
      console.error(`[API POST ${req.path}]`, detail);
      res.status(502).json({
        error: `تم تحويل الصورة إلى WebP لكن تعذّر رفعها إلى Cloudinary: ${detail}`,
      });
    }
  };

  // Both routes run the exact same server-side Sharp WebP conversion pipeline
  app.post('/api/uploads/image', requireAdminSession, handleWebpImageUpload);
  app.post('/api/uploads/cloudinary', requireAdminSession, handleWebpImageUpload);

  // Return JSON 404 for unknown API routes instead of falling through to SPA HTML
  app.use('/api', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Ensure API errors always return JSON instead of closing the connection or emitting HTML
  app.use('/api', (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const errObj = err as { type?: string; status?: number; message?: string };
    if (errObj?.type === 'entity.too.large' || errObj?.status === 413) {
      res.status(413).json({ error: 'حجم الطلب أو الصورة أكبر من الحد المسموح به (7 ميجابايت).' });
      return;
    }
    if (err instanceof SyntaxError || errObj?.status === 400) {
      res.status(400).json({ error: 'تنسيق البيانات المرسلة غير صالح.' });
      return;
    }
    console.error('[API Error]', errObj?.message || 'Unexpected error');
    res.status(500).json({ error: 'حدث خطأ داخلي في الخادم.' });
  });

  return app;
}
