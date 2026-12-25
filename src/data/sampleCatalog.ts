import type {
  Product,
  Shop,
  HotelListing,
  WarehouseListing,
  DriverProfile,
  ReturnLoadTrip,
  ReviewItem
} from '../types';

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'বাংলাদেশি সুগন্ধি চাল',
    category: 'কৃষি ও খাদ্য',
    district: 'দিনাজপুর',
    shopId: 's1',
    shopName: 'দিনাজপুর এগ্রো',
    unit: 'কেজি',
    retailPrice: 75,
    wholesalePrice: 65,
    minWholesaleQty: 100,
    stock: 5000,
    image: '',
    description: 'উন্নত মানের সুগন্ধি চাল।',
    variants: ['৫ কেজি', '২৫ কেজি', '৫০ কেজি'],
    specs: [{ label: 'উৎপত্তি', value: 'দিনাজপুর' }],
    featured: true,
    approvalStatus: 'অনুমোদিত',
    dataSource: 'demo'
  },
  {
    id: 'p2',
    name: 'জামদানি শাড়ি',
    category: 'বস্ত্র ও হ্যান্ডলুম',
    district: 'নারায়ণগঞ্জ',
    shopId: 's2',
    shopName: 'বাংলার তাঁত',
    unit: 'পিস',
    retailPrice: 3500,
    wholesalePrice: 2800,
    minWholesaleQty: 5,
    stock: 100,
    image: '',
    description: 'ঐতিহ্যবাহী জামদানি শাড়ি।',
    variants: ['সাদা', 'রঙিন'],
    specs: [{ label: 'ধরন', value: 'জামদানি' }],
    dataSource: 'demo'
  },
  {
    id: 'p3',
    name: 'চামড়ার মানিব্যাগ',
    category: 'চামড়াজাত পণ্য',
    district: 'ঢাকা',
    shopId: 's3',
    shopName: 'লেদার হাউস',
    unit: 'পিস',
    retailPrice: 650,
    wholesalePrice: 450,
    minWholesaleQty: 20,
    stock: 300,
    image: '',
    description: 'মানসম্মত চামড়ার মানিব্যাগ।',
    variants: ['কালো', 'বাদামি'],
    specs: [{ label: 'উপাদান', value: 'চামড়া' }],
    dataSource: 'demo'
  },
  {
    id: 'p4',
    name: 'সিরামিক ডিনার সেট',
    category: 'সিরামিক ও হোমওয়্যার',
    district: 'ঢাকা',
    shopId: 's4',
    shopName: 'সিরামিক কর্নার',
    unit: 'সেট',
    retailPrice: 2500,
    wholesalePrice: 1900,
    minWholesaleQty: 10,
    stock: 150,
    image: '',
    description: 'পরিবারের জন্য সিরামিক ডিনার সেট।',
    variants: ['২৪ পিস', '৩২ পিস'],
    specs: [{ label: 'উপাদান', value: 'সিরামিক' }],
    dataSource: 'demo'
  },
  {
    id: 'p5',
    name: 'কার্টন প্যাকেজিং বক্স',
    category: 'প্যাকেজিং',
    district: 'গাজীপুর',
    shopId: 's5',
    shopName: 'প্যাকেজিং বিডি',
    unit: 'পিস',
    retailPrice: 35,
    wholesalePrice: 25,
    minWholesaleQty: 500,
    stock: 10000,
    image: '',
    description: 'পণ্য পরিবহনের জন্য শক্ত কার্টন।',
    variants: ['ছোট', 'মাঝারি', 'বড়'],
    specs: [{ label: 'উপাদান', value: 'কাগজ' }],
    dataSource: 'demo'
  }
];

