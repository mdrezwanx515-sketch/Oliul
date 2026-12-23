import fs from 'node:fs';
import path from 'node:path';
import type {
  BusinessRegistration,
  ComplaintItem,
  DriverProfile,
  HotelListing,
  OfficialOrder,
  OfficialProduct,
  Order,
  PlatformSettings,
  Product,
  ReturnLoadTrip,
  ReviewItem,
  Shop,
  ShopInquiry,
  SupportTicket,
  TransportBooking,
  WarehouseListing,
} from '../src/types.ts';

export interface StoredUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  role: string;
  accountType: 'buyer' | 'seller';
  status: 'সক্রিয়' | 'স্থগিত';
  passwordHash: string;
  createdAt: string;
}

export interface PasswordResetEntry {
  phone: string;
  code: string;
  expiresAt: number;
}

export interface DatabaseSchema {
  users: StoredUser[];
  businesses: BusinessRegistration[];
  shops: Shop[];
  products: Product[];
  hotels: HotelListing[];
  warehouses: WarehouseListing[];
  drivers: DriverProfile[];
  orders: Order[];
  transportBookings: TransportBooking[];
  returnLoads: ReturnLoadTrip[];
  reviews: ReviewItem[];
  complaints: ComplaintItem[];
  supportTickets: SupportTicket[];
  inquiries: ShopInquiry[];
  savedByUser: Record<string, string[]>;
  passwordResets: PasswordResetEntry[];
  adminPasscodeHash: string | null;
  settings: PlatformSettings;
  officialProducts: OfficialProduct[];
  officialOrders: OfficialOrder[];
  officialSeeded: boolean;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'dfh_db.json');

if (!DB_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid database path');
}

export const DEFAULT_SETTINGS: PlatformSettings = {
  standardDeliveryFee: 120,
  freeDeliveryThreshold: 10000,
  codEnabled: true,
  commissionPercent: 2.5,
  supportPhone: '01700-001234',
  supportWhatsapp: '8801700001234',
  announcement: 'সারা দেশে পাইকারি পরিবহন ও ক্যাশ অন ডেলিভারি সেবা চালু রয়েছে।',
};

