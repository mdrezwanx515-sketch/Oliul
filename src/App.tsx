import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AccountPage, type AccountTab } from './components/AccountPage';
import { AdminPanel } from './components/AdminPanel';
import { ForgotPasswordPage, LoginPage, RegisterAccountPage } from './components/AuthPages';
import { FactoriesPage, HotelsPage, WarehousesPage } from './components/BusinessHubPages';
import { BusinessRegistrationPage } from './components/BusinessRegistrationPage';
import {
  CartPage,
  DeliveryTrackingPage,
  MyOrdersPage,
  OrderConfirmationPage,
  ReviewsPage,
} from './components/CartAndOrdersPages';
import { CartDrawer } from './components/CartDrawer';
import { CategoriesPage } from './components/CategoriesPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { MarketplacePage } from './components/MarketplacePage';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { OfficialMarketplaceWorkspace } from './components/OfficialMarketplacePages';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { SellerPanel } from './components/SellerPanel';
import { ShopDetailPage } from './components/ShopDetailPage';
import { ShopMapDesignPage } from './components/ShopMapDesignPage';
import { ShopsPage } from './components/ShopsPage';
import { SplashScreen } from './components/SplashScreen';
import {
  DriverProfilesPage,
  EmptyVehiclesPage,
  VehicleTripsPage,
} from './components/TransportHubPages';
import {
  ComplaintPage,
  CustomerSupportPage,
  DeliveryInfoPage,
  ReturnLoadPage,
} from './components/TransportAndSupportPages';
import { TransportPage } from './components/TransportPage';
import {
  DEMO_DRIVERS,
  DEMO_HOTELS,
  DEMO_PRODUCTS,
  DEMO_RETURN_LOADS,
  DEMO_REVIEWS,
  DEMO_SHOPS,
  DEMO_WAREHOUSES,
} from './data/sampleCatalog';
import type {
  BusinessRegistration,
  CartItem,
  ComplaintItem,
  DriverProfile,
  HotelListing,
  OfficialCartItem,
  OfficialOrder,
  OfficialPaymentMethod,
  OfficialProduct,
  Order,
  PageId,
  PaymentMethod,
  PlatformSettings,
  PortalMode,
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
} from './types';
import { api, type AuthSessionResponse } from './utils/api';
import { loadFromStorage, saveToStorage } from './utils/format';
import { LanguageProvider } from './utils/i18n';

const DEFAULT_PROFILE: UserProfile = {
  name: 'অতিথি ব্যবসায়ী',
  phone: '',
  email: '',
  district: 'ঢাকা',
  role: 'পাইকারি ও খুচরা ক্রেতা',
  accountType: 'buyer',
  isGuest: true,
};

const DEFAULT_SETTINGS: PlatformSettings = {
  standardDeliveryFee: 120,
  freeDeliveryThreshold: 10000,
  codEnabled: true,
  commissionPercent: 2.5,
  supportPhone: '01796729579',
  supportWhatsapp: '8801796729579',
  announcement: 'সারা দেশের ৬৪ জেলায় নিরাপদ পাইকারি পণ্য ও ট্রাক-পিকআপ বুকিং চালু রয়েছে।',
};

interface ToastState {
  message: string;
  showCartAction?: boolean;
}

const VALID_PAGES: PageId[] = [
  'home',
  'categories',
  'marketplace',
  'product-detail',
  'shops',
  'shop-detail',
  'shop-map',
  'factories',
  'hotels',
  'warehouses',
  'cart',
  'order-confirmation',
  'orders',
  'tracking',
  'reviews',
  'transport',
  'delivery-info',
  'return-load',
  'empty-vehicles',
  'driver-profiles',
  'vehicle-trips',
  'complaint',
  'support',
  'register',
  'account',
  'login',
  'auth-register',
  'forgot-password',
  'seller-dashboard',
  'seller-add-product',
  'seller-products',
  'seller-stock',
  'seller-sales',
  'seller-orders',
  'seller-customers',
  'seller-account',
  'admin-dashboard',
  'admin-users',
  'admin-sellers',
  'admin-approvals',
  'admin-orders',
  'admin-delivery',
  'admin-reviews',
  'admin-complaints',
  'admin-analytics',
  'admin-official-market',
  'admin-settings',
  'official-home',
  'official-categories',
  'official-products',
  'official-product-detail',
  'official-cart',
  'official-orders',
  'official-admin',
];

