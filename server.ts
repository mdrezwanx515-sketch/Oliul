import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  ALL_DISTRICTS,
  DIVISIONS_WITH_DISTRICTS,
  VEHICLE_OPTIONS,
  calculateTransportFare,
} from './src/data/serverConfig.ts';
import { DEMO_PRODUCTS } from './src/data/sampleCatalog.ts';
import type {
  ApprovalStatus,
  BusinessRegistration,
  CodStatus,
  ComplaintItem,
  DriverProfile,
  HotelListing,
  OfficialCategory,
  OfficialOrder,
  OfficialOrderItemSnapshot,
  OfficialOrderStatus,
  OfficialPaymentMethod,
  OfficialProduct,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  PlatformSettings,
  Product,
  ProductCategory,
  ReturnLoadTrip,
  ReviewItem,
  Shop,
  ShopInquiry,
  SupportTicket,
  TransportBooking,
  UserProfile,
  VehicleTypeId,
  WarehouseListing,
} from './src/types.ts';
import { readDatabase, writeDatabase } from './server/db.ts';

const PORT = 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface TokenPayload {
  uid: string;
  isGuest: boolean;
  isAdmin?: boolean;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: TokenPayload;
}

const VALID_CATEGORIES: Exclude<ProductCategory, 'সব পণ্য'>[] = [
  'বস্ত্র ও হ্যান্ডলুম',
  'কৃষি ও খাদ্য',
  'চামড়াজাত পণ্য',
  'প্যাকেজিং',
  'সিরামিক ও হোমওয়্যার',
];

const VALID_BUSINESS_TYPES: Shop['businessType'][] = [
  'পাইকারি',
  'উৎপাদক',
  'খুচরা ও পরিবেশক',
];

const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'ক্যাশ অন ডেলিভারি (COD)',
  'বিকাশ / নগদ',
  'ব্যাংক ট্রান্সফার',
];

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'নিশ্চিতকৃত',
  'প্রস্তুত হচ্ছে',
  'পাঠানো হয়েছে',
  'ডেলিভারি সম্পন্ন',
  'বাতিল',
];

const VALID_COD_STATUSES: CodStatus[] = ['অপেক্ষমাণ', 'সংগৃহীত', 'প্রযোজ্য নয়'];

const CATEGORY_DEFAULT_IMAGES: Record<Exclude<ProductCategory, 'সব পণ্য'>, string> = {
  'বস্ত্র ও হ্যান্ডলুম': '/src/assets/images/prod_jamdani_fabric_1795758401388.jpg',
  'কৃষি ও খাদ্য': '/src/assets/images/prod_agro_rice_1795758401458.jpg',
  'চামড়াজাত পণ্য': '/src/assets/images/prod_leather_goods_1795758400838.jpg',
  'প্যাকেজিং': '/src/assets/images/prod_smart_packaging_1795758401569.jpg',
  'সিরামিক ও হোমওয়্যার': '/src/assets/images/prod_ceramic_tableware_1795758401574.jpg',
};

const VALID_OFFICIAL_CATEGORIES: Exclude<OfficialCategory, 'সব পণ্য'>[] = [
  'দোকান ও পিওএস সরঞ্জাম',
  'প্যাকেজিং ও কার্টন',
  'ডিজিটাল ওজন মেশিন',
  'নিরাপত্তা ও গুদাম সামগ্রী',
  'কর্পোরেট ও অফিস সরবরাহ',
];

const VALID_OFFICIAL_PAYMENT_METHODS: OfficialPaymentMethod[] = [
  'ক্যাশ অন ডেলিভারি (COD)',
  'অনলাইন পেমেন্ট (ভবিষ্যৎ গেটওয়ে / প্রি-অর্ডার)',
];

const VALID_OFFICIAL_ORDER_STATUSES: OfficialOrderStatus[] = [
  'নিশ্চিতকৃত',
  'প্রস্তুত হচ্ছে',
  'পাঠানো হয়েছে',
  'ডেলিভারি সম্পন্ন',
  'বাতিল',
];

function sanitizeImageUrl(value: unknown): string {
  const raw = sanitizeString(value, 500);
  if (!raw) return '/src/assets/images/official_pos_scanner_1795833280853.jpg';
  if (raw.startsWith('/src/assets/images/')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject malformed URLs
  }
  return '/src/assets/images/official_pos_scanner_1795833280853.jpg';
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(secret, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function signToken(payload: TokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded.uid || typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'অনুমোদিত সেশন পাওয়া যায়নি' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'সেশনের মেয়াদ শেষ বা অকার্যকর' });
    return;
  }
  req.auth = payload;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (!req.auth?.isAdmin) {
      res.status(403).json({ error: 'অ্যাডমিন অনুমোদন প্রয়োজন' });
      return;
    }
    next();
  });
}

