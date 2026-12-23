export type DataSource = 'demo' | 'real';

export type PortalMode = 'buyer' | 'seller' | 'admin';

export type PageId =
  | 'home'
  | 'categories'
  | 'marketplace'
  | 'product-detail'
  | 'shops'
  | 'shop-detail'
  | 'shop-map'
  | 'factories'
  | 'hotels'
  | 'warehouses'
  | 'cart'
  | 'order-confirmation'
  | 'orders'
  | 'tracking'
  | 'reviews'
  | 'transport'
  | 'delivery-info'
  | 'return-load'
  | 'empty-vehicles'
  | 'driver-profiles'
  | 'vehicle-trips'
  | 'complaint'
  | 'support'
  | 'register'
  | 'account'
  | 'login'
  | 'auth-register'
  | 'forgot-password'
  | 'seller-dashboard'
  | 'seller-add-product'
  | 'seller-products'
  | 'seller-stock'
  | 'seller-sales'
  | 'seller-orders'
  | 'seller-customers'
  | 'seller-account'
  | 'admin-dashboard'
  | 'admin-users'
  | 'admin-sellers'
  | 'admin-approvals'
  | 'admin-orders'
  | 'admin-delivery'
  | 'admin-reviews'
  | 'admin-complaints'
  | 'admin-analytics'
  | 'admin-official-market'
  | 'admin-settings'
  | 'official-home'
  | 'official-categories'
  | 'official-products'
  | 'official-product-detail'
  | 'official-cart'
  | 'official-orders'
  | 'official-admin';

export type ProductCategory =
  | 'সব পণ্য'
  | 'বস্ত্র ও হ্যান্ডলুম'
  | 'কৃষি ও খাদ্য'
  | 'চামড়াজাত পণ্য'
  | 'প্যাকেজিং'
  | 'সিরামিক ও হোমওয়্যার';

export type OfficialCategory =
  | 'সব পণ্য'
  | 'দোকান ও পিওএস সরঞ্জাম'
  | 'প্যাকেজিং ও কার্টন'
  | 'ডিজিটাল ওজন মেশিন'
  | 'নিরাপত্তা ও গুদাম সামগ্রী'
  | 'কর্পোরেট ও অফিস সরবরাহ';

export type OfficialPaymentMethod =
  | 'ক্যাশ অন ডেলিভারি (COD)'
  | 'অনলাইন পেমেন্ট (ভবিষ্যৎ গেটওয়ে / প্রি-অর্ডার)';

export type OfficialOrderStatus =
  | 'নিশ্চিতকৃত'
  | 'প্রস্তুত হচ্ছে'
  | 'পাঠানো হয়েছে'
  | 'ডেলিভারি সম্পন্ন'
  | 'বাতিল';

export interface OfficialProduct {
  id: string;
  sku: string;
  name: string;
  category: Exclude<OfficialCategory, 'সব পণ্য'>;
  price: number;
  compareAtPrice?: number;
  unit: string;
  stock: number;
  image: string;
  description: string;
  specs: { label: string; value: string }[];
  isActive: boolean;
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OfficialCartItem {
  productId: string;
  quantity: number;
}

export interface OfficialOrderItemSnapshot {
  productId: string;
  sku: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  image: string;
}

export interface OfficialOrder {
  id: string;
  ownerId: string;
  items: OfficialOrderItemSnapshot[];
  customerName: string;
  phone: string;
  district: string;
  address: string;
  note?: string;
  paymentMethod: OfficialPaymentMethod;
  paymentStatus: 'অপেক্ষমাণ' | 'সংগৃহীত' | 'অনলাইন গেটওয়ে অপেক্ষমাণ';
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OfficialOrderStatus;
  trackingNote?: string;
  createdAt: string;
}

export type ApprovalStatus = 'অনুমোদিত' | 'অপেক্ষমাণ' | 'বাতিল';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'সব পণ্য'>;
  district: string;
  shopId: string;
  shopName: string;
  unit: string;
  retailPrice: number;
  wholesalePrice: number;
  minWholesaleQty: number;
  stock: number;
  image: string;
  description: string;
  variants: string[];
  specs: { label: string; value: string }[];
  featured?: boolean;
  approvalStatus?: ApprovalStatus;
  dataSource: DataSource;
  ownerId?: string;
  createdAt?: string;
}

export interface Shop {
  id: string;
  name: string;
  category: string;
  businessType: 'পাইকারি' | 'উৎপাদক' | 'খুচরা ও পরিবেশক';
  division: string;
  district: string;
  area: string;
  address: string;
  phone: string;
  whatsapp?: string;
  owner: string;
  establishedYear: string;
  openingHours: string;
  deliveryAvailable: boolean;
  factoryCapacity?: string;
  minFactoryOrder?: string;
  certifications?: string;
  description: string;
  verifiedStatus?: 'যাচাইকৃত' | 'অপেক্ষমাণ' | 'স্থগিত';
  dataSource: DataSource;
  ownerId?: string;
}