function getInitialPageFromHash(): PageId {
  try {
    const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
    return VALID_PAGES.includes(hash) ? hash : 'home';
  } catch {
    return 'home';
  }
}

function getPortalForPage(page: PageId): PortalMode {
  if (page.startsWith('seller-')) return 'seller';
  if (page.startsWith('admin-')) return 'admin';
  return 'buyer';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPageFromHash);
  const [previousPage, setPreviousPage] = useState<PageId>('home');
  const [accountInitialTab, setAccountInitialTab] = useState<AccountTab>('profile');
  const [showSplash, setShowSplash] = useState<boolean>(false);

  // Auth tokens kept strictly in React memory (never localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Separate Real Backend Data vs Read-only Demo Data
  const [realProducts, setRealProducts] = useState<Product[]>([]);
  const [realShops, setRealShops] = useState<Shop[]>([]);
  const [realReviews, setRealReviews] = useState<ReviewItem[]>([]);
  const [realReturnLoads, setRealReturnLoads] = useState<ReturnLoadTrip[]>([]);
  const [realHotels, setRealHotels] = useState<HotelListing[]>([]);
  const [realWarehouses, setRealWarehouses] = useState<WarehouseListing[]>([]);
  const [realDrivers, setRealDrivers] = useState<DriverProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<TransportBooking[]>([]);
  const [registration, setRegistration] = useState<BusinessRegistration | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [savedProductIds, setSavedProductIds] = useState<string[]>([]);
  const [inquiries, setInquiries] = useState<ShopInquiry[]>([]);
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);

  // Shopping cart state (non-sensitive client bag)
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(
      'dfh_cart',
      [],
      (val): val is CartItem[] =>
        Array.isArray(val) &&
        val.every(
          (item) =>
            item &&
            typeof item === 'object' &&
            typeof item.productId === 'string' &&
            typeof item.variant === 'string' &&
            typeof item.quantity === 'number' &&
            item.quantity > 0
        )
    )
  );

  // Interactive Page / Filter / Drawer States
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    DEMO_PRODUCTS[0]?.id ?? null
  );
  const [selectedShopId, setSelectedShopId] = useState<string | null>(DEMO_SHOPS[0]?.id ?? null);
  const [selectedMapShopId, setSelectedMapShopId] = useState<string | null>(
    DEMO_SHOPS[0]?.id ?? null
  );
  const [latestConfirmedOrder, setLatestConfirmedOrder] = useState<Order | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [selectedShopFilterId, setSelectedShopFilterId] = useState<string | null>(null);
  const [highlightedShopId, setHighlightedShopId] = useState<string | null>(null);
  const [marketplaceSearchQuery, setMarketplaceSearchQuery] = useState('');
  const [marketplaceCategory, setMarketplaceCategory] = useState<ProductCategory>('সব পণ্য');
  const [marketplaceWholesaleOnly, setMarketplaceWholesaleOnly] = useState(false);

  // Separate DFH Official Marketplace state (isolated from regular marketplace & seller listings)
  const [officialProducts, setOfficialProducts] = useState<OfficialProduct[]>([]);
  const [officialOrders, setOfficialOrders] = useState<OfficialOrder[]>([]);
  const [selectedOfficialProductId, setSelectedOfficialProductId] = useState<string | null>(null);
  const [officialCart, setOfficialCart] = useState<OfficialCartItem[]>(() =>
    loadFromStorage<OfficialCartItem[]>(
      'dfh_official_cart',
      [],
      (val): val is OfficialCartItem[] =>
        Array.isArray(val) &&
        val.every(
          (item) =>
            item &&
            typeof item === 'object' &&
            typeof item.productId === 'string' &&
            typeof item.quantity === 'number' &&
            item.quantity > 0
        )
    )
  );

  const [toast, setToast] = useState<ToastState | null>(null);

  const products = useMemo(() => [...realProducts, ...DEMO_PRODUCTS], [realProducts]);
  const shops = useMemo(() => [...realShops, ...DEMO_SHOPS], [realShops]);
  const reviews = useMemo(() => [...realReviews, ...DEMO_REVIEWS], [realReviews]);
  const returnLoads = useMemo(
    () => [...realReturnLoads, ...DEMO_RETURN_LOADS],
    [realReturnLoads]
  );
  const hotels = useMemo(() => [...realHotels, ...DEMO_HOTELS], [realHotels]);
  const warehouses = useMemo(
    () => [...realWarehouses, ...DEMO_WAREHOUSES],
    [realWarehouses]
  );
  const drivers = useMemo(() => [...realDrivers, ...DEMO_DRIVERS], [realDrivers]);

  const activeProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? products[0] ?? null,
    [products, selectedProductId]
  );

  const activeProductShop = useMemo(
    () =>
      activeProduct
        ? shops.find((s) => s.id === activeProduct.shopId) ?? null
        : null,
    [shops, activeProduct]
  );

  const activeDetailShop = useMemo(
    () => shops.find((s) => s.id === selectedShopId) ?? shops[0] ?? null,
    [shops, selectedShopId]
  );

  const portalMode = useMemo(() => getPortalForPage(currentPage), [currentPage]);

  useEffect(() => saveToStorage('dfh_cart', cart), [cart]);
  useEffect(() => saveToStorage('dfh_official_cart', officialCart), [officialCart]);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(getInitialPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const refreshOfficialCatalog = async () => {
    try {
      const res = await api.getOfficialCatalog();
      setOfficialProducts(res.products);
    } catch {
      // Ignore transient refresh failure
    }
  };

  const applySessionState = (data: AuthSessionResponse) => {
    if (data.token) {
      setAuthToken(data.token);
    }
    setUserProfile(data.profile);
    setRegistration(data.registration);
    setOrders(data.orders);
    if (Array.isArray(data.officialOrders)) {
      setOfficialOrders(data.officialOrders);
    }
    setBookings(data.transportBookings);
    setInquiries(data.inquiries);
    setComplaints(data.complaints);
    setSupportTickets(data.supportTickets);
    setSavedProductIds(data.savedProductIds);
    if (data.settings) {
      setSettings(data.settings);
    }
  };

  // Bootstrap real catalog & guest session on startup (Home Page renders immediately)
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const [catalog, officialCatalog, guestSession] = await Promise.all([
          api.getCatalog(),
          api.getOfficialCatalog(),
          api.createGuestSession(),
        ]);
        if (cancelled) return;
        setRealProducts(catalog.products);
        setRealShops(catalog.shops);
        setRealReviews(catalog.reviews);
        setRealReturnLoads(catalog.returnLoads);
        setRealHotels(catalog.hotels ?? []);
        setRealWarehouses(catalog.warehouses ?? []);
        setRealDrivers(catalog.drivers ?? []);
        setSettings(catalog.settings);
        setOfficialProducts(officialCatalog.products);
        applySessionState(guestSession);
      } catch {
        // App remains usable with demo data even if server startup lags briefly
      }
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const ensureToken = async (): Promise<string> => {
    if (authToken) return authToken;
    const guest = await api.createGuestSession();
    applySessionState(guest);
    if (!guest.token) {
      throw new Error('সেশন তৈরি করা যায়নি');
    }
    return guest.token;
  };

  const showToast = (message: string, showCartAction = false) => {
    setToast({ message, showCartAction });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const handleNavigate = (page: PageId) => {
    if (currentPage !== page && currentPage !== 'product-detail' && currentPage !== 'shop-detail') {
      setPreviousPage(currentPage);
    }
    setCurrentPage(page);
    try {
      const targetHash = page === 'home' ? '' : `#${page}`;
      if (targetHash) {
        window.history.pushState(null, '', targetHash);
      } else if (window.location.hash) {
        window.history.pushState(null, '', window.location.pathname + window.location.search);
      }
    } catch {
      // Ignore history API restrictions
    }
    if (page !== 'marketplace') {
      setSelectedShopFilterId(null);
    }
    if (page !== 'shops') {
      setHighlightedShopId(null);
    }
    if (page === 'account') {
      setAccountInitialTab('profile');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewProductPage = (product: Product) => {
    setSelectedProductId(product.id);
    if (currentPage !== 'product-detail') {
      setPreviousPage(currentPage);
    }
    handleNavigate('product-detail');
  };

  const handleOpenShopDetail = (shopId: string) => {
    const exists = shops.some((s) => s.id === shopId);
    if (!exists) {
      showToast('এই বিক্রেতা এখনো দোকান ডিরেক্টরিতে নিবন্ধিত নন; সব দোকান দেখানো হচ্ছে');
      handleNavigate('shops');
      return;
    }
    setSelectedShopId(shopId);
    handleNavigate('shop-detail');
  };

  const handleOpenShopMap = (shopId: string) => {
    setSelectedMapShopId(shopId);
    handleNavigate('shop-map');
  };

  const handleAddToCart = (product: Product, variant?: string, quantity = 1) => {
    const chosenVariant = variant ?? product.variants[0] ?? 'স্ট্যান্ডার্ড';
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variant === chosenVariant
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(Math.max(1, product.stock), updated[idx].quantity + quantity),
        };
        return updated;
      }
      return [...prev, { productId: product.id, variant: chosenVariant, quantity }];
    });
    showToast(`“${product.name}” কার্টে যোগ করা হয়েছে`, true);
  };

  const handleBuyNow = (product: Product, variant: string, quantity: number) => {
    handleAddToCart(product, variant, quantity);
    handleNavigate('cart');
  };

  const handleUpdateCartQuantity = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId || item.variant !== variant) return item;
          const nextQty = item.quantity + delta;
          return nextQty > 0 ? { ...item, quantity: nextQty } : null;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant))
    );
  };

  const handlePlaceOrder = async (payload: {
    items: { productId: string; variant: string; quantity: number }[];
    customerName: string;
    phone: string;
    district: string;
    address: string;
    paymentMethod: PaymentMethod;
  }): Promise<Order> => {
    const token = await ensureToken();
    const { order } = await api.placeOrder(token, payload);
    setOrders((prev) => [order, ...prev]);
    setLatestConfirmedOrder(order);
    setCart([]);
    showToast(`অর্ডার ${order.id} ডাটাবেসে সংরক্ষিত হয়েছে`);
    return order;
  };

  const handleCancelOrder = async (orderId: string) => {
    const token = await ensureToken();
    const { order } = await api.cancelOrder(token, orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
    showToast('অর্ডার বাতিল করা হয়েছে');
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product) {
        handleAddToCart(product, item.variant, item.quantity);
      }
    });
    handleNavigate('cart');
  };

  const handleToggleSaveProduct = async (productId: string) => {
    try {
      const token = await ensureToken();
      const res = await api.toggleSavedProduct(token, productId);
      setSavedProductIds(res.savedProductIds);
      showToast(res.saved ? 'পণ্যটি সংরক্ষণ করা হয়েছে' : 'সংরক্ষিত তালিকা থেকে সরানো হয়েছে');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি');
    }
  };

  const handleAddProduct = async (payload: {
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
  }) => {
    const token = await ensureToken();
    const { product } = await api.createProduct(token, payload);
    setRealProducts((prev) => [product, ...prev]);
    showToast('নতুন বাস্তব পণ্য ডাটাবেসে যুক্ত হয়েছে (অ্যাডমিন অনুমোদনের জন্য অপেক্ষমাণ)');
  };

  const handleProductUpdated = (updated: Product) => {
    setRealProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleViewShopProducts = (shopId: string) => {
    setSelectedShopFilterId(shopId);
    handleNavigate('marketplace');
  };

  const handleSendInquiry = async (payload: {
    shopId: string;
    shopName: string;
    senderName: string;
    senderPhone: string;
    message: string;
  }) => {
    const token = await ensureToken();
    const { inquiry } = await api.sendInquiry(token, payload);
    setInquiries((prev) => [inquiry, ...prev]);
    showToast(`“${inquiry.shopName}”-এ আপনার বার্তা পাঠানো হয়েছে`);
  };

  const handleCreateTransportBooking = async (payload: {
    pickupDistrict: string;
    deliveryDistrict: string;
    vehicleType: VehicleTypeId;
    weightKg: number;
    cargoType: string;
    senderName: string;
    receiverPhone: string;
    pickupAddress: string;
    pickupDate: string;
  }): Promise<TransportBooking> => {
    const token = await ensureToken();
    const { booking } = await api.createTransportBooking(token, payload);
    setBookings((prev) => [booking, ...prev]);
    showToast(`পরিবহন বুকিং ${booking.id} ডাটাবেসে সংরক্ষিত হয়েছে`);
    return booking;
  };

  const handleCancelTransportBooking = async (bookingId: string) => {
    const token = await ensureToken();
    const { booking } = await api.cancelTransportBooking(token, bookingId);
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? booking : b)));
    showToast('পরিবহন বুকিং বাতিল করা হয়েছে');
  };

  const handleCreateReturnLoad = async (payload: {
    fromDistrict: string;
    currentArea?: string;
    toDistrict: string;
    returnArea?: string;
    vehicleLabel: string;
    vehicleNumber?: string;
    capacityKg: number;
    availableDate: string;
    discountedFare: number;
    driverName?: string;
    driverPhone: string;
    notes?: string;
  }) => {
    const token = await ensureToken();
    const { trip } = await api.createReturnLoad(token, payload);
    setRealReturnLoads((prev) => [trip, ...prev]);
    showToast(`রিটার্ন-লোড ট্রিপ ${trip.id} প্রকাশিত হয়েছে`);
  };

  const handleBookReturnLoad = async (tripId: string) => {
    const token = await ensureToken();
    const { trip } = await api.bookReturnLoad(token, tripId);
    setRealReturnLoads((prev) => prev.map((t) => (t.id === tripId ? trip : t)));
    showToast(`রিটার্ন-লোড ট্রিপ ${trip.id} বুকিং সম্পন্ন হয়েছে`);
  };

  const handleCreateHotel = async (payload: {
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
  }) => {
    const token = await ensureToken();
    const { hotel } = await api.createHotel(token, payload);
    setRealHotels((prev) => [hotel, ...prev]);
    showToast(`“${hotel.name}” হোটেল তালিকায় যুক্ত হয়েছে`);
  };

  const handleCreateWarehouse = async (payload: {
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
  }) => {
    const token = await ensureToken();
    const { warehouse } = await api.createWarehouse(token, payload);
    setRealWarehouses((prev) => [warehouse, ...prev]);
    showToast(`“${warehouse.name}” গোডাউন তালিকায় যুক্ত হয়েছে`);
  };

  const handleCreateDriver = async (payload: {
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
  }) => {
    const token = await ensureToken();
    const { driver } = await api.createDriver(token, payload);
    setRealDrivers((prev) => [driver, ...prev]);
    showToast(`ড্রাইভার “${driver.driverName}” নিবন্ধিত হয়েছেন`);
  };

  const handleCreateReview = async (payload: {
    productId: string;
    productName: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => {
    const token = await ensureToken();
    const { review } = await api.createReview(token, payload);
    setRealReviews((prev) => [review, ...prev]);
    showToast('আপনার বাস্তব রিভিউ প্রকাশিত হয়েছে');
  };

  const handleCreateComplaint = async (payload: {
    complainantName: string;
    phone: string;
    subject: string;
    orderOrBookingId: string;
    details: string;
  }) => {
    const token = await ensureToken();
    const { complaint } = await api.createComplaint(token, payload);
    setComplaints((prev) => [complaint, ...prev]);
    showToast(`অভিযোগ ${complaint.id} দাখিল হয়েছে`);
  };

  const handleCreateSupportTicket = async (payload: {
    name: string;
    phone: string;
    topic: string;
    message: string;
  }) => {
    const token = await ensureToken();
    const { ticket } = await api.createSupportTicket(token, payload);
    setSupportTickets((prev) => [ticket, ...prev]);
    showToast(`সহায়তা টিকিট ${ticket.id} গৃহীত হয়েছে`);
  };

  const handleRegisterBusiness = async (payload: {
    businessName: string;
    ownerName: string;
    phone: string;
    businessType: Shop['businessType'];
    category: Exclude<ProductCategory, 'সব পণ্য'>;
    division: string;
    district: string;
    address: string;
    tradeLicense: string;
  }) => {
    const token = await ensureToken();
    const res = await api.registerBusiness(token, payload);
    setRegistration(res.registration);
    setRealShops((prev) => {
      const exists = prev.some((s) => s.id === res.shop.id);
      return exists
        ? prev.map((s) => (s.id === res.shop.id ? res.shop : s))
        : [res.shop, ...prev];
    });
    showToast('আপনার ব্যবসা সার্ভার ডাটাবেসে সফলভাবে নিবন্ধিত হয়েছে');
  };

  const handleSaveProfile = async (
    profile: Omit<UserProfile, 'id' | 'isGuest' | 'isAdmin'>
  ) => {
    const token = await ensureToken();
    const res = await api.updateProfile(token, profile);
    setUserProfile(res.profile);
    showToast('অ্যাকাউন্ট প্রোফাইল হালনাগাদ হয়েছে');
  };

  const handleRegisterAccount = async (payload: {
    name: string;
    phone: string;
    email: string;
    district: string;
    role: string;
    accountType: 'buyer' | 'seller';
    password: string;
  }) => {
    const res = await api.registerAccount(payload, authToken);
    applySessionState(res);
    showToast('স্থায়ী ব্যবসায়ী অ্যাকাউন্ট তৈরি ও সাইন ইন সম্পন্ন হয়েছে');
  };

  const handleLoginAccount = async (payload: { phone: string; password: string }) => {
    const res = await api.loginAccount(payload);
    applySessionState(res);
    showToast('অ্যাকাউন্টে সফলভাবে সাইন ইন হয়েছে');
  };

  const handleLogout = async () => {
    const guest = await api.createGuestSession();
    applySessionState(guest);
    showToast('সফলভাবে লগ আউট হয়েছে');
  };

  // Separate DFH Official Marketplace Handlers
  const handleAddOfficialToCart = (product: OfficialProduct, quantity = 1) => {
    setOfficialCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(Math.max(1, product.stock), updated[idx].quantity + quantity),
        };
        return updated;
      }
      return [...prev, { productId: product.id, quantity: Math.min(product.stock, quantity) }];
    });
    showToast(`“${product.name}” DFH অফিসিয়াল কার্টে যোগ করা হয়েছে`);
  };

  const handleUpdateOfficialCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setOfficialCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setOfficialCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  };

  const handleRemoveOfficialCartItem = (productId: string) => {
    setOfficialCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handlePlaceOfficialOrder = async (payload: {
    customerName: string;
    phone: string;
    district: string;
    address: string;
    note?: string;
    paymentMethod: OfficialPaymentMethod;
  }) => {
    const token = await ensureToken();
    const res = await api.placeOfficialOrder(token, {
      ...payload,
      items: officialCart,
    });
    setOfficialOrders((prev) => [res.order, ...prev]);
    setOfficialProducts(res.products);
    setOfficialCart([]);
    showToast(`DFH অফিসিয়াল অর্ডার ${res.order.id} নিশ্চিত হয়েছে`);
    return res.order;
  };

  const handleCancelOfficialOrder = async (orderId: string) => {
    const token = await ensureToken();
    const res = await api.cancelOfficialOrder(token, orderId);
    setOfficialOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
    setOfficialProducts(res.products);
    showToast(`অফিসিয়াল অর্ডার ${orderId} বাতিল করা হয়েছে`);
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <SplashScreen visible={showSplash} onDismiss={() => setShowSplash(false)} />

        <Navbar
          currentPage={currentPage}
          portalMode={portalMode}
          onNavigate={handleNavigate}
          cartCount={totalCartItems}
          onOpenCart={() => setIsCartOpen(true)}
          announcement={portalMode === 'buyer' ? settings.announcement : undefined}
        />

        <main className="flex-1 pb-16 md:pb-0">
          {currentPage === 'home' && (
            <HomePage
              products={products}
              shopCount={shops.length}
              officialProductCount={officialProducts.length}
              hotelCount={hotels.length}
              warehouseCount={warehouses.length}
              returnLoadCount={returnLoads.length}
              onNavigate={handleNavigate}
              onViewProduct={handleViewProductPage}
            onAddToCart={(p) => handleAddToCart(p)}
            onSearchProducts={(query) => {
              setMarketplaceSearchQuery(query);
              setMarketplaceCategory('সব পণ্য');
              setMarketplaceWholesaleOnly(false);
              handleNavigate('marketplace');
            }}
            onSelectCategory={(category, wholesaleOnly = false) => {
              setMarketplaceCategory(category);
              setMarketplaceWholesaleOnly(wholesaleOnly);
              setMarketplaceSearchQuery('');
              handleNavigate('marketplace');
            }}
          />
        )}

        {currentPage === 'categories' && (
          <CategoriesPage
            products={products}
            onSelectCategory={(category, wholesaleOnly = false) => {
              setMarketplaceCategory(category);
              setMarketplaceWholesaleOnly(wholesaleOnly);
              setMarketplaceSearchQuery('');
              handleNavigate('marketplace');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'marketplace' && (
          <MarketplacePage
            products={products}
            shops={shops}
            selectedShopFilterId={selectedShopFilterId}
            initialSearchQuery={marketplaceSearchQuery}
            initialCategory={marketplaceCategory}
            initialWholesaleOnly={marketplaceWholesaleOnly}
            onClearShopFilter={() => setSelectedShopFilterId(null)}
            onViewProduct={handleViewProductPage}
            onAddToCart={(p) => handleAddToCart(p)}
            onAddProduct={handleAddProduct}
          />
        )}

        {currentPage === 'product-detail' && (
          <ProductDetailsPage
            product={activeProduct}
            shop={activeProductShop}
            reviews={reviews}
            isSaved={activeProduct ? savedProductIds.includes(activeProduct.id) : false}
            userProfile={userProfile}
            onBack={() => handleNavigate(previousPage === 'product-detail' ? 'marketplace' : previousPage)}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onToggleSave={(id) => void handleToggleSaveProduct(id)}
            onOpenShopDetail={handleOpenShopDetail}
            onCreateReview={handleCreateReview}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'shops' && (
          <ShopsPage
            shops={shops}
            userProfile={userProfile}
            highlightedShopId={highlightedShopId}
            onClearHighlight={() => setHighlightedShopId(null)}
            onViewShopProducts={handleViewShopProducts}
            onOpenShopDetail={handleOpenShopDetail}
            onSendInquiry={handleSendInquiry}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'shop-detail' && (
          <ShopDetailPage
            shop={activeDetailShop}
            products={products}
            userProfile={userProfile}
            onBack={() => handleNavigate('shops')}
            onViewProduct={handleViewProductPage}
            onAddToCart={(p) => handleAddToCart(p)}
            onSendInquiry={handleSendInquiry}
            onNavigate={handleNavigate}
            onOpenShopMap={handleOpenShopMap}
          />
        )}

        {currentPage === 'shop-map' && (
          <ShopMapDesignPage
            shops={shops}
            hotels={hotels}
            warehouses={warehouses}
            selectedShopId={selectedMapShopId}
            onSelectShop={setSelectedMapShopId}
            onOpenShopDetail={handleOpenShopDetail}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'factories' && (
          <FactoriesPage
            shops={shops}
            onOpenShopDetail={handleOpenShopDetail}
            onOpenShopMap={handleOpenShopMap}
            onViewShopProducts={handleViewShopProducts}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'hotels' && (
          <HotelsPage
            hotels={hotels}
            onCreateHotel={handleCreateHotel}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'warehouses' && (
          <WarehousesPage
            warehouses={warehouses}
            onCreateWarehouse={handleCreateWarehouse}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'cart' && (
          <CartPage
            cart={cart}
            products={products}
            userProfile={userProfile}
            settings={settings}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onPlaceOrder={handlePlaceOrder}
            onOrderConfirmed={(order) => {
              setLatestConfirmedOrder(order);
              handleNavigate('order-confirmation');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'order-confirmation' && (
          <OrderConfirmationPage
            order={latestConfirmedOrder ?? orders[0] ?? null}
            onTrackOrder={(orderId) => {
              setTrackingOrderId(orderId);
              handleNavigate('tracking');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'orders' && (
          <MyOrdersPage
            orders={orders}
            onTrackOrder={(orderId) => {
              setTrackingOrderId(orderId);
              handleNavigate('tracking');
            }}
            onReorder={handleReorder}
            onCancelOrder={handleCancelOrder}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'tracking' && (
          <DeliveryTrackingPage
            orders={orders}
            selectedOrderId={trackingOrderId}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'reviews' && (
          <ReviewsPage
            products={products}
            reviews={reviews}
            userProfile={userProfile}
            onCreateReview={handleCreateReview}
          />
        )}

        {currentPage === 'transport' && (
          <TransportPage
            bookings={bookings}
            userProfile={userProfile}
            onCreateBooking={handleCreateTransportBooking}
            onCancelBooking={handleCancelTransportBooking}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'delivery-info' && (
          <DeliveryInfoPage settings={settings} onNavigate={handleNavigate} />
        )}

        {currentPage === 'return-load' && (
          <ReturnLoadPage
            trips={returnLoads}
            onCreateReturnLoad={handleCreateReturnLoad}
            onBookReturnLoad={handleBookReturnLoad}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'empty-vehicles' && (
          <EmptyVehiclesPage
            trips={returnLoads}
            onBookReturnLoad={handleBookReturnLoad}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'driver-profiles' && (
          <DriverProfilesPage
            drivers={drivers}
            onCreateDriver={handleCreateDriver}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'vehicle-trips' && (
          <VehicleTripsPage
            bookings={bookings}
            returnLoads={returnLoads}
            onCancelBooking={handleCancelTransportBooking}
            onBookReturnLoad={handleBookReturnLoad}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'complaint' && (
          <ComplaintPage
            complaints={complaints}
            userProfile={userProfile}
            onCreateComplaint={handleCreateComplaint}
          />
        )}

        {currentPage === 'support' && (
          <CustomerSupportPage
            tickets={supportTickets}
            settings={settings}
            userProfile={userProfile}
            onCreateTicket={handleCreateSupportTicket}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'register' && (
          <BusinessRegistrationPage
            registration={registration}
            onRegisterBusiness={handleRegisterBusiness}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'login' && (
          <LoginPage onLogin={handleLoginAccount} onNavigate={handleNavigate} />
        )}

        {currentPage === 'auth-register' && (
          <RegisterAccountPage onRegister={handleRegisterAccount} onNavigate={handleNavigate} />
        )}

        {currentPage === 'forgot-password' && (
          <ForgotPasswordPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'account' && (
          <AccountPage
            userProfile={userProfile}
            registration={registration}
            orders={orders}
            bookings={bookings}
            savedProductIds={savedProductIds}
            products={products}
            inquiries={inquiries}
            initialTab={accountInitialTab}
            onSaveProfile={handleSaveProfile}
            onRegisterAccount={handleRegisterAccount}
            onLoginAccount={handleLoginAccount}
            onLogout={handleLogout}
            onCancelOrder={handleCancelOrder}
            onReorder={handleReorder}
            onCancelBooking={handleCancelTransportBooking}
            onViewProduct={handleViewProductPage}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleSave={handleToggleSaveProduct}
            onTrackOrder={(orderId) => {
              setTrackingOrderId(orderId);
              handleNavigate('tracking');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {portalMode === 'seller' && (
          <SellerPanel
            currentPage={currentPage}
            authToken={authToken}
            userProfile={userProfile}
            registration={registration}
            onNavigate={handleNavigate}
            onAddProduct={handleAddProduct}
            onRegisterBusiness={handleRegisterBusiness}
            onNotify={(msg) => showToast(msg)}
            onViewProduct={handleViewProductPage}
            onProductUpdated={handleProductUpdated}
          />
        )}

        {currentPage.startsWith('official-') && (
          <OfficialMarketplaceWorkspace
            currentPage={currentPage}
            products={officialProducts}
            cart={officialCart}
            orders={officialOrders}
            selectedProductId={selectedOfficialProductId}
            userProfile={userProfile}
            settings={settings}
            adminToken={adminToken}
            onSetAdminToken={setAdminToken}
            onNavigate={handleNavigate}
            onSelectProduct={(p) => setSelectedOfficialProductId(p.id)}
            onAddToCart={handleAddOfficialToCart}
            onUpdateCartQty={handleUpdateOfficialCartQty}
            onRemoveCartItem={handleRemoveOfficialCartItem}
            onPlaceOrder={handlePlaceOfficialOrder}
            onCancelOrder={handleCancelOfficialOrder}
            onCatalogChanged={() => void refreshOfficialCatalog()}
            onNotify={(msg) => showToast(msg)}
          />
        )}

        {portalMode === 'admin' && (
          <AdminPanel
            currentPage={currentPage}
            adminToken={adminToken}
            onSetAdminToken={setAdminToken}
            onNavigate={handleNavigate}
            onSettingsUpdated={setSettings}
            onOfficialCatalogChanged={() => void refreshOfficialCatalog()}
            onNotify={(msg) => showToast(msg)}
          />
        )}
      </main>

      <Footer
        settings={settings}
        onNavigate={handleNavigate}
        onOpenCart={() => setIsCartOpen(true)}
        onShowSplash={() => setShowSplash(true)}
      />

      <MobileBottomNav
        currentPage={currentPage}
        cartCount={totalCartItems}
        onNavigate={handleNavigate}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={products}
        userProfile={userProfile}
        settings={settings}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => handleNavigate('orders')}
        onBrowseMarketplace={() => handleNavigate('marketplace')}
        onOpenFullCart={() => handleNavigate('cart')}
        onOrderConfirmed={(order) => {
          setLatestConfirmedOrder(order);
          handleNavigate('order-confirmation');
        }}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3"
        >
          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
          <p className="text-xs sm:text-sm font-medium flex-1">{toast.message}</p>
          {toast.showCartAction && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                setIsCartOpen(true);
              }}
              className="text-xs font-bold text-blue-300 hover:text-blue-200 whitespace-nowrap cursor-pointer"
            >
              কার্ট দেখুন
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="বিজ্ঞপ্তি বন্ধ করুন"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      </div>
    </LanguageProvider>
  );
}
