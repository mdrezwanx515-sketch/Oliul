import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Home,
  Layers,
  Minus,
  Package,
  Plus,
  Scale,
  Search,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { ALL_DISTRICTS, OFFICIAL_IMAGES } from '../data/bdConfig';
import type {
  OfficialCartItem,
  OfficialCategory,
  OfficialOrder,
  OfficialOrderStatus,
  OfficialPaymentMethod,
  OfficialProduct,
  PageId,
  PlatformSettings,
  UserProfile,
} from '../types';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';
import { OfficialAdminSection } from './OfficialAdminSection';
import { ProductImage } from './ProductImage';

interface OfficialMarketplaceWorkspaceProps {
  currentPage: PageId;
  products: OfficialProduct[];
  cart: OfficialCartItem[];
  orders: OfficialOrder[];
  selectedProductId: string | null;
  userProfile: UserProfile;
  settings: PlatformSettings;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onNavigate: (page: PageId) => void;
  onSelectProduct: (product: OfficialProduct) => void;
  onAddToCart: (product: OfficialProduct, quantity?: number) => void;
  onUpdateCartQty: (productId: string, quantity: number) => void;
  onRemoveCartItem: (productId: string) => void;
  onPlaceOrder: (payload: {
    customerName: string;
    phone: string;
    district: string;
    address: string;
    note?: string;
    paymentMethod: OfficialPaymentMethod;
  }) => Promise<OfficialOrder>;
  onCancelOrder: (orderId: string) => Promise<void>;
  onCatalogChanged: () => void;
  onNotify: (msg: string) => void;
}

const OFFICIAL_CATEGORY_ITEMS: {
  id: Exclude<OfficialCategory, 'সব পণ্য'>;
  en: string;
  descBn: string;
  descEn: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'দোকান ও পিওএস সরঞ্জাম',
    en: 'Shop & POS Hardware',
    descBn: 'বারকোড স্ক্যানার, থার্মাল প্রিন্টার ও ক্যাশ কাউন্টার যন্ত্র',
    descEn: 'Barcode scanners, thermal receipt printers and POS tools',
    icon: Cpu,
  },
  {
    id: 'প্যাকেজিং ও কার্টন',
    en: 'Packaging & Cartons',
    descBn: 'মজবুত ৫-প্লাই শিপিং কার্টন, টেপ ও স্ট্র্যাপিং প্যাক',
    descEn: 'Heavy-duty corrugated boxes, packing tape and wraps',
    icon: Box,
  },
  {
    id: 'ডিজিটাল ওজন মেশিন',
    en: 'Digital Weighing Scales',
    descBn: 'আড়ত, মিল ও দোকানের ডিজিটাল ওজন স্কেল',
    descEn: 'Commercial digital platform and counter weighing scales',
    icon: Scale,
  },
  {
    id: 'নিরাপত্তা ও গুদাম সামগ্রী',
    en: 'Warehouse & Safety Gear',
    descBn: 'সেফটি ভেস্ট, হেলমেট, গ্লাভস ও স্টোরেজ সরঞ্জাম',
    descEn: 'High-visibility vests, helmets, gloves and depot safety gear',
    icon: Shield,
  },
  {
    id: 'কর্পোরেট ও অফিস সরবরাহ',
    en: 'Office & Invoice Supplies',
    descBn: 'হিসাব খাতা, ইনভয়েস বই ও ব্যবসায়িক অফিস প্যাক',
    descEn: 'Business invoice books, ledgers and stationery packs',
    icon: Briefcase,
  },
];