function createInitialOfficialProducts(): OfficialProduct[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'DFH-OP-101',
      sku: 'DFH-POS-01',
      name: 'DFH স্মার্ট ওয়্যারলেস বারকোড স্ক্যানার ও থার্মাল রিসিট প্রিন্টার কম্বো',
      category: 'দোকান ও পিওএস সরঞ্জাম',
      price: 5850,
      compareAtPrice: 6600,
      unit: 'সেট',
      stock: 42,
      image: '/src/assets/images/official_pos_scanner_1795833280853.jpg',
      description:
        'দোকান, শোরুম ও আড়তের দ্রুত বিলিং ও ইনভেন্টরি পরিচালনার জন্য DFH নিজস্ব মান-নিয়ন্ত্রিত ওয়্যারলেস বারকোড স্ক্যানার ও ৫৮মিমি থার্মাল প্রিন্টার।',
      specs: [
        { label: 'সংযোগ', value: 'Bluetooth + USB 2.4GHz' },
        { label: 'ওয়ারেন্টি', value: '১ বছরের DFH অফিশিয়াল ওয়ারেন্টি' },
        { label: 'কাগজের মাপ', value: '৫৮মিমি থার্মাল রোল' },
      ],
      isActive: true,
      featured: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'DFH-OP-102',
      sku: 'DFH-PKG-02',
      name: 'DFH হেভি-ডিউটি ৫-প্লাই শিপিং কার্টন ও প্যাকিং টেপ বান্ডিল',
      category: 'প্যাকেজিং ও কার্টন',
      price: 2450,
      compareAtPrice: 2800,
      unit: 'বান্ডিল (৫০টি বক্স + ৬ রোল টেপ)',
      stock: 135,
      image: '/src/assets/images/official_corrugated_cartons_1795833280996.jpg',
      description:
        'পাইকারি মালামাল ও দূরপাল্লার কুরিয়ার পরিবহনের জন্য মজবুত ক্রাফট পেপার কার্টন ও প্রিমিয়াম আঠালো প্যাকিং টেপের অফিশিয়াল প্যাক।',
      specs: [
        { label: 'কাগজের স্তর', value: '৫-প্লাই ভার্জিন ক্রাফট বোর্ড' },
        { label: 'বক্সের আকার', value: '১৬ x ১২ x ১০ ইঞ্চি' },
        { label: 'ধারণক্ষমতা', value: '২২ কেজি পর্যন্ত নিরাপদ' },
      ],
      isActive: true,
      featured: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'DFH-OP-103',
      sku: 'DFH-SCL-03',
      name: 'DFH ডিজিটাল কমার্শিয়াল ওজন স্কেল (১৫০ কেজি স্টেইনলেস স্টিল)',
      category: 'ডিজিটাল ওজন মেশিন',
      price: 4950,
      compareAtPrice: 5600,
      unit: 'পিস',
      stock: 28,
      image: '/src/assets/images/official_digital_scale_1795833281228.jpg',
      description:
        'পাইকারি আড়ত, রাইস মিল ও গোডাউনের সঠিক পরিমাপের জন্য রিচার্জেবল ব্যাটারিসহ হেভি-ডিউটি ডিজিটাল প্ল্যাটফর্ম স্কেল।',
      specs: [
        { label: 'সর্বোচ্চ ওজন', value: '১৫০ কেজি (২০ গ্রাম নির্ভুলতা)' },
        { label: 'প্ল্যাটফর্ম', value: 'মরিচারোধী স্টেইনলেস স্টিল' },
        { label: 'ব্যাটারি ব্যাকআপ', value: '৭২ ঘণ্টা পর্যন্ত' },
      ],
      isActive: true,
      featured: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'DFH-OP-104',
      sku: 'DFH-SAF-04',
      name: 'DFH গোডাউন ও কারখানা নিরাপত্তা কিট (ভেস্ট, হেলমেট ও গ্লাভস)',
      category: 'নিরাপত্তা ও গুদাম সামগ্রী',
      price: 1380,
      compareAtPrice: 1650,
      unit: 'সেট',
      stock: 90,
      image: '/src/assets/images/official_safety_kit_1795833281310.jpg',
      description:
        'কারখানা, গুদাম ও লোডিং-আনলোডিং কর্মীদের সুরক্ষার জন্য DFH অনুমোদিত হাই-ভিজিবিলিটি ভেস্ট, হার্ড হ্যাট ও গ্রিপ গ্লাভস সেট।',
      specs: [
        { label: 'সেটে থাকছে', value: '১টি ভেস্ট, ১টি হেলমেট, ১ জোড়া গ্লাভস' },
        { label: 'মানদণ্ড', value: 'ইন্ডাস্ট্রিয়াল সেফটি গ্রেড' },
      ],
      isActive: true,
      featured: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'DFH-OP-105',
      sku: 'DFH-OFC-05',
      name: 'DFH ব্যবসায়ী হিসাব খাতা, ইনভয়েস প্যাড ও স্ট্যাম্প অফিস প্যাক',
      category: 'কর্পোরেট ও অফিস সরবরাহ',
      price: 980,
      compareAtPrice: 1200,
      unit: 'অফিস বক্স',
      stock: 160,
      image: '/src/assets/images/prod_smart_packaging_1795758401569.jpg',
      description:
        'ব্যবসায়িক দৈনন্দিন হিসাব, চালান ও ক্যাশ মেমো সংরক্ষণের জন্য DFH প্রিন্টেড ২০-প্যাড ইনভয়েস বই ও অফিস স্টেশনারি প্যাক।',
      specs: [
        { label: 'প্যাড সংখ্যা', value: '২০টি কার্বনলেস চালান বই' },
        { label: 'পৃষ্ঠা', value: 'প্রতি বইয়ে ১০০ পাতা (২ কপি)' },
      ],
      isActive: true,
      featured: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

const EMPTY_DB: DatabaseSchema = {
  users: [],
  businesses: [],
  shops: [],
  products: [],
  hotels: [],
  warehouses: [],
  drivers: [],
  orders: [],
  transportBookings: [],
  returnLoads: [],
  reviews: [],
  complaints: [],
  supportTickets: [],
  inquiries: [],
  savedByUser: {},
  passwordResets: [],
  adminPasscodeHash: null,
  settings: DEFAULT_SETTINGS,
  officialProducts: createInitialOfficialProducts(),
  officialOrders: [],
  officialSeeded: true,
};

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDatabase(): DatabaseSchema {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    writeDatabase(EMPTY_DB);
    return structuredClone(EMPTY_DB);
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const officialSeeded = Boolean(parsed.officialSeeded);
    const officialProducts = Array.isArray(parsed.officialProducts)
      ? parsed.officialProducts
      : officialSeeded
      ? []
      : createInitialOfficialProducts();

    const db: DatabaseSchema = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      businesses: Array.isArray(parsed.businesses) ? parsed.businesses : [],
      shops: Array.isArray(parsed.shops) ? parsed.shops : [],
      products: Array.isArray(parsed.products) ? parsed.products : [],
      hotels: Array.isArray(parsed.hotels) ? parsed.hotels : [],
      warehouses: Array.isArray(parsed.warehouses) ? parsed.warehouses : [],
      drivers: Array.isArray(parsed.drivers) ? parsed.drivers : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      transportBookings: Array.isArray(parsed.transportBookings) ? parsed.transportBookings : [],
      returnLoads: Array.isArray(parsed.returnLoads) ? parsed.returnLoads : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      complaints: Array.isArray(parsed.complaints) ? parsed.complaints : [],
      supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      savedByUser:
        parsed.savedByUser && typeof parsed.savedByUser === 'object' ? parsed.savedByUser : {},
      passwordResets: Array.isArray(parsed.passwordResets) ? parsed.passwordResets : [],
      adminPasscodeHash:
        typeof parsed.adminPasscodeHash === 'string' ? parsed.adminPasscodeHash : null,
      settings:
        parsed.settings && typeof parsed.settings === 'object'
          ? { ...DEFAULT_SETTINGS, ...parsed.settings }
          : structuredClone(DEFAULT_SETTINGS),
      officialProducts,
      officialOrders: Array.isArray(parsed.officialOrders) ? parsed.officialOrders : [],
      officialSeeded: true,
    };

    if (!officialSeeded) {
      writeDatabase(db);
    }

    return db;
  } catch {
    return structuredClone(EMPTY_DB);
  }
}

export function writeDatabase(db: DatabaseSchema): void {
  ensureDataDir();
  const tempPath = path.resolve(DATA_DIR, `dfh_db.${process.pid}.tmp`);
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_PATH);
}
