import type {
  ApprovalStatus,
  BusinessRegistration,
  CodStatus,
  ComplaintItem,
  DriverProfile,
  HotelListing,
  OfficialCategory,
  OfficialOrder,
  OfficialOrderStatus,
  OfficialPaymentMethod,
  OfficialProduct,
  Order,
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
} from '../types';

export interface AuthSessionResponse {
  token?: string;
  profile: UserProfile;
  registration: BusinessRegistration | null;
  orders: Order[];
  officialOrders?: OfficialOrder[];
  transportBookings: TransportBooking[];
  inquiries: ShopInquiry[];
  complaints: ComplaintItem[];
  supportTickets: SupportTicket[];
  savedProductIds: string[];
  settings: PlatformSettings;
}

export interface AdminUserView {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  role: string;
  accountType: 'buyer' | 'seller';
  status: 'সক্রিয়' | 'স্থগিত';
  createdAt: string;
}

export interface AdminOverviewResponse {
  users: AdminUserView[];
  businesses: BusinessRegistration[];
  shops: Shop[];
  products: Product[];
  orders: Order[];
  reviews: ReviewItem[];
  complaints: ComplaintItem[];
  supportTickets: SupportTicket[];
  transportBookings: TransportBooking[];
  returnLoads: ReturnLoadTrip[];
  settings: PlatformSettings;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'সার্ভারে সংযোগে সমস্যা হয়েছে');
  }
  return data;
}