const PAYMENT_OPTIONS: {
  id: OfficialPaymentMethod;
  labelBn: string;
  labelEn: string;
  noteBn: string;
}[] = [
  {
    id: 'ক্যাশ অন ডেলিভারি (COD)',
    labelBn: 'ক্যাশ অন ডেলিভারি (COD)',
    labelEn: 'Cash on Delivery (COD)',
    noteBn: 'পণ্য হাতে বুঝে পেয়ে ডেলিভারি প্রতিনিধির কাছে নগদ পরিশোধ করুন।',
  },
  {
    id: 'অনলাইন পেমেন্ট (ভবিষ্যৎ গেটওয়ে / প্রি-অর্ডার)',
    labelBn: 'অনলাইন পেমেন্ট (ভবিষ্যৎ গেটওয়ে / প্রি-অর্ডার)',
    labelEn: 'Online Payment (Future Gateway / Pre-Order)',
    noteBn: 'ভবিষ্যতে বিকাশ/নগদ/কার্ড গেটওয়ে সংযুক্ত হবে—বর্তমানে অর্ডার বুকিং হিসেবে সংরক্ষিত থাকবে।',
  },
];

const ORDER_STEPS: OfficialOrderStatus[] = [
  'নিশ্চিতকৃত',
  'প্রস্তুত হচ্ছে',
  'পাঠানো হয়েছে',
  'ডেলিভারি সম্পন্ন',
];