function buildUserState(uid: string, isGuest: boolean) {
  const db = readDatabase();
  const userRecord = db.users.find((u) => u.id === uid);
  const profile: UserProfile = userRecord
    ? {
        id: userRecord.id,
        name: userRecord.name,
        phone: userRecord.phone,
        email: userRecord.email,
        district: userRecord.district,
        role: userRecord.role,
        accountType: userRecord.accountType,
        isGuest: false,
      }
    : {
        id: uid,
        name: 'অতিথি ব্যবসায়ী',
        phone: '',
        email: '',
        district: 'ঢাকা',
        role: 'পাইকারি ও খুচরা ক্রেতা',
        accountType: 'buyer',
        isGuest,
      };

  const registration = db.businesses.find((b) => b.ownerId === uid) ?? null;
  const orders = db.orders.filter((o) => o.ownerId === uid);
  const officialOrders = db.officialOrders.filter((o) => o.ownerId === uid);
  const transportBookings = db.transportBookings.filter((b) => b.ownerId === uid);
  const inquiries = db.inquiries.filter((i) => i.ownerId === uid);
  const complaints = db.complaints.filter((c) => c.ownerId === uid);
  const supportTickets = db.supportTickets.filter((t) => t.ownerId === uid);
  const savedProductIds = db.savedByUser[uid] ?? [];

  return {
    profile,
    registration,
    orders,
    officialOrders,
    transportBookings,
    inquiries,
    complaints,
    supportTickets,
    savedProductIds,
    settings: db.settings,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Health Check
  app.get('/api/health', (_req, res) => {
    const db = readDatabase();
    res.json({
      status: 'ok',
      realCounts: {
        users: db.users.length,
        shops: db.shops.length,
        products: db.products.length,
        orders: db.orders.length,
        transportBookings: db.transportBookings.length,
        returnLoads: db.returnLoads.length,
        reviews: db.reviews.length,
        complaints: db.complaints.length,
      },
    });
  });

  // Public Catalog (Real records only; Demo records live on frontend clearly separated)
  app.get('/api/catalog', (req: AuthenticatedRequest, res) => {
    const header = req.headers.authorization;
    const authPayload =
      header && header.startsWith('Bearer ')
        ? verifyToken(header.slice('Bearer '.length).trim())
        : null;

    const db = readDatabase();
    const visibleProducts = db.products.filter(
      (p) =>
        p.approvalStatus === 'অনুমোদিত' ||
        (authPayload && p.ownerId === authPayload.uid)
    );
    const visibleShops = db.shops.filter(
      (s) =>
        s.verifiedStatus !== 'স্থগিত' ||
        (authPayload && s.ownerId === authPayload.uid)
    );

    res.json({
      products: visibleProducts,
      shops: visibleShops,
      hotels: db.hotels,
      warehouses: db.warehouses,
      drivers: db.drivers,
      reviews: db.reviews,
      returnLoads: db.returnLoads,
      settings: db.settings,
    });
  });

  // Issue Guest Session Token (kept in client React memory)
  app.post('/api/auth/guest', (_req, res) => {
    const uid = `guest-${crypto.randomUUID()}`;
    const token = signToken({
      uid,
      isGuest: true,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.json({
      token,
      ...buildUserState(uid, true),
    });
  });

  // Register Permanent Account (migrating active guest session data if present)
  app.post('/api/auth/register', (req: AuthenticatedRequest, res) => {
    const name = sanitizeString(req.body?.name, 80);
    const phone = sanitizeString(req.body?.phone, 20);
    const email = sanitizeString(req.body?.email, 100);
    const district = sanitizeString(req.body?.district, 40) || 'ঢাকা';
    const accountType: 'buyer' | 'seller' =
      req.body?.accountType === 'seller' ? 'seller' : 'buyer';
    const role =
      sanitizeString(req.body?.role, 60) ||
      (accountType === 'seller' ? 'দোকান মালিক ও সরবরাহকারী' : 'পাইকারি ও খুচরা ক্রেতা');
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !phone || password.length < 6) {
      res.status(400).json({
        error: 'নাম, মোবাইল নম্বর এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।',
      });
      return;
    }

    const db = readDatabase();
    const normalizePhone = (value: string) => {
      const banglaDigits = '০১২৩৪৫৬৭৮৯';
      let digits = value.replace(/[০-৯]/g, (d) => String(banglaDigits.indexOf(d))).replace(/\D/g, '');
      if (digits.startsWith('00880')) digits = digits.slice(2);
      if (digits.startsWith('880')) digits = '0' + digits.slice(3);
      return digits;
    };
    const normalizedPhone = normalizePhone(phone);

    if (!/^01[3-9]\d{8}$/.test(normalizedPhone)) {
      res.status(400).json({ error: 'সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন।' });
      return;
    }

    if (db.users.some((u) => normalizePhone(u.phone) === normalizedPhone)) {
      res.status(409).json({ error: 'এই মোবাইল নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।' });
      return;
    }

    const userId = `usr-${crypto.randomUUID()}`;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const guestPayload = verifyToken(authHeader.slice('Bearer '.length).trim());
      if (guestPayload && guestPayload.isGuest) {
        const guestId = guestPayload.uid;
        db.businesses = db.businesses.map((b) =>
          b.ownerId === guestId ? { ...b, ownerId: userId } : b
        );
        db.shops = db.shops.map((s) =>
          s.ownerId === guestId ? { ...s, ownerId: userId } : s
        );
        db.products = db.products.map((p) =>
          p.ownerId === guestId ? { ...p, ownerId: userId } : p
        );
        db.orders = db.orders.map((o) =>
          o.ownerId === guestId ? { ...o, ownerId: userId } : o
        );
        db.officialOrders = db.officialOrders.map((o) =>
          o.ownerId === guestId ? { ...o, ownerId: userId } : o
        );
        db.transportBookings = db.transportBookings.map((t) =>
          t.ownerId === guestId ? { ...t, ownerId: userId } : t
        );
        db.inquiries = db.inquiries.map((i) =>
          i.ownerId === guestId ? { ...i, ownerId: userId } : i
        );
        db.complaints = db.complaints.map((c) =>
          c.ownerId === guestId ? { ...c, ownerId: userId } : c
        );
        db.supportTickets = db.supportTickets.map((t) =>
          t.ownerId === guestId ? { ...t, ownerId: userId } : t
        );
        db.hotels = db.hotels.map((h) =>
          h.ownerId === guestId ? { ...h, ownerId: userId } : h
        );
        db.warehouses = db.warehouses.map((w) =>
          w.ownerId === guestId ? { ...w, ownerId: userId } : w
        );
        db.drivers = db.drivers.map((d) =>
          d.ownerId === guestId ? { ...d, ownerId: userId } : d
        );
        if (db.savedByUser[guestId]) {
          db.savedByUser[userId] = db.savedByUser[guestId];
          delete db.savedByUser[guestId];
        }
      }
    }

    db.users.push({
      id: userId,
      name,
      phone: normalizedPhone,
      email,
      district: ALL_DISTRICTS.includes(district) ? district : 'ঢাকা',
      role,
      accountType,
      status: 'সক্রিয়',
      passwordHash: hashSecret(password),
      createdAt: new Date().toISOString(),
    });
    writeDatabase(db);

    const token = signToken({
      uid: userId,
      isGuest: false,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      token,
      ...buildUserState(userId, false),
    });
  });

  // Login Existing Account
  app.post('/api/auth/login', (req, res) => {
    const phone = sanitizeString(req.body?.phone, 20).replace(/\s|-/g, '');
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!phone || !password) {
      res.status(400).json({ error: 'মোবাইল নম্বর এবং পাসওয়ার্ড দিন।' });
      return;
    }

    const db = readDatabase();
    const user = db.users.find((u) => u.phone.replace(/\s|-/g, '') === phone);
    if (!user || !verifySecret(password, user.passwordHash)) {
      res.status(401).json({ error: 'মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।' });
      return;
    }
    if (user.status === 'স্থগিত') {
      res.status(403).json({ error: 'আপনার অ্যাকাউন্ট সাময়িকভাবে স্থগিত রয়েছে। সাপোর্টে যোগাযোগ করুন।' });
      return;
    }

    const token = signToken({
      uid: user.id,
      isGuest: false,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      ...buildUserState(user.id, false),
    });
  });

  // Forgot Password (generates server-side reset code; clearly labeled demo code until live SMS gateway added)
  app.post('/api/auth/forgot-password', (req, res) => {
    const phone = sanitizeString(req.body?.phone, 20).replace(/\s|-/g, '');
    if (!phone) {
      res.status(400).json({ error: 'নিবন্ধিত মোবাইল নম্বর দিন।' });
      return;
    }
    const db = readDatabase();
    const user = db.users.find((u) => u.phone.replace(/\s|-/g, '') === phone);
    if (!user) {
      res.status(404).json({ error: 'এই মোবাইল নম্বরে কোনো নিবন্ধিত অ্যাকাউন্ট পাওয়া যায়নি।' });
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    db.passwordResets = db.passwordResets.filter(
      (r) => r.phone !== phone && r.expiresAt > Date.now()
    );
    db.passwordResets.push({
      phone,
      code,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
    writeDatabase(db);

    res.json({
      ok: true,
      demoResetCode: code,
      message: 'পাসওয়ার্ড রিসেট কোড তৈরি হয়েছে (লাইভ SMS গেটওয়ে না থাকায় ডেমো কোড প্রদর্শিত হচ্ছে)।',
    });
  });

  // Reset Password
  app.post('/api/auth/reset-password', (req, res) => {
    const phone = sanitizeString(req.body?.phone, 20).replace(/\s|-/g, '');
    const code = sanitizeString(req.body?.code, 10);
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!phone || !code || newPassword.length < 6) {
      res.status(400).json({ error: 'মোবাইল নম্বর, রিসেট কোড এবং কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।' });
      return;
    }

    const db = readDatabase();
    const resetEntry = db.passwordResets.find(
      (r) => r.phone === phone && r.code === code && r.expiresAt > Date.now()
    );
    if (!resetEntry) {
      res.status(400).json({ error: 'রিসেট কোড সঠিক নয় বা মেয়াদ শেষ হয়েছে।' });
      return;
    }

    const userIdx = db.users.findIndex((u) => u.phone.replace(/\s|-/g, '') === phone);
    if (userIdx < 0) {
      res.status(404).json({ error: 'ব্যবহারকারী পাওয়া যায়নি।' });
      return;
    }

    db.users[userIdx] = {
      ...db.users[userIdx],
      passwordHash: hashSecret(newPassword),
    };
    db.passwordResets = db.passwordResets.filter((r) => r.phone !== phone);
    writeDatabase(db);

    res.json({ ok: true, message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে। এখন সাইন ইন করুন।' });
  });

  // Fetch Current Account State
  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    res.json(buildUserState(auth.uid, auth.isGuest));
  });

  // Update Profile
  app.put('/api/auth/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const name = sanitizeString(req.body?.name, 80);
    const phone = sanitizeString(req.body?.phone, 20);
    const email = sanitizeString(req.body?.email, 100);
    const district = sanitizeString(req.body?.district, 40) || 'ঢাকা';
    const role = sanitizeString(req.body?.role, 60) || 'পাইকারি ও খুচরা ক্রেতা';
    const accountType: 'buyer' | 'seller' =
      req.body?.accountType === 'seller' ? 'seller' : 'buyer';

    if (!name) {
      res.status(400).json({ error: 'পূর্ণ নাম প্রদান করুন।' });
      return;
    }

    const db = readDatabase();
    const userIdx = db.users.findIndex((u) => u.id === auth.uid);
    if (userIdx >= 0) {
      db.users[userIdx] = {
        ...db.users[userIdx],
        name,
        phone: phone || db.users[userIdx].phone,
        email,
        district: ALL_DISTRICTS.includes(district) ? district : db.users[userIdx].district,
        role,
        accountType,
      };
      writeDatabase(db);
    }

    res.json({
      profile: {
        id: auth.uid,
        name,
        phone,
        email,
        district,
        role,
        accountType,
        isGuest: auth.isGuest,
      },
    });
  });

  // Create Real Product in Marketplace / Seller Panel
  app.post('/api/products', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const name = sanitizeString(req.body?.name, 140);
    const shopName = sanitizeString(req.body?.shopName, 120);
    const category = sanitizeString(req.body?.category, 60) as Exclude<ProductCategory, 'সব পণ্য'>;
    const district = sanitizeString(req.body?.district, 40);
    const unit = sanitizeString(req.body?.unit, 40) || 'ইউনিট';
    const description =
      sanitizeString(req.body?.description, 500) ||
      'ব্যবসায়ী কর্তৃক মার্কেটপ্লেসে যুক্ত করা বাস্তব পাইকারি ও খুচরা পণ্য।';

    const wholesalePrice = Math.round(Number(req.body?.wholesalePrice));
    const retailPrice = Math.round(Number(req.body?.retailPrice));
    const minWholesaleQty = Math.max(1, Math.round(Number(req.body?.minWholesaleQty) || 5));
    const stock = Math.max(0, Math.min(100000, Math.round(Number(req.body?.stock) || 100)));

    if (!name || !shopName || !VALID_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'পণ্যের নাম, দোকান এবং সঠিক ক্যাটাগরি দিন।' });
      return;
    }
    if (
      !Number.isFinite(wholesalePrice) ||
      wholesalePrice <= 0 ||
      !Number.isFinite(retailPrice) ||
      retailPrice <= 0
    ) {
      res.status(400).json({ error: 'সঠিক পাইকারি ও খুচরা মূল্য প্রদান করুন।' });
      return;
    }

    const db = readDatabase();
    const userBusiness = db.businesses.find((b) => b.ownerId === auth.uid);

    const newProduct: Product = {
      id: `prod-real-${crypto.randomUUID().slice(0, 8)}`,
      name,
      category,
      district: ALL_DISTRICTS.includes(district) ? district : 'ঢাকা',
      shopId: userBusiness ? userBusiness.id : `shop-user-${auth.uid.slice(0, 8)}`,
      shopName,
      unit,
      wholesalePrice,
      retailPrice: Math.max(retailPrice, wholesalePrice),
      minWholesaleQty,
      stock,
      image: CATEGORY_DEFAULT_IMAGES[category],
      description,
      variants: ['স্ট্যান্ডার্ড প্যাক', 'কাস্টম অর্ডার'],
      specs: [
        { label: 'সরবরাহকারী', value: shopName },
        { label: 'জেলা', value: ALL_DISTRICTS.includes(district) ? district : 'ঢাকা' },
        { label: 'ইউনিট', value: unit },
      ],
      approvalStatus: 'অপেক্ষমাণ',
      dataSource: 'real',
      ownerId: auth.uid,
      createdAt: new Date().toISOString(),
    };

    db.products.unshift(newProduct);
    writeDatabase(db);
    res.status(201).json({ product: newProduct });
  });

  // Seller: Edit Product Details
  app.patch('/api/products/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const productId = sanitizeString(req.params.id, 80);
    const db = readDatabase();
    const idx = db.products.findIndex((p) => p.id === productId);
    if (idx < 0) {
      res.status(404).json({ error: 'বাস্তব পণ্যটি ডাটাবেসে পাওয়া যায়নি।' });
      return;
    }
    if (db.products[idx].ownerId !== auth.uid && !auth.isAdmin) {
      res.status(403).json({ error: 'এই পণ্য সম্পাদনা করার অনুমতি নেই।' });
      return;
    }

    const existing = db.products[idx];
    const name = sanitizeString(req.body?.name, 140) || existing.name;
    const shopName = sanitizeString(req.body?.shopName, 120) || existing.shopName;
    const rawCat = sanitizeString(req.body?.category, 60) as Exclude<ProductCategory, 'সব পণ্য'>;
    const category = VALID_CATEGORIES.includes(rawCat) ? rawCat : existing.category;
    const rawDist = sanitizeString(req.body?.district, 40);
    const district = ALL_DISTRICTS.includes(rawDist) ? rawDist : existing.district;
    const unit = sanitizeString(req.body?.unit, 40) || existing.unit;
    const description = sanitizeString(req.body?.description, 500) || existing.description;

    const wholesalePrice =
      req.body?.wholesalePrice !== undefined
        ? Math.round(Number(req.body.wholesalePrice))
        : existing.wholesalePrice;
    const retailPrice =
      req.body?.retailPrice !== undefined
        ? Math.round(Number(req.body.retailPrice))
        : existing.retailPrice;
    const minWholesaleQty =
      req.body?.minWholesaleQty !== undefined
        ? Math.max(1, Math.round(Number(req.body.minWholesaleQty) || existing.minWholesaleQty))
        : existing.minWholesaleQty;
    const stock =
      req.body?.stock !== undefined
        ? Math.max(0, Math.min(100000, Math.round(Number(req.body.stock))))
        : existing.stock;

    if (!Number.isFinite(wholesalePrice) || wholesalePrice <= 0 || !Number.isFinite(retailPrice) || retailPrice <= 0) {
      res.status(400).json({ error: 'সঠিক পাইকারি ও খুচরা মূল্য প্রদান করুন।' });
      return;
    }

    const updated: Product = {
      ...existing,
      name,
      shopName,
      category,
      district,
      unit,
      wholesalePrice,
      retailPrice: Math.max(retailPrice, wholesalePrice),
      minWholesaleQty,
      stock: Number.isFinite(stock) ? stock : existing.stock,
      description,
      image: CATEGORY_DEFAULT_IMAGES[category],
      specs: [
        { label: 'সরবরাহকারী', value: shopName },
        { label: 'জেলা', value: district },
        { label: 'ইউনিট', value: unit },
      ],
    };

    db.products[idx] = updated;
    writeDatabase(db);
    res.json({ product: updated });
  });

  // Seller: Update Stock
  app.patch('/api/products/:id/stock', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const productId = sanitizeString(req.params.id, 80);
    const stock = Math.round(Number(req.body?.stock));

    if (!Number.isFinite(stock) || stock < 0 || stock > 100000) {
      res.status(400).json({ error: 'সঠিক স্টক সংখ্যা প্রদান করুন (০ – ১,০০,০০০)।' });
      return;
    }

    const db = readDatabase();
    const idx = db.products.findIndex((p) => p.id === productId);
    if (idx < 0) {
      res.status(404).json({ error: 'বাস্তব পণ্যটি ডাটাবেসে পাওয়া যায়নি।' });
      return;
    }
    if (db.products[idx].ownerId !== auth.uid && !auth.isAdmin) {
      res.status(403).json({ error: 'এই পণ্যের স্টক পরিবর্তনের অনুমতি নেই।' });
      return;
    }

    db.products[idx] = { ...db.products[idx], stock };
    writeDatabase(db);
    res.json({ product: db.products[idx] });
  });

  // Seller Overview (Real seller products, orders & customers)
  app.get('/api/seller/overview', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const db = readDatabase();
    const business = db.businesses.find((b) => b.ownerId === auth.uid) ?? null;
    const myProducts = db.products.filter((p) => p.ownerId === auth.uid);
    const myProductIds = new Set(myProducts.map((p) => p.id));

    const sellerOrders = db.orders.filter(
      (o) =>
        o.ownerId === auth.uid ||
        o.items.some((item) => myProductIds.has(item.productId))
    );

    res.json({
      business,
      products: myProducts,
      orders: sellerOrders,
    });
  });

  // Register or Update Real Business (Seller Account / Factory)
  app.post('/api/businesses', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const businessName = sanitizeString(req.body?.businessName, 120);
    const ownerName = sanitizeString(req.body?.ownerName, 80);
    const phone = sanitizeString(req.body?.phone, 20);
    const businessType = sanitizeString(req.body?.businessType, 40) as Shop['businessType'];
    const category = sanitizeString(req.body?.category, 60) as Exclude<ProductCategory, 'সব পণ্য'>;
    const division = sanitizeString(req.body?.division, 40);
    const district = sanitizeString(req.body?.district, 40);
    const address = sanitizeString(req.body?.address, 250);
    const tradeLicense = sanitizeString(req.body?.tradeLicense, 80) || 'প্রক্রিয়াধীন';
    const factoryCapacity = sanitizeString(req.body?.factoryCapacity, 140);
    const minFactoryOrder = sanitizeString(req.body?.minFactoryOrder, 80);

    if (
      !businessName ||
      !ownerName ||
      !phone ||
      !address ||
      !VALID_BUSINESS_TYPES.includes(businessType) ||
      !VALID_CATEGORIES.includes(category) ||
      !DIVISIONS_WITH_DISTRICTS[division]
    ) {
      res.status(400).json({ error: 'অনুগ্রহ করে সকল আবশ্যক ব্যবসায়িক তথ্য সঠিকভাবে পূরণ করুন।' });
      return;
    }

    const db = readDatabase();
    const existing = db.businesses.find((b) => b.ownerId === auth.uid);
    const bizId = existing?.id ?? `DFH-BIZ-${Math.floor(10000 + Math.random() * 90000)}`;

    const registration: BusinessRegistration = {
      id: bizId,
      ownerId: auth.uid,
      businessName,
      ownerName,
      phone,
      businessType,
      category,
      division,
      district: ALL_DISTRICTS.includes(district) ? district : DIVISIONS_WITH_DISTRICTS[division][0],
      address,
      tradeLicense,
      registeredAt: existing?.registeredAt ?? new Date().toISOString(),
      status: 'যাচাইকৃত নিবন্ধন',
    };

    const cleanWhatsapp = phone.replace(/[^0-9]/g, '');
    const whatsappNumber = cleanWhatsapp.startsWith('88')
      ? cleanWhatsapp
      : cleanWhatsapp.startsWith('0')
      ? `88${cleanWhatsapp}`
      : cleanWhatsapp;

    const shopEntry: Shop = {
      id: bizId,
      ownerId: auth.uid,
      name: businessName,
      category,
      businessType,
      division,
      district: registration.district,
      area: registration.district,
      address,
      phone,
      whatsapp: whatsappNumber,
      owner: ownerName,
      establishedYear: '২০২৬',
      openingHours: 'সকাল ৯:০০ – রাত ৮:৩০',
      deliveryAvailable: true,
      factoryCapacity: factoryCapacity || undefined,
      minFactoryOrder: minFactoryOrder || undefined,
      description: `${registration.district} ভিত্তিক নিবন্ধিত ${businessType} প্রতিষ্ঠান (${category})।`,
      verifiedStatus: 'যাচাইকৃত',
      dataSource: 'real',
    };

    const bizIdx = db.businesses.findIndex((b) => b.ownerId === auth.uid);
    if (bizIdx >= 0) {
      db.businesses[bizIdx] = registration;
    } else {
      db.businesses.unshift(registration);
    }

    const shopIdx = db.shops.findIndex((s) => s.id === bizId);
    if (shopIdx >= 0) {
      db.shops[shopIdx] = shopEntry;
    } else {
      db.shops.unshift(shopEntry);
    }

    writeDatabase(db);
    res.status(201).json({ registration, shop: shopEntry });
  });

  // Place Order (authoritative server-side price & delivery fee calculation)
  app.post('/api/orders', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const customerName = sanitizeString(req.body?.customerName, 80);
    const phone = sanitizeString(req.body?.phone, 20);
    const district = sanitizeString(req.body?.district, 40) || 'ঢাকা';
    const address = sanitizeString(req.body?.address, 250);
    const paymentMethod = sanitizeString(req.body?.paymentMethod, 50) as PaymentMethod;
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (
      !customerName ||
      !phone ||
      !address ||
      !VALID_PAYMENT_METHODS.includes(paymentMethod) ||
      rawItems.length === 0
    ) {
      res.status(400).json({ error: 'সঠিক অর্ডার ও ডেলিভারি তথ্য প্রদান করুন।' });
      return;
    }

    const db = readDatabase();
    if (paymentMethod === 'ক্যাশ অন ডেলিভারি (COD)' && !db.settings.codEnabled) {
      res.status(400).json({ error: 'বর্তমানে ক্যাশ অন ডেলিভারি সাময়িকভাবে বন্ধ আছে।' });
      return;
    }

    const allProducts = [...db.products, ...DEMO_PRODUCTS];
    const orderItems: OrderItemSnapshot[] = [];

    for (const raw of rawItems) {
      const productId = sanitizeString(raw?.productId, 80);
      const variant = sanitizeString(raw?.variant, 80) || 'স্ট্যান্ডার্ড';
      const quantity = Math.round(Number(raw?.quantity));
      if (!productId || !Number.isFinite(quantity) || quantity < 1 || quantity > 10000) {
        res.status(400).json({ error: 'অবৈধ পণ্যের পরিমাণ।' });
        return;
      }
      const product = allProducts.find((p) => p.id === productId);
      if (!product) {
        res.status(404).json({ error: 'নির্বাচিত পণ্য পাওয়া যায়নি।' });
        return;
      }
      const isWholesale = quantity >= product.minWholesaleQty;
      const unitPrice = isWholesale ? product.wholesalePrice : product.retailPrice;
      orderItems.push({
        productId: product.id,
        name: product.name,
        variant,
        quantity,
        unitPrice,
        isWholesale,
      });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const deliveryFee =
      subtotal >= db.settings.freeDeliveryThreshold ? 0 : db.settings.standardDeliveryFee;
    const totalAmount = subtotal + deliveryFee;

    const order: Order = {
      id: `DFH-${Math.floor(100000 + Math.random() * 900000)}`,
      ownerId: auth.uid,
      items: orderItems,
      customerName,
      phone,
      district: ALL_DISTRICTS.includes(district) ? district : 'ঢাকা',
      address,
      paymentMethod,
      subtotal,
      deliveryFee,
      totalAmount,
      status: 'নিশ্চিতকৃত',
      codStatus: paymentMethod === 'ক্যাশ অন ডেলিভারি (COD)' ? 'অপেক্ষমাণ' : 'প্রযোজ্য নয়',
      courierName: 'DFH এক্সপ্রেস কার্গো',
      trackingNote: 'অর্ডারটি গৃহীত হয়েছে এবং প্যাকিংয়ের জন্য প্রস্তুত করা হচ্ছে।',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(order);
    writeDatabase(db);
    res.status(201).json({ order });
  });

  // Cancel Order (Buyer ownership check)
  app.patch('/api/orders/:id/cancel', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const orderId = sanitizeString(req.params.id, 40);
    const db = readDatabase();
    const idx = db.orders.findIndex((o) => o.id === orderId);

    if (idx < 0) {
      res.status(404).json({ error: 'অর্ডার পাওয়া যায়নি।' });
      return;
    }
    if (db.orders[idx].ownerId !== auth.uid && !auth.isAdmin) {
      res.status(403).json({ error: 'এই অর্ডার পরিবর্তন করার অনুমতি নেই।' });
      return;
    }

    db.orders[idx] = {
      ...db.orders[idx],
      status: 'বাতিল',
      trackingNote: 'ক্রেতার অনুরোধে অর্ডারটি বাতিল করা হয়েছে।',
    };
    writeDatabase(db);
    res.json({ order: db.orders[idx] });
  });

  // Seller: Update Order Fulfillment Status
  app.patch('/api/orders/:id/status', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const orderId = sanitizeString(req.params.id, 40);
    const nextStatus = sanitizeString(req.body?.status, 40) as OrderStatus;

    if (!VALID_ORDER_STATUSES.includes(nextStatus)) {
      res.status(400).json({ error: 'অবৈধ অর্ডার স্ট্যাটাস।' });
      return;
    }

    const db = readDatabase();
    const idx = db.orders.findIndex((o) => o.id === orderId);
    if (idx < 0) {
      res.status(404).json({ error: 'অর্ডার পাওয়া যায়নি।' });
      return;
    }

    const myProductIds = new Set(
      db.products.filter((p) => p.ownerId === auth.uid).map((p) => p.id)
    );
    const isSellerForOrder =
      db.orders[idx].ownerId === auth.uid ||
      db.orders[idx].items.some((i) => myProductIds.has(i.productId));

    if (!isSellerForOrder && !auth.isAdmin) {
      res.status(403).json({ error: 'এই অর্ডার আপডেট করার অনুমতি নেই।' });
      return;
    }

    db.orders[idx] = {
      ...db.orders[idx],
      status: nextStatus,
      codStatus:
        nextStatus === 'ডেলিভারি সম্পন্ন' &&
        db.orders[idx].paymentMethod === 'ক্যাশ অন ডেলিভারি (COD)'
          ? 'সংগৃহীত'
          : db.orders[idx].codStatus,
      trackingNote: `অর্ডারের বর্তমান অবস্থা: ${nextStatus}`,
    };
    writeDatabase(db);
    res.json({ order: db.orders[idx] });
  });

  // Transport Fare Estimate & Booking
  app.post('/api/transport/estimate', (req, res) => {
    const pickupDistrict = sanitizeString(req.body?.pickupDistrict, 40) || 'ঢাকা';
    const deliveryDistrict = sanitizeString(req.body?.deliveryDistrict, 40) || 'চট্টগ্রাম';
    const vehicleType = sanitizeString(req.body?.vehicleType, 30) as VehicleTypeId;
    const weightKg = Math.max(5, Math.min(5000, Math.round(Number(req.body?.weightKg) || 100)));

    const validVehicle = VEHICLE_OPTIONS.find((v) => v.id === vehicleType);
    if (!validVehicle) {
      res.status(400).json({ error: 'সঠিক গাড়ির ধরন নির্বাচন করুন।' });
      return;
    }

    const estimatedFare = calculateTransportFare(
      pickupDistrict,
      deliveryDistrict,
      vehicleType,
      weightKg
    );
    res.json({ estimatedFare, eta: validVehicle.eta });
  });

  app.post('/api/transport', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const pickupDistrict = sanitizeString(req.body?.pickupDistrict, 40);
    const deliveryDistrict = sanitizeString(req.body?.deliveryDistrict, 40);
    const vehicleType = sanitizeString(req.body?.vehicleType, 30) as VehicleTypeId;
    const weightKg = Math.max(5, Math.min(5000, Math.round(Number(req.body?.weightKg) || 0)));
    const cargoType = sanitizeString(req.body?.cargoType, 100);
    const senderName = sanitizeString(req.body?.senderName, 80);
    const receiverPhone = sanitizeString(req.body?.receiverPhone, 20);
    const pickupAddress = sanitizeString(req.body?.pickupAddress, 250);
    const pickupDate = sanitizeString(req.body?.pickupDate, 20);

    const vehicle = VEHICLE_OPTIONS.find((v) => v.id === vehicleType);
    if (
      !vehicle ||
      !ALL_DISTRICTS.includes(pickupDistrict) ||
      !ALL_DISTRICTS.includes(deliveryDistrict) ||
      !cargoType ||
      !senderName ||
      !receiverPhone ||
      !pickupAddress
    ) {
      res.status(400).json({ error: 'পরিবহন বুকিংয়ের সকল তথ্য সঠিকভাবে পূরণ করুন।' });
      return;
    }

    const estimatedFare = calculateTransportFare(
      pickupDistrict,
      deliveryDistrict,
      vehicleType,
      weightKg
    );

    const booking: TransportBooking = {
      id: `TR-${Math.floor(10000 + Math.random() * 90000)}`,
      ownerId: auth.uid,
      pickupDistrict,
      deliveryDistrict,
      vehicleType,
      vehicleLabel: vehicle.label,
      weightKg,
      cargoType,
      senderName,
      receiverPhone,
      pickupAddress,
      pickupDate: pickupDate || new Date().toISOString().split('T')[0],
      estimatedFare,
      status: 'বুকিং নিশ্চিত',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.transportBookings.unshift(booking);
    writeDatabase(db);
    res.status(201).json({ booking });
  });

  app.patch('/api/transport/:id/cancel', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const bookingId = sanitizeString(req.params.id, 40);
    const db = readDatabase();
    const idx = db.transportBookings.findIndex((b) => b.id === bookingId);

    if (idx < 0) {
      res.status(404).json({ error: 'বুকিং পাওয়া যায়নি।' });
      return;
    }
    if (db.transportBookings[idx].ownerId !== auth.uid && !auth.isAdmin) {
      res.status(403).json({ error: 'এই বুকিং পরিবর্তন করার অনুমতি নেই।' });
      return;
    }

    db.transportBookings[idx] = { ...db.transportBookings[idx], status: 'বাতিল' };
    writeDatabase(db);
    res.json({ booking: db.transportBookings[idx] });
  });

  // Return-Load Transport APIs
  app.post('/api/return-loads', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const fromDistrict = sanitizeString(req.body?.fromDistrict, 40);
    const currentArea = sanitizeString(req.body?.currentArea, 120);
    const toDistrict = sanitizeString(req.body?.toDistrict, 40);
    const returnArea = sanitizeString(req.body?.returnArea, 120);
    const driverName = sanitizeString(req.body?.driverName, 80);
    const vehicleLabel = sanitizeString(req.body?.vehicleLabel, 60);
    const vehicleNumber = sanitizeString(req.body?.vehicleNumber, 40);
    const capacityKg = Math.max(100, Math.min(20000, Math.round(Number(req.body?.capacityKg) || 1000)));
    const availableDate = sanitizeString(req.body?.availableDate, 20);
    const discountedFare = Math.round(Number(req.body?.discountedFare));
    const driverPhone = sanitizeString(req.body?.driverPhone, 20);
    const notes = sanitizeString(req.body?.notes, 250);

    if (
      !ALL_DISTRICTS.includes(fromDistrict) ||
      !ALL_DISTRICTS.includes(toDistrict) ||
      !vehicleLabel ||
      !driverPhone ||
      !Number.isFinite(discountedFare) ||
      discountedFare <= 0
    ) {
      res.status(400).json({ error: 'রিটার্ন-লোড ট্রিপের সকল সঠিক তথ্য প্রদান করুন।' });
      return;
    }

    const trip: ReturnLoadTrip = {
      id: `RL-${Math.floor(10000 + Math.random() * 90000)}`,
      ownerId: auth.uid,
      fromDistrict,
      currentArea: currentArea || undefined,
      toDistrict,
      returnArea: returnArea || undefined,
      driverName: driverName || undefined,
      vehicleLabel,
      vehicleNumber: vehicleNumber || undefined,
      capacityKg,
      availableDate: availableDate || new Date().toISOString().split('T')[0],
      discountedFare,
      driverPhone,
      notes: notes || undefined,
      status: 'খালি আছে',
      dataSource: 'real',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.returnLoads.unshift(trip);
    writeDatabase(db);
    res.status(201).json({ trip });
  });

  app.post('/api/return-loads/:id/book', requireAuth, (req: AuthenticatedRequest, res) => {
    const tripId = sanitizeString(req.params.id, 40);
    const db = readDatabase();
    const idx = db.returnLoads.findIndex((t) => t.id === tripId);
    if (idx < 0) {
      res.status(404).json({ error: 'বাস্তব রিটার্ন-লোড ট্রিপ পাওয়া যায়নি।' });
      return;
    }
    if (db.returnLoads[idx].status === 'বুকড') {
      res.status(409).json({ error: 'এই ট্রিপটি ইতিমধ্যেই বুক করা হয়েছে।' });
      return;
    }
    db.returnLoads[idx] = { ...db.returnLoads[idx], status: 'বুকড' };
    writeDatabase(db);
    res.json({ trip: db.returnLoads[idx] });
  });

  // Reviews & Ratings
  app.post('/api/reviews', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const productId = sanitizeString(req.body?.productId, 80);
    const productName = sanitizeString(req.body?.productName, 140);
    const authorName = sanitizeString(req.body?.authorName, 80);
    const comment = sanitizeString(req.body?.comment, 500);
    const rating = Math.max(1, Math.min(5, Math.round(Number(req.body?.rating) || 5)));

    if (!productId || !productName || !authorName || !comment) {
      res.status(400).json({ error: 'পণ্য, আপনার নাম ও রিভিউ মন্তব্য লিখুন।' });
      return;
    }

    const review: ReviewItem = {
      id: `REV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      ownerId: auth.uid,
      productId,
      productName,
      authorName,
      rating,
      comment,
      dataSource: 'real',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.reviews.unshift(review);
    writeDatabase(db);
    res.status(201).json({ review });
  });

  // Complaints
  app.post('/api/complaints', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const complainantName = sanitizeString(req.body?.complainantName, 80);
    const phone = sanitizeString(req.body?.phone, 20);
    const subject = sanitizeString(req.body?.subject, 120);
    const orderOrBookingId = sanitizeString(req.body?.orderOrBookingId, 60) || 'প্রযোজ্য নয়';
    const details = sanitizeString(req.body?.details, 800);

    if (!complainantName || !phone || !subject || !details) {
      res.status(400).json({ error: 'নাম, মোবাইল নম্বর, অভিযোগের বিষয় ও বিস্তারিত লিখুন।' });
      return;
    }

    const complaint: ComplaintItem = {
      id: `CMP-${Math.floor(10000 + Math.random() * 90000)}`,
      ownerId: auth.uid,
      complainantName,
      phone,
      subject,
      orderOrBookingId,
      details,
      status: 'অপেক্ষমাণ',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.complaints.unshift(complaint);
    writeDatabase(db);
    res.status(201).json({ complaint });
  });

  // Customer Support Tickets
  app.post('/api/support', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const name = sanitizeString(req.body?.name, 80);
    const phone = sanitizeString(req.body?.phone, 20);
    const topic = sanitizeString(req.body?.topic, 100);
    const message = sanitizeString(req.body?.message, 800);

    if (!name || !phone || !topic || !message) {
      res.status(400).json({ error: 'নাম, মোবাইল নম্বর, বিষয় ও বার্তা লিখুন।' });
      return;
    }

    const ticket: SupportTicket = {
      id: `SUP-${Math.floor(10000 + Math.random() * 90000)}`,
      ownerId: auth.uid,
      name,
      phone,
      topic,
      message,
      status: 'গৃহীত',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.supportTickets.unshift(ticket);
    writeDatabase(db);
    res.status(201).json({ ticket });
  });

  // Toggle Saved Product
  app.post('/api/saved/:productId', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const productId = sanitizeString(req.params.productId, 80);
    if (!productId) {
      res.status(400).json({ error: 'অবৈধ পণ্য আইডি।' });
      return;
    }

    const db = readDatabase();
    const current = db.savedByUser[auth.uid] ?? [];
    const exists = current.includes(productId);
    const next = exists ? current.filter((id) => id !== productId) : [productId, ...current];
    db.savedByUser[auth.uid] = next;
    writeDatabase(db);

    res.json({ savedProductIds: next, saved: !exists });
  });

  // Send Shop Inquiry
  app.post('/api/inquiries', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const shopId = sanitizeString(req.body?.shopId, 80);
    const shopName = sanitizeString(req.body?.shopName, 120);
    const senderName = sanitizeString(req.body?.senderName, 80);
    const senderPhone = sanitizeString(req.body?.senderPhone, 20);
    const message = sanitizeString(req.body?.message, 600);

    if (!shopId || !shopName || !senderName || !senderPhone || !message) {
      res.status(400).json({ error: 'সকল তথ্য ও বার্তা সঠিকভাবে পূরণ করুন।' });
      return;
    }

    const inquiry: ShopInquiry = {
      id: `INQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      ownerId: auth.uid,
      shopId,
      shopName,
      senderName,
      senderPhone,
      message,
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.inquiries.unshift(inquiry);
    writeDatabase(db);
    res.status(201).json({ inquiry });
  });

  // Hotels & Restaurants Listing
  app.post('/api/hotels', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const name = sanitizeString(req.body?.name, 120);
    const type = sanitizeString(req.body?.type, 50) as HotelListing['type'];
    const division = sanitizeString(req.body?.division, 40);
    const district = sanitizeString(req.body?.district, 40);
    const area = sanitizeString(req.body?.area, 80);
    const address = sanitizeString(req.body?.address, 220);
    const phone = sanitizeString(req.body?.phone, 25);
    const priceRange = sanitizeString(req.body?.priceRange, 80) || 'আলোচনা সাপেক্ষে';
    const capacityLabel = sanitizeString(req.body?.capacityLabel, 80) || 'ব্যবসায়িক সেবা';
    const facilities = sanitizeString(req.body?.facilities, 160) || 'ওয়াই-ফাই ও পার্কিং';
    const description = sanitizeString(req.body?.description, 320) || 'নিবন্ধিত হোটেল ও রেস্তোরাঁ';

    const validTypes: HotelListing['type'][] = [
      'আবাসিক হোটেল',
      'রেস্তোরাঁ ও ডাইনিং',
      'ক্যাটারিং ও কনভেনশন',
    ];
    if (!name || !address || !phone || !validTypes.includes(type) || !DIVISIONS_WITH_DISTRICTS[division]) {
      res.status(400).json({ error: 'হোটেল বা রেস্তোরাঁর সকল আবশ্যক তথ্য সঠিকভাবে দিন।' });
      return;
    }

    const hotel: HotelListing = {
      id: `HTL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      ownerId: auth.uid,
      name,
      type,
      division,
      district: ALL_DISTRICTS.includes(district) ? district : DIVISIONS_WITH_DISTRICTS[division][0],
      area: area || district || division,
      address,
      phone,
      priceRange,
      capacityLabel,
      facilities,
      description,
      dataSource: 'real',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.hotels.unshift(hotel);
    writeDatabase(db);
    res.status(201).json({ hotel });
  });

  // Godowns & Warehouses Listing
  app.post('/api/warehouses', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const name = sanitizeString(req.body?.name, 120);
    const storageType = sanitizeString(req.body?.storageType, 50) as WarehouseListing['storageType'];
    const division = sanitizeString(req.body?.division, 40);
    const district = sanitizeString(req.body?.district, 40);
    const area = sanitizeString(req.body?.area, 80);
    const address = sanitizeString(req.body?.address, 220);
    const phone = sanitizeString(req.body?.phone, 25);
    const sizeSqFt = Math.max(200, Math.min(500000, Math.round(Number(req.body?.sizeSqFt) || 2000)));
    const monthlyRent = Math.max(1000, Math.round(Number(req.body?.monthlyRent) || 25000));
    const availableSpaceLabel =
      sanitizeString(req.body?.availableSpaceLabel, 100) || `${sizeSqFt} বর্গফুট খালি`;
    const securityFeatures =
      sanitizeString(req.body?.securityFeatures, 160) || 'সিসিটিভি ও নিরাপত্তা প্রহরী';
    const description = sanitizeString(req.body?.description, 320) || 'বাণিজ্যিক গোডাউন ও ওয়্যারহাউস';

    const validStorage: WarehouseListing['storageType'][] = [
      'শুকনো গুদাম',
      'কোল্ড স্টোরেজ',
      'কন্টেইনার ডিপো',
    ];
    if (
      !name ||
      !address ||
      !phone ||
      !validStorage.includes(storageType) ||
      !DIVISIONS_WITH_DISTRICTS[division]
    ) {
      res.status(400).json({ error: 'গোডাউনের সকল আবশ্যক তথ্য সঠিকভাবে পূরণ করুন।' });
      return;
    }

    const warehouse: WarehouseListing = {
      id: `WH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      ownerId: auth.uid,
      name,
      storageType,
      division,
      district: ALL_DISTRICTS.includes(district) ? district : DIVISIONS_WITH_DISTRICTS[division][0],
      area: area || district || division,
      address,
      phone,
      sizeSqFt,
      monthlyRent,
      availableSpaceLabel,
      securityFeatures,
      description,
      dataSource: 'real',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.warehouses.unshift(warehouse);
    writeDatabase(db);
    res.status(201).json({ warehouse });
  });

  // Vehicle Owner & Driver Profile Registration
  app.post('/api/drivers', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const driverName = sanitizeString(req.body?.driverName, 80);
    const ownerName = sanitizeString(req.body?.ownerName, 100) || driverName;
    const phone = sanitizeString(req.body?.phone, 25);
    const district = sanitizeString(req.body?.district, 40);
    const homeArea = sanitizeString(req.body?.homeArea, 100);
    const vehicleLabel = sanitizeString(req.body?.vehicleLabel, 60);
    const vehicleNumber = sanitizeString(req.body?.vehicleNumber, 40);
    const capacityKg = Math.max(200, Math.min(25000, Math.round(Number(req.body?.capacityKg) || 1500)));
    const experienceYears = Math.max(0, Math.min(50, Math.round(Number(req.body?.experienceYears) || 2)));
    const preferredRoutes = sanitizeString(req.body?.preferredRoutes, 140) || `${district} ↔ ঢাকা`;

    if (!driverName || !phone || !vehicleLabel || !vehicleNumber || !ALL_DISTRICTS.includes(district)) {
      res.status(400).json({ error: 'ড্রাইভারের নাম, ফোন, জেলা, গাড়ির ধরন ও নম্বর দিন।' });
      return;
    }

    const driver: DriverProfile = {
      id: `DRV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      ownerId: auth.uid,
      driverName,
      ownerName,
      phone,
      district,
      homeArea: homeArea || district,
      vehicleLabel,
      vehicleNumber,
      capacityKg,
      experienceYears,
      rating: 5.0,
      availableNow: true,
      preferredRoutes,
      dataSource: 'real',
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    db.drivers.unshift(driver);
    writeDatabase(db);
    res.status(201).json({ driver });
  });

  // ==================== ADMIN ROUTES ====================
  app.get('/api/admin/status', (_req, res) => {
    const db = readDatabase();
    const hasEnv = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({
      configured: hasEnv || Boolean(db.adminPasscodeHash),
      usesEnvPasscode: hasEnv,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const hasEnv = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const db = readDatabase();

    if (hasEnv || db.adminPasscodeHash) {
      res.status(409).json({ error: 'অ্যাডমিন পাসকোড ইতিমধ্যেই সেট করা আছে।' });
      return;
    }
    if (passcode.length < 6) {
      res.status(400).json({ error: 'কমপক্ষে ৬ অক্ষরের অ্যাডমিন পাসকোড দিন।' });
      return;
    }

    db.adminPasscodeHash = hashSecret(passcode);
    writeDatabase(db);

    const adminToken = signToken({
      uid: 'admin-root',
      isGuest: false,
      isAdmin: true,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ adminToken });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const db = readDatabase();

    if (!passcode) {
      res.status(400).json({ error: 'অ্যাডমিন পাসকোড দিন।' });
      return;
    }

    let valid = false;
    if (envPasscode && envPasscode.length > 0) {
      valid = verifyEnvPasscode(passcode, envPasscode);
    } else if (db.adminPasscodeHash) {
      valid = verifySecret(passcode, db.adminPasscodeHash);
    } else {
      res.status(400).json({ error: 'প্রথমে অ্যাডমিন পাসকোড সেটআপ করুন।' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'অ্যাডমিন পাসকোড সঠিক নয়।' });
      return;
    }

    const adminToken = signToken({
      uid: 'admin-root',
      isGuest: false,
      isAdmin: true,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.json({ adminToken });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = readDatabase();
    const safeUsers = db.users.map(({ passwordHash: _ph, ...rest }) => rest);

    res.json({
      users: safeUsers,
      businesses: db.businesses,
      shops: db.shops,
      products: db.products,
      orders: db.orders,
      reviews: db.reviews,
      complaints: db.complaints,
      supportTickets: db.supportTickets,
      transportBookings: db.transportBookings,
      returnLoads: db.returnLoads,
      settings: db.settings,
    });
  });

  app.patch('/api/admin/users/:id', requireAdmin, (req, res) => {
    const userId = sanitizeString(req.params.id, 80);
    const status = req.body?.status === 'স্থগিত' ? 'স্থগিত' : 'সক্রিয়';
    const accountType = req.body?.accountType === 'seller' ? 'seller' : 'buyer';

    const db = readDatabase();
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx < 0) {
      res.status(404).json({ error: 'ব্যবহারকারী পাওয়া যায়নি।' });
      return;
    }
    db.users[idx] = {
      ...db.users[idx],
      status,
      accountType: req.body?.accountType ? accountType : db.users[idx].accountType,
    };
    writeDatabase(db);
    const { passwordHash: _ph, ...safeUser } = db.users[idx];
    res.json({ user: safeUser });
  });

  app.patch('/api/admin/businesses/:id', requireAdmin, (req, res) => {
    const bizId = sanitizeString(req.params.id, 80);
    const nextStatus: BusinessRegistration['status'] =
      req.body?.status === 'স্থগিত' ? 'স্থগিত' : 'যাচাইকৃত নিবন্ধন';

    const db = readDatabase();
    const idx = db.businesses.findIndex((b) => b.id === bizId);
    if (idx < 0) {
      res.status(404).json({ error: 'বিক্রেতা নিবন্ধন পাওয়া যায়নি।' });
      return;
    }
    db.businesses[idx] = { ...db.businesses[idx], status: nextStatus };

    const shopIdx = db.shops.findIndex((s) => s.id === bizId);
    if (shopIdx >= 0) {
      db.shops[shopIdx] = {
        ...db.shops[shopIdx],
        verifiedStatus: nextStatus === 'স্থগিত' ? 'স্থগিত' : 'যাচাইকৃত',
      };
    }

    writeDatabase(db);
    res.json({ business: db.businesses[idx] });
  });

  app.patch('/api/admin/products/:id/approval', requireAdmin, (req, res) => {
    const productId = sanitizeString(req.params.id, 80);
    const approvalStatus = sanitizeString(req.body?.approvalStatus, 30) as ApprovalStatus;
    if (!['অনুমোদিত', 'অপেক্ষমাণ', 'বাতিল'].includes(approvalStatus)) {
      res.status(400).json({ error: 'অবৈধ অনুমোদন স্ট্যাটাস।' });
      return;
    }

    const db = readDatabase();
    const idx = db.products.findIndex((p) => p.id === productId);
    if (idx < 0) {
      res.status(404).json({ error: 'পণ্যটি পাওয়া যায়নি।' });
      return;
    }
    db.products[idx] = { ...db.products[idx], approvalStatus };
    writeDatabase(db);
    res.json({ product: db.products[idx] });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const orderId = sanitizeString(req.params.id, 60);
    const db = readDatabase();
    const idx = db.orders.findIndex((o) => o.id === orderId);
    if (idx < 0) {
      res.status(404).json({ error: 'অর্ডার পাওয়া যায়নি।' });
      return;
    }

    const status = sanitizeString(req.body?.status, 40) as OrderStatus;
    const codStatus = sanitizeString(req.body?.codStatus, 40) as CodStatus;
    const courierName = sanitizeString(req.body?.courierName, 80);
    const trackingNote = sanitizeString(req.body?.trackingNote, 200);

    db.orders[idx] = {
      ...db.orders[idx],
      status: VALID_ORDER_STATUSES.includes(status) ? status : db.orders[idx].status,
      codStatus: VALID_COD_STATUSES.includes(codStatus) ? codStatus : db.orders[idx].codStatus,
      courierName: courierName || db.orders[idx].courierName,
      trackingNote: trackingNote || db.orders[idx].trackingNote,
    };
    writeDatabase(db);
    res.json({ order: db.orders[idx] });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const reviewId = sanitizeString(req.params.id, 80);
    const db = readDatabase();
    const before = db.reviews.length;
    db.reviews = db.reviews.filter((r) => r.id !== reviewId);
    if (db.reviews.length === before) {
      res.status(404).json({ error: 'রিভিউ পাওয়া যায়নি।' });
      return;
    }
    writeDatabase(db);
    res.json({ ok: true });
  });

  app.patch('/api/admin/complaints/:id', requireAdmin, (req, res) => {
    const complaintId = sanitizeString(req.params.id, 60);
    const status = sanitizeString(req.body?.status, 40) as ComplaintItem['status'];
    const adminNote = sanitizeString(req.body?.adminNote, 300);

    if (!['অপেক্ষমাণ', 'তদন্তাধীন', 'সমাধান হয়েছে'].includes(status)) {
      res.status(400).json({ error: 'অবৈধ অভিযোগ স্ট্যাটাস।' });
      return;
    }

    const db = readDatabase();
    const idx = db.complaints.findIndex((c) => c.id === complaintId);
    if (idx < 0) {
      res.status(404).json({ error: 'অভিযোগ পাওয়া যায়নি।' });
      return;
    }
    db.complaints[idx] = {
      ...db.complaints[idx],
      status,
      adminNote: adminNote || db.complaints[idx].adminNote,
    };
    writeDatabase(db);
    res.json({ complaint: db.complaints[idx] });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const db = readDatabase();
    const standardDeliveryFee = Math.max(
      0,
      Math.min(2000, Math.round(Number(req.body?.standardDeliveryFee ?? db.settings.standardDeliveryFee)))
    );
    const freeDeliveryThreshold = Math.max(
      0,
      Math.min(500000, Math.round(Number(req.body?.freeDeliveryThreshold ?? db.settings.freeDeliveryThreshold)))
    );
    const commissionPercent = Math.max(
      0,
      Math.min(25, Number(req.body?.commissionPercent ?? db.settings.commissionPercent))
    );
    const codEnabled =
      typeof req.body?.codEnabled === 'boolean' ? req.body.codEnabled : db.settings.codEnabled;
    const supportPhone =
      sanitizeString(req.body?.supportPhone, 25) || db.settings.supportPhone;
    const supportWhatsapp =
      sanitizeString(req.body?.supportWhatsapp, 25) || db.settings.supportWhatsapp;
    const announcement =
      sanitizeString(req.body?.announcement, 240) || db.settings.announcement;

    const nextSettings: PlatformSettings = {
      standardDeliveryFee,
      freeDeliveryThreshold,
      codEnabled,
      commissionPercent,
      supportPhone,
      supportWhatsapp,
      announcement,
    };
    db.settings = nextSettings;
    writeDatabase(db);
    res.json({ settings: nextSettings });
  });

  // ==================== DFH OFFICIAL MARKETPLACE ROUTES ====================
  app.get('/api/official/catalog', (_req, res) => {
    const db = readDatabase();
    const activeProducts = db.officialProducts
      .filter((p) => p.isActive)
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    res.json({
      products: activeProducts,
      categories: VALID_OFFICIAL_CATEGORIES,
    });
  });

  app.get('/api/official/orders', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const db = readDatabase();
    const orders = db.officialOrders.filter((o) => o.ownerId === auth.uid);
    res.json({ orders });
  });

  app.post('/api/official/orders', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const customerName = sanitizeString(req.body?.customerName, 80);
    const phone = sanitizeString(req.body?.phone, 20);
    const district = sanitizeString(req.body?.district, 40) || 'ঢাকা';
    const address = sanitizeString(req.body?.address, 250);
    const note = sanitizeString(req.body?.note, 250);
    const paymentMethod = sanitizeString(req.body?.paymentMethod, 60) as OfficialPaymentMethod;
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (
      !customerName ||
      !phone ||
      !address ||
      !VALID_OFFICIAL_PAYMENT_METHODS.includes(paymentMethod) ||
      rawItems.length === 0
    ) {
      res.status(400).json({ error: 'সঠিক অর্ডার, ক্রেতার নাম, ফোন ও ডেলিভারি ঠিকানা দিন।' });
      return;
    }

    const db = readDatabase();
    if (paymentMethod === 'ক্যাশ অন ডেলিভারি (COD)' && !db.settings.codEnabled) {
      res.status(400).json({ error: 'বর্তমানে ক্যাশ অন ডেলিভারি সাময়িকভাবে বন্ধ রয়েছে।' });
      return;
    }

    const orderItems: OfficialOrderItemSnapshot[] = [];
    const requestedCounts = new Map<string, number>();

    for (const raw of rawItems) {
      const productId = sanitizeString(raw?.productId, 80);
      const quantity = Math.round(Number(raw?.quantity));
      if (!productId || !Number.isFinite(quantity) || quantity < 1 || quantity > 5000) {
        res.status(400).json({ error: 'অবৈধ পণ্যের পরিমাণ।' });
        return;
      }
      requestedCounts.set(productId, (requestedCounts.get(productId) ?? 0) + quantity);
    }

    for (const [productId, quantity] of requestedCounts.entries()) {
      const prod = db.officialProducts.find((p) => p.id === productId);
      if (!prod || !prod.isActive) {
        res.status(404).json({ error: 'নির্বাচিত DFH পণ্যটি বর্তমানে পাওয়া যাচ্ছে না বা বন্ধ রয়েছে।' });
        return;
      }
      if (prod.stock < quantity) {
        res.status(409).json({
          error: `"${prod.name}" পণ্যের পর্যাপ্ত মজুত নেই (মজুত আছে ${prod.stock})।`,
        });
        return;
      }
      orderItems.push({
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        unit: prod.unit,
        quantity,
        unitPrice: prod.price,
        image: prod.image,
      });
    }

    // Deduct stock atomically
    db.officialProducts = db.officialProducts.map((p) => {
      const qty = requestedCounts.get(p.id);
      if (!qty) return p;
      return {
        ...p,
        stock: Math.max(0, p.stock - qty),
        updatedAt: new Date().toISOString(),
      };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const deliveryFee =
      subtotal >= db.settings.freeDeliveryThreshold ? 0 : db.settings.standardDeliveryFee;
    const totalAmount = subtotal + deliveryFee;

    const order: OfficialOrder = {
      id: `DFH-OFF-${Math.floor(100000 + Math.random() * 900000)}`,
      ownerId: auth.uid,
      items: orderItems,
      customerName,
      phone,
      district: ALL_DISTRICTS.includes(district) ? district : 'ঢাকা',
      address,
      note: note || undefined,
      paymentMethod,
      paymentStatus:
        paymentMethod === 'ক্যাশ অন ডেলিভারি (COD)'
          ? 'অপেক্ষমাণ'
          : 'অনলাইন গেটওয়ে অপেক্ষমাণ',
      subtotal,
      deliveryFee,
      totalAmount,
      status: 'নিশ্চিতকৃত',
      trackingNote: 'DFH নিজস্ব পণ্য বাজার থেকে অর্ডারটি নিশ্চিত করা হয়েছে।',
      createdAt: new Date().toISOString(),
    };

    db.officialOrders.unshift(order);
    writeDatabase(db);

    res.status(201).json({
      order,
      products: db.officialProducts.filter((p) => p.isActive),
    });
  });

  app.patch('/api/official/orders/:id/cancel', requireAuth, (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const orderId = sanitizeString(req.params.id, 60);
    const db = readDatabase();
    const idx = db.officialOrders.findIndex((o) => o.id === orderId);

    if (idx < 0) {
      res.status(404).json({ error: 'অর্ডারটি পাওয়া যায়নি।' });
      return;
    }
    if (db.officialOrders[idx].ownerId !== auth.uid && !auth.isAdmin) {
      res.status(403).json({ error: 'এই অর্ডার বাতিল করার অনুমতি নেই।' });
      return;
    }
    if (
      db.officialOrders[idx].status === 'ডেলিভারি সম্পন্ন' ||
      db.officialOrders[idx].status === 'বাতিল'
    ) {
      res.status(400).json({ error: 'এই অর্ডারটি আর বাতিল করা যাবে না।' });
      return;
    }

    // Restore stock
    const restoreMap = new Map<string, number>();
    for (const item of db.officialOrders[idx].items) {
      restoreMap.set(item.productId, (restoreMap.get(item.productId) ?? 0) + item.quantity);
    }
    db.officialProducts = db.officialProducts.map((p) => {
      const qty = restoreMap.get(p.id);
      if (!qty) return p;
      return {
        ...p,
        stock: p.stock + qty,
        updatedAt: new Date().toISOString(),
      };
    });

    db.officialOrders[idx] = {
      ...db.officialOrders[idx],
      status: 'বাতিল',
      trackingNote: 'ক্রেতার অনুরোধে অর্ডারটি বাতিল করা হয়েছে এবং স্টক ফেরত নেওয়া হয়েছে।',
    };
    writeDatabase(db);
    res.json({
      order: db.officialOrders[idx],
      products: db.officialProducts.filter((p) => p.isActive),
    });
  });

  // DFH Official Marketplace Admin Routes (Strict requireAdmin)
  app.get('/api/official/admin/overview', requireAdmin, (_req, res) => {
    const db = readDatabase();
    const totalRevenue = db.officialOrders
      .filter((o) => o.status !== 'বাতিল')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const totalStockUnits = db.officialProducts.reduce((sum, p) => sum + p.stock, 0);

    res.json({
      products: db.officialProducts,
      orders: db.officialOrders,
      stats: {
        totalProducts: db.officialProducts.length,
        activeProducts: db.officialProducts.filter((p) => p.isActive).length,
        totalStockUnits,
        totalOrders: db.officialOrders.length,
        totalRevenue,
      },
    });
  });

  app.post('/api/official/admin/products', requireAdmin, (req, res) => {
    const name = sanitizeString(req.body?.name, 140);
    const sku =
      sanitizeString(req.body?.sku, 40) ||
      `DFH-${Math.floor(1000 + Math.random() * 9000)}`;
    const category = sanitizeString(req.body?.category, 60) as Exclude<OfficialCategory, 'সব পণ্য'>;
    const price = Math.round(Number(req.body?.price));
    const compareAtPriceRaw = Number(req.body?.compareAtPrice);
    const compareAtPrice =
      Number.isFinite(compareAtPriceRaw) && compareAtPriceRaw > price
        ? Math.round(compareAtPriceRaw)
        : undefined;
    const unit = sanitizeString(req.body?.unit, 50) || 'পিস';
    const stock = Math.max(0, Math.round(Number(req.body?.stock) || 0));
    const image = sanitizeImageUrl(req.body?.image);
    const description =
      sanitizeString(req.body?.description, 800) ||
      'DFH কর্তৃপক্ষের সরাসরি তত্ত্বাবধানে মান যাচাইকৃত পণ্য।';
    const isActive = typeof req.body?.isActive === 'boolean' ? req.body.isActive : true;
    const featured = Boolean(req.body?.featured);
    const rawSpecs = Array.isArray(req.body?.specs) ? req.body.specs : [];
    const specs = rawSpecs
      .slice(0, 8)
      .map((s: { label?: unknown; value?: unknown }) => ({
        label: sanitizeString(s?.label, 40),
        value: sanitizeString(s?.value, 100),
      }))
      .filter((s: { label: string; value: string }) => s.label && s.value);

    if (
      !name ||
      !VALID_OFFICIAL_CATEGORIES.includes(category) ||
      !Number.isFinite(price) ||
      price < 1
    ) {
      res.status(400).json({ error: 'পণ্যের নাম, ক্যাটাগরি এবং সঠিক মূল্য প্রদান করুন।' });
      return;
    }

    const now = new Date().toISOString();
    const product: OfficialProduct = {
      id: `DFH-OP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      sku,
      name,
      category,
      price,
      compareAtPrice,
      unit,
      stock,
      image,
      description,
      specs,
      isActive,
      featured,
      createdAt: now,
      updatedAt: now,
    };

    const db = readDatabase();
    db.officialProducts.unshift(product);
    writeDatabase(db);
    res.status(201).json({ product });
  });

  app.patch('/api/official/admin/products/:id', requireAdmin, (req, res) => {
    const productId = sanitizeString(req.params.id, 80);
    const db = readDatabase();
    const idx = db.officialProducts.findIndex((p) => p.id === productId);
    if (idx < 0) {
      res.status(404).json({ error: 'DFH অফিসিয়াল পণ্য পাওয়া যায়নি।' });
      return;
    }

    const current = db.officialProducts[idx];
    const nextName = sanitizeString(req.body?.name, 140) || current.name;
    const nextSku = sanitizeString(req.body?.sku, 40) || current.sku;
    const reqCat = sanitizeString(req.body?.category, 60) as Exclude<OfficialCategory, 'সব পণ্য'>;
    const nextCategory = VALID_OFFICIAL_CATEGORIES.includes(reqCat) ? reqCat : current.category;
    const reqPrice = Number(req.body?.price);
    const nextPrice = Number.isFinite(reqPrice) && reqPrice > 0 ? Math.round(reqPrice) : current.price;
    const reqCompare = Number(req.body?.compareAtPrice);
    const nextCompareAtPrice =
      req.body?.compareAtPrice === null || req.body?.compareAtPrice === 0
        ? undefined
        : Number.isFinite(reqCompare) && reqCompare > nextPrice
        ? Math.round(reqCompare)
        : current.compareAtPrice && current.compareAtPrice > nextPrice
        ? current.compareAtPrice
        : undefined;
    const nextUnit = sanitizeString(req.body?.unit, 50) || current.unit;
    const reqStock = Number(req.body?.stock);
    const nextStock =
      req.body?.stock !== undefined && Number.isFinite(reqStock)
        ? Math.max(0, Math.round(reqStock))
        : current.stock;
    const nextImage = req.body?.image ? sanitizeImageUrl(req.body.image) : current.image;
    const nextDesc = sanitizeString(req.body?.description, 800) || current.description;
    const nextIsActive =
      typeof req.body?.isActive === 'boolean' ? req.body.isActive : current.isActive;
    const nextFeatured =
      typeof req.body?.featured === 'boolean' ? req.body.featured : current.featured;

    let nextSpecs = current.specs;
    if (Array.isArray(req.body?.specs)) {
      nextSpecs = req.body.specs
        .slice(0, 8)
        .map((s: { label?: unknown; value?: unknown }) => ({
          label: sanitizeString(s?.label, 40),
          value: sanitizeString(s?.value, 100),
        }))
        .filter((s: { label: string; value: string }) => s.label && s.value);
    }

    const updated: OfficialProduct = {
      ...current,
      name: nextName,
      sku: nextSku,
      category: nextCategory,
      price: nextPrice,
      compareAtPrice: nextCompareAtPrice,
      unit: nextUnit,
      stock: nextStock,
      image: nextImage,
      description: nextDesc,
      specs: nextSpecs,
      isActive: nextIsActive,
      featured: nextFeatured,
      updatedAt: new Date().toISOString(),
    };

    db.officialProducts[idx] = updated;
    writeDatabase(db);
    res.json({ product: updated });
  });

  app.delete('/api/official/admin/products/:id', requireAdmin, (req, res) => {
    const productId = sanitizeString(req.params.id, 80);
    const db = readDatabase();
    const before = db.officialProducts.length;
    db.officialProducts = db.officialProducts.filter((p) => p.id !== productId);
    if (db.officialProducts.length === before) {
      res.status(404).json({ error: 'DFH অফিসিয়াল পণ্য পাওয়া যায়নি।' });
      return;
    }
    writeDatabase(db);
    res.json({ ok: true });
  });

  app.patch('/api/official/admin/orders/:id', requireAdmin, (req, res) => {
    const orderId = sanitizeString(req.params.id, 60);
    const db = readDatabase();
    const idx = db.officialOrders.findIndex((o) => o.id === orderId);
    if (idx < 0) {
      res.status(404).json({ error: 'অর্ডার পাওয়া যায়নি।' });
      return;
    }

    const nextStatus = sanitizeString(req.body?.status, 40) as OfficialOrderStatus;
    const nextPaymentStatus = sanitizeString(
      req.body?.paymentStatus,
      50
    ) as OfficialOrder['paymentStatus'];
    const trackingNote = sanitizeString(req.body?.trackingNote, 200);

    const validPaymentStatuses: OfficialOrder['paymentStatus'][] = [
      'অপেক্ষমাণ',
      'সংগৃহীত',
      'অনলাইন গেটওয়ে অপেক্ষমাণ',
    ];

    db.officialOrders[idx] = {
      ...db.officialOrders[idx],
      status: VALID_OFFICIAL_ORDER_STATUSES.includes(nextStatus)
        ? nextStatus
        : db.officialOrders[idx].status,
      paymentStatus: validPaymentStatuses.includes(nextPaymentStatus)
        ? nextPaymentStatus
        : nextStatus === 'ডেলিভারি সম্পন্ন' &&
          db.officialOrders[idx].paymentMethod === 'ক্যাশ অন ডেলিভারি (COD)'
        ? 'সংগৃহীত'
        : db.officialOrders[idx].paymentStatus,
      trackingNote: trackingNote || db.officialOrders[idx].trackingNote,
    };
    writeDatabase(db);
    res.json({ order: db.officialOrders[idx] });
  });

  // Vite Dev Middleware or Production Static Assets
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DFH Business BD server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