export const api = {
  getCatalog: (token?: string | null) =>
    requestJson<{
      products: Product[];
      shops: Shop[];
      hotels?: HotelListing[];
      warehouses?: WarehouseListing[];
      drivers?: DriverProfile[];
      reviews: ReviewItem[];
      returnLoads: ReturnLoadTrip[];
      settings: PlatformSettings;
    }>('/api/catalog', {}, token),

  createGuestSession: () =>
    requestJson<AuthSessionResponse>('/api/auth/guest', { method: 'POST' }),

  registerAccount: (
    payload: {
      name: string;
      phone: string;
      email: string;
      district: string;
      role: string;
      accountType: 'buyer' | 'seller';
      password: string;
    },
    guestToken?: string | null
  ) =>
    requestJson<AuthSessionResponse>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify(payload) },
      guestToken
    ),

  loginAccount: (payload: { phone: string; password: string }) =>
    requestJson<AuthSessionResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  forgotPassword: (phone: string) =>
    requestJson<{ ok: boolean; demoResetCode: string; message: string }>(
      '/api/auth/forgot-password',
      { method: 'POST', body: JSON.stringify({ phone }) }
    ),

  resetPassword: (payload: { phone: string; code: string; newPassword: string }) =>
    requestJson<{ ok: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: (token: string) => requestJson<AuthSessionResponse>('/api/auth/me', {}, token),

  updateProfile: (token: string, payload: Omit<UserProfile, 'id' | 'isGuest' | 'isAdmin'>) =>
    requestJson<{ profile: UserProfile }>(
      '/api/auth/profile',
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),

  createProduct: (
    token: string,
    payload: {
      name: string;
      shopName: string;
      category: Exclude<ProductCategory, 'সব পণ্য'>;
      district: string;
      unit: string;
      wholesalePrice: number;
      retailPrice: number;
      minWholesaleQty: number;
      stock?: number;
      description: string;
    }
  ) =>
    requestJson<{ product: Product }>(
      '/api/products',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updateProduct: (
    token: string,
    productId: string,
    payload: {
      name: string;
      shopName: string;
      category: Exclude<ProductCategory, 'সব পণ্য'>;
      district: string;
      unit: string;
      wholesalePrice: number;
      retailPrice: number;
      minWholesaleQty: number;
      stock: number;
      description: string;
    }
  ) =>
    requestJson<{ product: Product }>(
      `/api/products/${encodeURIComponent(productId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  updateProductStock: (token: string, productId: string, stock: number) =>
    requestJson<{ product: Product }>(
      `/api/products/${encodeURIComponent(productId)}/stock`,
      { method: 'PATCH', body: JSON.stringify({ stock }) },
      token
    ),

  getSellerOverview: (token: string) =>
    requestJson<{
      business: BusinessRegistration | null;
      products: Product[];
      orders: Order[];
    }>('/api/seller/overview', {}, token),

  registerBusiness: (
    token: string,
    payload: {
      businessName: string;
      ownerName: string;
      phone: string;
      businessType: Shop['businessType'];
      category: Exclude<ProductCategory, 'সব পণ্য'>;
      division: string;
      district: string;
      address: string;
      tradeLicense: string;
      factoryCapacity?: string;
      minFactoryOrder?: string;
    }
  ) =>
    requestJson<{ registration: BusinessRegistration; shop: Shop }>(
      '/api/businesses',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  placeOrder: (
    token: string,
    payload: {
      items: { productId: string; variant: string; quantity: number }[];
      customerName: string;
      phone: string;
      district: string;
      address: string;
      paymentMethod: PaymentMethod;
    }
  ) =>
    requestJson<{ order: Order }>(
      '/api/orders',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  cancelOrder: (token: string, orderId: string) =>
    requestJson<{ order: Order }>(
      `/api/orders/${encodeURIComponent(orderId)}/cancel`,
      { method: 'PATCH' },
      token
    ),

  updateSellerOrderStatus: (token: string, orderId: string, status: OrderStatus) =>
    requestJson<{ order: Order }>(
      `/api/orders/${encodeURIComponent(orderId)}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    ),

  createTransportBooking: (
    token: string,
    payload: {
      pickupDistrict: string;
      deliveryDistrict: string;
      vehicleType: VehicleTypeId;
      weightKg: number;
      cargoType: string;
      senderName: string;
      receiverPhone: string;
      pickupAddress: string;
      pickupDate: string;
    }
  ) =>
    requestJson<{ booking: TransportBooking }>(
      '/api/transport',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  cancelTransportBooking: (token: string, bookingId: string) =>
    requestJson<{ booking: TransportBooking }>(
      `/api/transport/${encodeURIComponent(bookingId)}/cancel`,
      { method: 'PATCH' },
      token
    ),

  createReturnLoad: (
    token: string,
    payload: {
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
    }
  ) =>
    requestJson<{ trip: ReturnLoadTrip }>(
      '/api/return-loads',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  bookReturnLoad: (token: string, tripId: string) =>
    requestJson<{ trip: ReturnLoadTrip }>(
      `/api/return-loads/${encodeURIComponent(tripId)}/book`,
      { method: 'POST' },
      token
    ),

  createReview: (
    token: string,
    payload: {
      productId: string;
      productName: string;
      authorName: string;
      rating: number;
      comment: string;
    }
  ) =>
    requestJson<{ review: ReviewItem }>(
      '/api/reviews',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  createComplaint: (
    token: string,
    payload: {
      complainantName: string;
      phone: string;
      subject: string;
      orderOrBookingId: string;
      details: string;
    }
  ) =>
    requestJson<{ complaint: ComplaintItem }>(
      '/api/complaints',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  createSupportTicket: (
    token: string,
    payload: {
      name: string;
      phone: string;
      topic: string;
      message: string;
    }
  ) =>
    requestJson<{ ticket: SupportTicket }>(
      '/api/support',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  toggleSavedProduct: (token: string, productId: string) =>
    requestJson<{ savedProductIds: string[]; saved: boolean }>(
      `/api/saved/${encodeURIComponent(productId)}`,
      { method: 'POST' },
      token
    ),

  sendInquiry: (
    token: string,
    payload: {
      shopId: string;
      shopName: string;
      senderName: string;
      senderPhone: string;
      message: string;
    }
  ) =>
    requestJson<{ inquiry: ShopInquiry }>(
      '/api/inquiries',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  createHotel: (
    token: string,
    payload: {
      name: string;
      type: HotelListing['type'];
      division: string;
      district: string;
      area: string;
      address: string;
      phone: string;
      priceRange: string;
      capacityLabel: string;
      facilities: string;
      description: string;
    }
  ) =>
    requestJson<{ hotel: HotelListing }>(
      '/api/hotels',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  createWarehouse: (
    token: string,
    payload: {
      name: string;
      storageType: WarehouseListing['storageType'];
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
    }
  ) =>
    requestJson<{ warehouse: WarehouseListing }>(
      '/api/warehouses',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  createDriver: (
    token: string,
    payload: {
      driverName: string;
      ownerName: string;
      phone: string;
      district: string;
      homeArea: string;
      vehicleLabel: string;
      vehicleNumber: string;
      capacityKg: number;
      experienceYears: number;
      preferredRoutes: string;
    }
  ) =>
    requestJson<{ driver: DriverProfile }>(
      '/api/drivers',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  // Admin APIs
  getAdminStatus: () =>
    requestJson<{ configured: boolean; usesEnvPasscode: boolean }>('/api/admin/status'),

  setupAdmin: (passcode: string) =>
    requestJson<{ adminToken: string }>('/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  loginAdmin: (passcode: string) =>
    requestJson<{ adminToken: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  getAdminOverview: (adminToken: string) =>
    requestJson<AdminOverviewResponse>('/api/admin/overview', {}, adminToken),

  adminUpdateUser: (
    adminToken: string,
    userId: string,
    payload: { status: 'সক্রিয়' | 'স্থগিত'; accountType?: 'buyer' | 'seller' }
  ) =>
    requestJson<{ user: AdminUserView }>(
      `/api/admin/users/${encodeURIComponent(userId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      adminToken
    ),

  adminUpdateBusiness: (
    adminToken: string,
    bizId: string,
    status: BusinessRegistration['status']
  ) =>
    requestJson<{ business: BusinessRegistration }>(
      `/api/admin/businesses/${encodeURIComponent(bizId)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      adminToken
    ),

  adminApproveProduct: (
    adminToken: string,
    productId: string,
    approvalStatus: ApprovalStatus
  ) =>
    requestJson<{ product: Product }>(
      `/api/admin/products/${encodeURIComponent(productId)}/approval`,
      { method: 'PATCH', body: JSON.stringify({ approvalStatus }) },
      adminToken
    ),

  adminUpdateOrder: (
    adminToken: string,
    orderId: string,
    payload: {
      status?: OrderStatus;
      codStatus?: CodStatus;
      courierName?: string;
      trackingNote?: string;
    }
  ) =>
    requestJson<{ order: Order }>(
      `/api/admin/orders/${encodeURIComponent(orderId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      adminToken
    ),

  adminDeleteReview: (adminToken: string, reviewId: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/reviews/${encodeURIComponent(reviewId)}`,
      { method: 'DELETE' },
      adminToken
    ),

  adminUpdateComplaint: (
    adminToken: string,
    complaintId: string,
    payload: { status: ComplaintItem['status']; adminNote?: string }
  ) =>
    requestJson<{ complaint: ComplaintItem }>(
      `/api/admin/complaints/${encodeURIComponent(complaintId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      adminToken
    ),

  adminUpdateSettings: (adminToken: string, settings: PlatformSettings) =>
    requestJson<{ settings: PlatformSettings }>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(settings) },
      adminToken
    ),

  // DFH Official Marketplace (Separate from regular seller marketplace)
  getOfficialCatalog: () =>
    requestJson<{
      products: OfficialProduct[];
      categories: Exclude<OfficialCategory, 'সব পণ্য'>[];
    }>('/api/official/catalog'),

  getMyOfficialOrders: (token: string) =>
    requestJson<{ orders: OfficialOrder[] }>('/api/official/orders', {}, token),

  placeOfficialOrder: (
    token: string,
    payload: {
      items: { productId: string; quantity: number }[];
      customerName: string;
      phone: string;
      district: string;
      address: string;
      note?: string;
      paymentMethod: OfficialPaymentMethod;
    }
  ) =>
    requestJson<{ order: OfficialOrder; products: OfficialProduct[] }>(
      '/api/official/orders',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  cancelOfficialOrder: (token: string, orderId: string) =>
    requestJson<{ order: OfficialOrder; products: OfficialProduct[] }>(
      `/api/official/orders/${encodeURIComponent(orderId)}/cancel`,
      { method: 'PATCH' },
      token
    ),

  getOfficialAdminOverview: (adminToken: string) =>
    requestJson<{
      products: OfficialProduct[];
      orders: OfficialOrder[];
      stats: {
        totalProducts: number;
        activeProducts: number;
        totalStockUnits: number;
        totalOrders: number;
        totalRevenue: number;
      };
    }>('/api/official/admin/overview', {}, adminToken),

  createOfficialProduct: (
    adminToken: string,
    payload: {
      name: string;
      sku?: string;
      category: Exclude<OfficialCategory, 'সব পণ্য'>;
      price: number;
      compareAtPrice?: number;
      unit: string;
      stock: number;
      image: string;
      description: string;
      specs?: { label: string; value: string }[];
      isActive?: boolean;
      featured?: boolean;
    }
  ) =>
    requestJson<{ product: OfficialProduct }>(
      '/api/official/admin/products',
      { method: 'POST', body: JSON.stringify(payload) },
      adminToken
    ),

  updateOfficialProduct: (
    adminToken: string,
    productId: string,
    payload: Partial<{
      name: string;
      sku: string;
      category: Exclude<OfficialCategory, 'সব পণ্য'>;
      price: number;
      compareAtPrice: number;
      unit: string;
      stock: number;
      image: string;
      description: string;
      specs: { label: string; value: string }[];
      isActive: boolean;
      featured: boolean;
    }>
  ) =>
    requestJson<{ product: OfficialProduct }>(
      `/api/official/admin/products/${encodeURIComponent(productId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      adminToken
    ),

  deleteOfficialProduct: (adminToken: string, productId: string) =>
    requestJson<{ ok: boolean }>(
      `/api/official/admin/products/${encodeURIComponent(productId)}`,
      { method: 'DELETE' },
      adminToken
    ),

  updateOfficialOrderStatus: (
    adminToken: string,
    orderId: string,
    payload: {
      status?: OfficialOrderStatus;
      paymentStatus?: OfficialOrder['paymentStatus'];
      trackingNote?: string;
    }
  ) =>
    requestJson<{ order: OfficialOrder }>(
      `/api/official/admin/orders/${encodeURIComponent(orderId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      adminToken
    ),
};