export const OfficialMarketplaceWorkspace: React.FC<OfficialMarketplaceWorkspaceProps> = ({
  currentPage,
  products,
  cart,
  orders,
  selectedProductId,
  userProfile,
  settings,
  adminToken,
  onSetAdminToken,
  onNavigate,
  onSelectProduct,
  onAddToCart,
  onUpdateCartQty,
  onRemoveCartItem,
  onPlaceOrder,
  onCancelOrder,
  onCatalogChanged,
  onNotify,
}) => {
  const { t, lang } = useLanguage();

  // Official Catalog Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<OfficialCategory>('সব পণ্য');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Detail Quantity State
  const [detailQty, setDetailQty] = useState(1);

  // Official Cart Checkout State
  const [customerName, setCustomerName] = useState(
    userProfile.isGuest ? '' : userProfile.name
  );
  const [phone, setPhone] = useState(userProfile.phone);
  const [district, setDistrict] = useState(userProfile.district || 'ঢাকা');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<OfficialPaymentMethod>('ক্যাশ অন ডেলিভারি (COD)');
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OfficialOrder | null>(null);

  const officialCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const activeDetailProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? products[0] ?? null,
    [products, selectedProductId]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'সব পণ্য' && p.category !== selectedCategory) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [products, searchQuery, selectedCategory, inStockOnly, sortBy]);

  const cartLines = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotal: product.price * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [cart, products]);

  const cartSubtotal = cartLines.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee =
    cartLines.length === 0
      ? 0
      : cartSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.standardDeliveryFee;
  const cartTotal = cartSubtotal + deliveryFee;

  const openCategoryProducts = (cat: OfficialCategory) => {
    setSelectedCategory(cat);
    setConfirmedOrder(null);
    onNavigate('official-products');
  };

  const openProductDetail = (prod: OfficialProduct) => {
    setDetailQty(1);
    onSelectProduct(prod);
    onNavigate('official-product-detail');
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setCheckoutError('ক্রেতার নাম, মোবাইল নম্বর এবং পূর্ণ ডেলিভারি ঠিকানা লিখুন।');
      return;
    }
    if (cartLines.length === 0) {
      setCheckoutError('অফিসিয়াল কার্টে কোনো পণ্য নেই।');
      return;
    }
    setCheckoutSubmitting(true);
    setCheckoutError('');
    try {
      const order = await onPlaceOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        district,
        address: address.trim(),
        note: note.trim() || undefined,
        paymentMethod,
      });
      setConfirmedOrder(order);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'অর্ডার সম্পন্ন করা যায়নি');
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  const renderOfficialCard = (product: OfficialProduct) => {
    const outOfStock = product.stock <= 0;
    return (
      <article
        key={product.id}
        className="group bg-white border border-slate-200 hover:border-blue-600 rounded-xl overflow-hidden flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-sm"
      >
        <button
          type="button"
          onClick={() => openProductDetail(product)}
          className="aspect-[4/3] w-full bg-slate-50 overflow-hidden border-b border-slate-100 cursor-pointer block"
        >
          <ProductImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
          />
        </button>

        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="truncate">{product.category}</span>
              <span className="font-mono text-[11px] text-blue-700 shrink-0">{product.sku}</span>
            </div>

            <button
              type="button"
              onClick={() => openProductDetail(product)}
              className="text-left text-base font-semibold text-slate-900 hover:text-blue-700 line-clamp-2 leading-snug cursor-pointer"
            >
              {product.name}
            </button>

            <p className="text-xs text-slate-600 line-clamp-2">{product.description}</p>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-blue-800 tabular-nums">
                  {formatBDT(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-xs text-slate-400 line-through tabular-nums">
                    {formatBDT(product.compareAtPrice)}
                  </span>
                )}
              </div>
              <span
                className={`text-xs font-semibold tabular-nums ${
                  outOfStock ? 'text-red-700' : 'text-slate-600'
                }`}
              >
                {outOfStock
                  ? t('স্টক শেষ', 'Out of stock')
                  : `${t('মজুত', 'Stock')}: ${
                      lang === 'en' ? product.stock : toBanglaDigits(product.stock)
                    }`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => openProductDetail(product)}
                className="py-2 px-3 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {t('বিস্তারিত দেখুন', 'View Details')}
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onAddToCart(product, 1)}
                className="py-2 px-3 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {outOfStock ? t('স্টক নেই', 'Unavailable') : t('কার্টে যোগ', 'Add to Cart')}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  };

  const navTabs: {
    id: PageId;
    bn: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'official-home', bn: 'অফিসিয়াল হোম', en: 'Official Home', icon: Home },
    { id: 'official-categories', bn: 'ক্যাটাগরি', en: 'Categories', icon: Layers },
    { id: 'official-products', bn: 'সব পণ্য', en: 'All Products', icon: Package },
    {
      id: 'official-cart',
      bn: `অফিসিয়াল কার্ট (${toBanglaDigits(officialCartCount)})`,
      en: `Official Cart (${officialCartCount})`,
      icon: ShoppingBag,
    },
    { id: 'official-orders', bn: 'ক্রয় ইতিহাস', en: 'Purchase History', icon: ClipboardList },
    { id: 'official-admin', bn: 'অ্যাডমিন নিয়ন্ত্রণ', en: 'Admin Control', icon: ShieldCheck },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Dedicated Module Banner + Sub-Navigation Bar */}
      <div className="bg-white border border-blue-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-700">
                DFH Official Marketplace · সরাসরি প্ল্যাটফর্ম স্টোর
              </p>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                {t('DFH নিজস্ব পণ্য বাজার', 'DFH Official Marketplace')}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('DFH ব্যবসায়ী BD মূল হোম', 'Back to Main App')}</span>
          </button>
        </div>

        <nav
          aria-label={t('DFH নিজস্ব বাজার মেনু', 'DFH Official Marketplace navigation')}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 border-t border-slate-100 pt-3"
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              currentPage === tab.id ||
              (currentPage === 'official-product-detail' && tab.id === 'official-products');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onNavigate(tab.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t(tab.bn, tab.en)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* 1. Official Home Page */}
      {currentPage === 'official-home' && (
        <div className="space-y-10">
          {/* Official Hero */}
          <section className="bg-white border border-blue-100 rounded-2xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <p className="text-xs font-semibold text-blue-700">
                  {t(
                    '১০০% DFH কর্তৃপক্ষ পরিচালিত নিজস্ব স্টোর',
                    '100% Operated & Quality-Checked by DFH'
                  )}
                </p>
                <h2
                  className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {t(
                    'ব্যবসায়ীদের প্রয়োজনীয় মানসম্মত সরঞ্জাম ও সামগ্রী সরাসরি DFH থেকে কিনুন',
                    'Buy Verified Business Equipment, Packaging & Supplies Direct from DFH'
                  )}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {t(
                    'সাধারণ সেলার মার্কেটপ্লেস থেকে সম্পূর্ণ আলাদা—এখানে প্রতিটি পণ্য DFH কর্তৃপক্ষ সরাসরি যুক্ত, যাচাই ও মূল্য নির্ধারণ করে এবং সরাসরি ডেলিভারি দেয়।',
                    'Completely separate from merchant listings—every item here is stocked, priced, quality-verified, and fulfilled directly by DFH Official.'
                  )}
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSelectedCategory('সব পণ্য');
                    onNavigate('official-products');
                  }}
                  className="flex items-center gap-2 max-w-lg"
                >
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t(
                        'DFH পণ্য, কোড বা ক্যাটাগরি লিখে খুঁজুন...',
                        'Search official item or SKU...'
                      )}
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    {t('খুঁজুন', 'Search')}
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openCategoryProducts('সব পণ্য')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <span>{t('সব অফিসিয়াল পণ্য দেখুন', 'Browse All Products')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('official-orders')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <ClipboardList className="w-4 h-4" aria-hidden="true" />
                    <span>{t('আমার ক্রয় ইতিহাস', 'Purchase History')}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[16/9] lg:aspect-auto lg:h-full min-h-[240px] rounded-xl overflow-hidden border border-blue-100 bg-blue-50">
                  <ProductImage
                    src={OFFICIAL_IMAGES.hero}
                    alt={t('DFH নিজস্ব পণ্য বাজার বিতরণ কেন্দ্র', 'DFH Official Marketplace Hub')}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 4-column summary */}
            <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div>
                <p className="text-xl font-bold text-blue-900 tabular-nums">
                  {toBanglaDigits(products.length)}টি
                </p>
                <p className="text-xs text-slate-600 mt-0.5">সক্রিয় DFH অফিসিয়াল পণ্য</p>
              </div>
              <div>
                <p className="text-xl font-bold text-blue-900 tabular-nums">১০০%</p>
                <p className="text-xs text-slate-600 mt-0.5">DFH সরাসরি মান ও ওয়ারেন্টি</p>
              </div>
              <div>
                <p className="text-xl font-bold text-blue-900 tabular-nums">৬৪ জেলা</p>
                <p className="text-xs text-slate-600 mt-0.5">সারা দেশে সরাসরি হোম ও শপ ডেলিভারি</p>
              </div>
              <div>
                <p className="text-xl font-bold text-blue-900 tabular-nums">COD প্রস্তুত</p>
                <p className="text-xs text-slate-600 mt-0.5">ক্যাশ অন ডেলিভারি ও ভবিষ্যৎ অনলাইন পেমেন্ট</p>
              </div>
            </div>
          </section>

          {/* Official Categories Strip */}
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {t('অফিসিয়াল পণ্যের ক্যাটাগরি', 'Official Product Categories')}
                </h2>
                <p className="text-xs text-slate-600">
                  {t('দোকান, গোডাউন ও অফিসের জন্য নির্বাচিত বিভাগসমূহ', 'Curated supplies by business need')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('official-categories')}
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
              >
                {t('সব ক্যাটাগরি দেখুন →', 'All Categories →')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {OFFICIAL_CATEGORY_ITEMS.map((cat) => {
                const Icon = cat.icon;
                const count = products.filter((p) => p.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => openCategoryProducts(cat.id)}
                    className="group bg-white border border-slate-200 hover:border-blue-700 rounded-xl p-4 text-left space-y-2 transition-all cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 group-hover:bg-blue-700 group-hover:text-white flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{t(cat.id, cat.en)}</p>
                      <p className="text-xs text-blue-700 font-semibold tabular-nums mt-0.5">
                        {toBanglaDigits(count)}টি {t('পণ্য', 'items')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Featured Official Products */}
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {t('DFH নিজস্ব নির্বাচিত পণ্যসমূহ', 'Featured Official Products')}
                </h2>
                <p className="text-xs text-slate-600">
                  {t('সরাসরি DFH গুদাম থেকে নির্ধারিত দামে অর্ডার করুন', 'Fixed official pricing directly from DFH stock')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCategoryProducts('সব পণ্য')}
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
              >
                {t('সব পণ্য দেখুন →', 'View All →')}
              </button>
            </div>

            {products.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  বর্তমানে কোনো সক্রিয় DFH পণ্য নেই
                </p>
                <p className="text-xs text-slate-500">
                  অ্যাডমিন প্যানেল থেকে নতুন DFH পণ্য যোগ বা চালু করুন।
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.slice(0, 6).map(renderOfficialCard)}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 2. Official Categories Page */}
      {currentPage === 'official-categories' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-xl font-bold text-slate-900">
              {t('DFH নিজস্ব বাজারের সব ক্যাটাগরি', 'All DFH Official Categories')}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {t(
                'যেকোনো ক্যাটাগরিতে ক্লিক করে সরাসরি নির্ধারিত পণ্যসমূহ দেখুন',
                'Select a category to browse official DFH items'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {OFFICIAL_CATEGORY_ITEMS.map((cat) => {
              const Icon = cat.icon;
              const items = products.filter((p) => p.category === cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => openCategoryProducts(cat.id)}
                  className="bg-white border border-slate-200 hover:border-blue-700 rounded-xl p-6 text-left space-y-3 transition-all cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900">{t(cat.id, cat.en)}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {t(cat.descBn, cat.descEn)}
                    </p>
                  </div>
                  <p className="text-xs font-bold text-blue-700 tabular-nums pt-1">
                    {toBanglaDigits(items.length)}টি {t('পণ্য উপলব্ধ →', 'products available →')}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. All Official Products + Search & Filter */}
      {currentPage === 'official-products' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5 relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('পণ্যের নাম, SKU বা বিবরণ দিয়ে খুঁজুন...', 'Search by name, SKU or keyword...')}
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="সাজানোর ধরন"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="featured">প্রস্তাবিত তালিকা</option>
                  <option value="price-asc">কম দাম থেকে বেশি</option>
                  <option value="price-desc">বেশি দাম থেকে কম</option>
                </select>
              </div>

              <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 accent-blue-700"
                  />
                  <span>শুধু স্টকে থাকা পণ্য</span>
                </label>

                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  মোট {toBanglaDigits(filteredProducts.length)}টি পণ্য
                </span>
              </div>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
              {(['সব পণ্য', ...OFFICIAL_CATEGORY_ITEMS.map((c) => c.id)] as OfficialCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-800">
                আপনার ফিল্টার অনুযায়ী কোনো DFH পণ্য পাওয়া যায়নি
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('সব পণ্য');
                  setInStockOnly(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg cursor-pointer"
              >
                ফিল্টার রিসেট করুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(renderOfficialCard)}
            </div>
          )}
        </div>
      )}

      {/* 4. Official Product Details Page */}
      {currentPage === 'official-product-detail' && (
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => onNavigate('official-products')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>সব DFH পণ্যে ফিরুন</span>
          </button>

          {!activeDetailProduct ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm text-slate-600">পণ্যটি পাওয়া যায়নি।</p>
            </div>
          ) : (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Gallery */}
                <div className="lg:col-span-6">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <ProductImage
                      src={activeDetailProduct.image}
                      alt={activeDetailProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Contiguous Purchase Module */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-blue-700">DFH নিজস্ব পণ্য</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeDetailProduct.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{activeDetailProduct.sku}</span>
                    </div>

                    <h2 className="text-2xl font-bold text-slate-900 leading-snug">
                      {activeDetailProduct.name}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-3 pb-4 border-b border-slate-100">
                    <span className="text-3xl font-bold text-blue-800 tabular-nums">
                      {formatBDT(activeDetailProduct.price)}
                    </span>
                    <span className="text-sm text-slate-500">/ {activeDetailProduct.unit}</span>
                    {activeDetailProduct.compareAtPrice &&
                      activeDetailProduct.compareAtPrice > activeDetailProduct.price && (
                        <span className="text-sm text-slate-400 line-through tabular-nums">
                          {formatBDT(activeDetailProduct.compareAtPrice)}
                        </span>
                      )}
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {activeDetailProduct.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs">
                    <span className="font-semibold text-slate-700">
                      বর্তমান মজুত:{' '}
                      <strong
                        className={`tabular-nums ${
                          activeDetailProduct.stock > 0 ? 'text-blue-800' : 'text-red-700'
                        }`}
                      >
                        {activeDetailProduct.stock > 0
                          ? `${toBanglaDigits(activeDetailProduct.stock)} ${activeDetailProduct.unit}`
                          : 'স্টক শেষ'}
                      </strong>
                    </span>
                    <span className="text-slate-600">
                      ফ্রি ডেলিভারি {formatBDT(settings.freeDeliveryThreshold)}+ অর্ডারে
                    </span>
                  </div>

                  {/* Quantity & CTAs */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-slate-700">পরিমাণ:</span>
                      <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white">
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                          aria-label="পরিমাণ কমান"
                          className="p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-4 text-sm font-bold tabular-nums">
                          {toBanglaDigits(detailQty)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDetailQty((q) =>
                              Math.min(Math.max(1, activeDetailProduct.stock), q + 1)
                            )
                          }
                          aria-label="পরিমাণ বাড়ান"
                          className="p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-xs font-bold text-slate-900 tabular-nums">
                        মোট: {formatBDT(activeDetailProduct.price * detailQty)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={activeDetailProduct.stock <= 0}
                        onClick={() => onAddToCart(activeDetailProduct, detailQty)}
                        className="py-3 px-4 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 disabled:opacity-50 rounded-xl cursor-pointer"
                      >
                        অফিসিয়াল কার্টে যোগ করুন
                      </button>
                      <button
                        type="button"
                        disabled={activeDetailProduct.stock <= 0}
                        onClick={() => {
                          onAddToCart(activeDetailProduct, detailQty);
                          setConfirmedOrder(null);
                          onNavigate('official-cart');
                        }}
                        className="py-3 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 rounded-xl cursor-pointer"
                      >
                        এখনই অর্ডার করুন
                      </button>
                    </div>
                  </div>

                  {/* Specs Table */}
                  {activeDetailProduct.specs.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <h3 className="text-xs font-bold text-slate-900">পণ্যের স্পেসিফিকেশন</h3>
                      <dl className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                        {activeDetailProduct.specs.map((sp) => (
                          <div
                            key={`${sp.label}-${sp.value}`}
                            className="px-3.5 py-2.5 flex items-center justify-between gap-4"
                          >
                            <dt className="text-slate-500">{sp.label}</dt>
                            <dd className="font-semibold text-slate-900 text-right">{sp.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>
              </div>

              {/* Related Official Products */}
              {products.length > 1 && (
                <section className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900">অন্যান্য DFH অফিসিয়াল পণ্য</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {products
                      .filter((p) => p.id !== activeDetailProduct.id)
                      .slice(0, 3)
                      .map(renderOfficialCard)}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* 5. Official Cart & Checkout Page */}
      {currentPage === 'official-cart' && (
        <div className="space-y-6">
          {confirmedOrder ? (
            <div className="bg-white border border-blue-200 rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-blue-700">DFH নিজস্ব পণ্য বাজার</p>
                  <h2 className="text-xl font-bold text-slate-900">
                    আপনার অফিসিয়াল অর্ডারটি নিশ্চিত হয়েছে!
                  </h2>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                <p>
                  অর্ডার নম্বর:{' '}
                  <strong className="font-mono text-sm text-blue-800">{confirmedOrder.id}</strong>
                </p>
                <p>
                  প্রাপক: <strong>{confirmedOrder.customerName}</strong> ({confirmedOrder.phone})
                </p>
                <p>
                  ঠিকানা: {confirmedOrder.address}, {confirmedOrder.district}
                </p>
                <p>পেমেন্ট মাধ্যম: {confirmedOrder.paymentMethod}</p>
                <p className="text-sm font-bold text-slate-900 tabular-nums pt-1">
                  মোট পরিশোধযোগ্য: {formatBDT(confirmedOrder.totalAmount)}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onNavigate('official-orders');
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  ক্রয় ইতিহাস ও অবস্থা দেখুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onNavigate('official-products');
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  আরও পণ্য দেখুন
                </button>
              </div>
            </div>
          ) : cartLines.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 text-blue-300 mx-auto" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900">
                  DFH নিজস্ব বাজারের কার্ট খালি রয়েছে
                </h2>
                <p className="text-xs text-slate-600">
                  এই কার্টটি সাধারণ সেলার মার্কেটপ্লেস থেকে সম্পূর্ণ আলাদা। পছন্দের DFH পণ্য কার্টে যোগ করুন।
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('official-products')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                DFH পণ্য ব্রাউজ করুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Cart Items */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-900">
                    অফিসিয়াল কার্ট তালিকা ({toBanglaDigits(officialCartCount)}টি আইটেম)
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('official-products')}
                    className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    + আরও পণ্য যোগ করুন
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {cartLines.map((line) => (
                    <div
                      key={line.productId}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                          <ProductImage
                            src={line.product.image}
                            alt={line.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-bold text-slate-900">{line.product.name}</p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            একক মূল্য: {formatBDT(line.product.price)} / {line.product.unit}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            সর্বোচ্চ স্টক: {toBanglaDigits(line.product.stock)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="inline-flex items-center border border-slate-300 rounded-lg">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(line.productId, line.quantity - 1)}
                            aria-label="সংখ্যা কমান"
                            className="p-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold tabular-nums">
                            {toBanglaDigits(line.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateCartQty(
                                line.productId,
                                Math.min(line.product.stock, line.quantity + 1)
                              )
                            }
                            aria-label="সংখ্যা বাড়ান"
                            className="p-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-sm font-bold text-blue-800 tabular-nums min-w-[76px] text-right">
                          {formatBDT(line.lineTotal)}
                        </p>

                        <button
                          type="button"
                          onClick={() => onRemoveCartItem(line.productId)}
                          aria-label="কার্ট থেকে সরান"
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Delivery Address & Checkout */}
              <form
                onSubmit={handleCheckoutSubmit}
                className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <h2 className="text-base font-bold text-slate-900">
                  ডেলিভারি ঠিকানা ও অর্ডার নিশ্চিতকরণ
                </h2>

                {checkoutError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {checkoutError}
                  </p>
                )}

                <div className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">প্রাপকের নাম *</span>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="আপনার নাম বা প্রতিষ্ঠানের নাম"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর *</span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">জেলা *</span>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        {ALL_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">বিস্তারিত ডেলিভারি ঠিকানা *</span>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="দোকান/বাসা নম্বর, রোড, বাজার বা এলাকার নাম"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">অতিরিক্ত নির্দেশনা (ঐচ্ছিক)</span>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="যেমন: সকাল ১০টার পর ডেলিভারি দেবেন"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </label>

                  <div className="space-y-2 pt-1">
                    <span className="block text-xs font-semibold text-slate-700">পেমেন্ট পদ্ধতি</span>
                    {PAYMENT_OPTIONS.map((opt) => {
                      const codDisabled =
                        opt.id === 'ক্যাশ অন ডেলিভারি (COD)' && !settings.codEnabled;
                      const selected = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={codDisabled}
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            codDisabled
                              ? 'opacity-50 cursor-not-allowed border-slate-200 bg-slate-50'
                              : selected
                              ? 'border-blue-700 bg-blue-50 text-blue-950 cursor-pointer'
                              : 'border-slate-200 hover:bg-slate-50 cursor-pointer'
                          }`}
                        >
                          <p className="text-xs font-bold">
                            {t(opt.labelBn, opt.labelEn)}
                            {codDisabled ? ' (সাময়িক বন্ধ)' : ''}
                          </p>
                          <p className="text-[11px] text-slate-600 mt-0.5">{opt.noteBn}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">পণ্যের উপমোট</span>
                    <span className="font-semibold tabular-nums">{formatBDT(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">DFH সরাসরি ডেলিভারি চার্জ</span>
                    <span className="font-semibold tabular-nums">
                      {deliveryFee === 0 ? 'ফ্রি' : formatBDT(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                    <span>সর্বমোট মূল্য</span>
                    <span className="text-blue-800 tabular-nums">{formatBDT(cartTotal)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={checkoutSubmitting}
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-xl cursor-pointer"
                >
                  {checkoutSubmitting ? 'অর্ডার প্রসেস হচ্ছে...' : 'DFH অফিসিয়াল অর্ডার নিশ্চিত করুন'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 6. Official Purchase History & Order Tracking */}
      {currentPage === 'official-orders' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                DFH নিজস্ব বাজার — ক্রয় ইতিহাস ({toBanglaDigits(orders.length)})
              </h2>
              <p className="text-xs text-slate-600">
                আপনার সকল DFH অফিসিয়াল পণ্যের অর্ডার ও ডেলিভারির সর্বশেষ অবস্থা
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('official-products')}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              নতুন পণ্য অর্ডার করুন
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
              <Truck className="w-9 h-9 text-blue-300 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-800">
                আপনি এখনো DFH নিজস্ব বাজার থেকে কোনো অর্ডার করেননি
              </p>
              <button
                type="button"
                onClick={() => onNavigate('official-products')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg cursor-pointer"
              >
                অফিসিয়াল পণ্য দেখুন
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const activeIdx = ORDER_STEPS.indexOf(order.status);
                const canCancel =
                  order.status !== 'ডেলিভারি সম্পন্ন' && order.status !== 'বাতিল';

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-slate-900">
                          <span className="font-mono text-blue-800">{order.id}</span>
                          <span className="text-xs font-normal text-slate-500 ml-2">
                            · {formatBanglaDate(order.createdAt)}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600">
                          {order.customerName} ({order.phone}) · {order.address}, {order.district}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-bold ${
                            order.status === 'বাতিল' ? 'text-red-700' : 'text-blue-700'
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className="text-base font-bold text-slate-900 tabular-nums">
                          {formatBDT(order.totalAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div
                          key={`${order.id}-${item.productId}`}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-10 h-10 rounded border border-slate-200 overflow-hidden shrink-0">
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="font-medium text-slate-900 truncate">
                              {item.name} × {toBanglaDigits(item.quantity)} {item.unit}
                            </span>
                          </div>
                          <span className="font-semibold text-slate-700 tabular-nums shrink-0">
                            {formatBDT(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.status !== 'বাতিল' && (
                      <div className="grid grid-cols-4 gap-2 pt-2">
                        {ORDER_STEPS.map((step, idx) => {
                          const done = activeIdx >= idx;
                          return (
                            <div key={step} className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  done ? 'bg-blue-700' : 'bg-slate-200'
                                }`}
                              />
                              <p
                                className={`text-[11px] font-medium ${
                                  done ? 'text-blue-800 font-semibold' : 'text-slate-400'
                                }`}
                              >
                                {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                      <p className="text-slate-600">
                        পেমেন্ট: <strong>{order.paymentMethod}</strong> ({order.paymentStatus})
                        {order.trackingNote ? ` · ${order.trackingNote}` : ''}
                      </p>

                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => void onCancelOrder(order.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                        >
                          অর্ডার বাতিল করুন
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 7. Official Admin Control Page */}
      {currentPage === 'official-admin' && (
        <OfficialAdminSection
          adminToken={adminToken}
          onSetAdminToken={onSetAdminToken}
          onCatalogChanged={onCatalogChanged}
          onNotify={onNotify}
          onBackToOfficialHome={() => onNavigate('official-home')}
        />
      )}
    </div>
  );
};