export interface HotelListing {
  id: string;
  ownerId?: string;
  name: string;
  type: 'আবাসিক হোটেল' | 'রেস্তোরাঁ ও ডাইনিং' | 'ক্যাটারিং ও কনভেনশন';
  division: string;
  district: string;
  area: string;
  address: string;
  phone: string;
  priceRange: string;
  capacityLabel: string;
  facilities: string;
  description: string;
  dataSource: DataSource;
  createdAt?: string;
}

export interface WarehouseListing {
  id: string;
  ownerId?: string;
  name: string;
  storageType: 'শুকনো গুদাম' | 'কোল্ড স্টোরেজ' | 'কন্টেইনার ডিপো';
  division: string;
  district: string;
  area: string;
  address: string;
  phone: string;
  sizeSqFt: number;
  monthlyRent: number;
  availableSpaceLabel: string;
  securityFeatures: string;
  description: string;
  dataSource: DataSource;
  createdAt?: string;
}

export interface DriverProfile {
  id: string;
  ownerId?: string;
  driverName: string;
  ownerName: string;
  phone: string;
  district: string;
  homeArea: string;
  vehicleLabel: string;
  vehicleNumber: string;
  capacityKg: number;
  experienceYears: number;
  rating: number;
  availableNow: boolean;
  preferredRoutes: string;
  dataSource: DataSource;
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export type PaymentMethod = 'ক্যাশ অন ডেলিভারি (COD)' | 'বিকাশ / নগদ' | 'ব্যাংক ট্রান্সফার';

export type OrderStatus =
  | 'নিশ্চিতকৃত'
  | 'প্রস্তুত হচ্ছে'
  | 'পাঠানো হয়েছে'
  | 'ডেলিভারি সম্পন্ন'
  | 'বাতিল';

export type CodStatus = 'অপেক্ষমাণ' | 'সংগৃহীত' | 'প্রযোজ্য নয়';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  isWholesale: boolean;
}

export interface Order {
  id: string;
  ownerId?: string;
  items: OrderItemSnapshot[];
  customerName: string;
  phone: string;
  district: string;
  address: string;
  paymentMethod: PaymentMethod;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  codStatus?: CodStatus;
  trackingNote?: string;
  courierName?: string;
  createdAt: string;
}

export type VehicleTypeId = 'pickup' | 'minitruck' | 'covered' | 'courier';

export interface TransportBooking {
  id: string;
  ownerId?: string;
  pickupDistrict: string;
  deliveryDistrict: string;
  vehicleType: VehicleTypeId;
  vehicleLabel: string;
  weightKg: number;
  cargoType: string;
  senderName: string;
  receiverPhone: string;
  pickupAddress: string;
  pickupDate: string;
  estimatedFare: number;
  status: 'বুকিং নিশ্চিত' | 'গাড়ি নির্ধারিত' | 'বাতিল';
  createdAt: string;
}

export interface ReturnLoadTrip {
  id: string;
  ownerId?: string;
  fromDistrict: string;
  currentArea?: string;
  toDistrict: string;
  returnArea?: string;
  driverName?: string;
  vehicleLabel: string;
  vehicleNumber?: string;
  capacityKg: number;
  availableDate: string;
  discountedFare: number;
  driverPhone: string;
  notes?: string;
  status: 'খালি আছে' | 'বুকড';
  dataSource: DataSource;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  ownerId?: string;
  productId: string;
  productName: string;
  authorName: string;
  rating: number;
  comment: string;
  dataSource: DataSource;
  createdAt: string;
}

export interface ComplaintItem {
  id: string;
  ownerId?: string;
  complainantName: string;
  phone: string;
  subject: string;
  orderOrBookingId: string;
  details: string;
  status: 'অপেক্ষমাণ' | 'তদন্তাধীন' | 'সমাধান হয়েছে';
  adminNote?: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ownerId?: string;
  name: string;
  phone: string;
  topic: string;
  message: string;
  status: 'গৃহীত' | 'উত্তর দেওয়া হয়েছে';
  createdAt: string;
}

export interface PlatformSettings {
  standardDeliveryFee: number;
  freeDeliveryThreshold: number;
  codEnabled: boolean;
  commissionPercent: number;
  supportPhone: string;
  supportWhatsapp: string;
  announcement: string;
}

export interface BusinessRegistration {
  id: string;
  ownerId?: string;
  businessName: string;
  ownerName: string;
  phone: string;
  businessType: 'পাইকারি' | 'উৎপাদক' | 'খুচরা ও পরিবেশক';
  category: Exclude<ProductCategory, 'সব পণ্য'>;
  division: string;
  district: string;
  address: string;
  tradeLicense: string;
  registeredAt: string;
  status: 'যাচাইকৃত নিবন্ধন' | 'স্থগিত';
}

export interface UserProfile {
  id?: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  role: string;
  accountType?: 'buyer' | 'seller';
  isGuest?: boolean;
  isAdmin?: boolean;
}

export interface ShopInquiry {
  id: string;
  ownerId?: string;
  shopId: string;
  shopName: string;
  senderName: string;
  senderPhone: string;
  message: string;
  createdAt: string;
}