export const DEMO_SHOPS: Shop[] = [
  {
    id: 's1',
    name: 'দিনাজপুর এগ্রো',
    category: 'কৃষি ও খাদ্য',
    businessType: 'উৎপাদক',
    division: 'রংপুর',
    district: 'দিনাজপুর',
    area: 'সদর',
    address: 'দিনাজপুর সদর, বাংলাদেশ',
    phone: '01700000001',
    owner: 'রহিম',
    establishedYear: '২০১৮',
    openingHours: 'সকাল ৯টা - রাত ৮টা',
    deliveryAvailable: true,
    description: 'কৃষিপণ্য উৎপাদন ও সরবরাহকারী।',
    verifiedStatus: 'যাচাইকৃত',
    dataSource: 'demo'
  },
  {
    id: 's2',
    name: 'বাংলার তাঁত',
    category: 'বস্ত্র',
    businessType: 'উৎপাদক',
    division: 'ঢাকা',
    district: 'নারায়ণগঞ্জ',
    area: 'রূপগঞ্জ',
    address: 'রূপগঞ্জ, নারায়ণগঞ্জ, বাংলাদেশ',
    phone: '01700000002',
    owner: 'করিম',
    establishedYear: '২০২০',
    openingHours: 'সকাল ১০টা - রাত ৯টা',
    deliveryAvailable: true,
    description: 'দেশীয় তাঁত ও জামদানি পণ্য।',
    verifiedStatus: 'যাচাইকৃত',
    dataSource: 'demo'
  }
];

export const DEMO_HOTELS: HotelListing[] = [
  {
    id: 'h1',
    name: 'হোটেল উত্তর',
    type: 'আবাসিক হোটেল',
    division: 'রংপুর',
    district: 'রংপুর',
    area: 'সদর',
    address: 'রংপুর শহর, বাংলাদেশ',
    phone: '01700000003',
    priceRange: '১০০০-২০০০ টাকা',
    capacityLabel: '২০টি কক্ষ',
    facilities: 'WiFi, খাবার, পার্কিং',
    description: 'আরামদায়ক আবাসিক হোটেল।',
    dataSource: 'demo'
  }
];

export const DEMO_WAREHOUSES: WarehouseListing[] = [
  {
    id: 'w1',
    name: 'রংপুর স্টোরেজ',
    storageType: 'শুকনো গুদাম',
    division: 'রংপুর',
    district: 'রংপুর',
    area: 'সদর',
    address: 'রংপুর সদর, বাংলাদেশ',
    phone: '01700000004',
    sizeSqFt: 5000,
    monthlyRent: 25000,
    availableSpaceLabel: '২০০০ বর্গফুট খালি',
    securityFeatures: 'CCTV, নিরাপত্তাকর্মী',
    description: 'পণ্য সংরক্ষণের গুদাম।',
    dataSource: 'demo'
  }
];

export const DEMO_DRIVERS: DriverProfile[] = [
  {
    id: 'd1',
    driverName: 'মোঃ সোহেল',
    ownerName: 'মোঃ সোহেল',
    phone: '01700000005',
    district: 'রংপুর',
    homeArea: 'সদর',
    vehicleLabel: 'পিকআপ',
    vehicleNumber: 'রংপুর-ন-১১-১২৩৪',
    capacityKg: 1000,
    experienceYears: 5,
    rating: 4.8,
    availableNow: true,
    preferredRoutes: 'রংপুর-ঢাকা',
    dataSource: 'demo'
  }
];

export const DEMO_RETURN_LOADS: ReturnLoadTrip[] = [
  {
    id: 'r1',
    fromDistrict: 'ঢাকা',
    currentArea: 'ঢাকা সদর',
    toDistrict: 'রংপুর',
    returnArea: 'রংপুর সদর',
    driverName: 'মোঃ সোহেল',
    vehicleLabel: 'পিকআপ',
    vehicleNumber: 'রংপুর-ন-১১-১২৩৪',
    capacityKg: 1000,
    availableDate: '2026-12-20',
    discountedFare: 2500,
    driverPhone: '01700000005',
    notes: 'ফেরার পথে খালি গাড়ি',
    status: 'খালি আছে',
    dataSource: 'demo',
    createdAt: '2026-12-18'
  }
];

export const DEMO_REVIEWS: ReviewItem[] = [
  {
    id: 'rev1',
    productId: 'p1',
    productName: 'বাংলাদেশি সুগন্ধি চাল',
    authorName: 'করিম',
    rating: 5,
    comment: 'পণ্যের মান ভালো।',
    dataSource: 'demo',
    createdAt: '2026-12-18'
  }
];
