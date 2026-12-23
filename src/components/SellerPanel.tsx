import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  Edit3,
  LayoutDashboard,
  Menu,
  Package,
  PlusCircle,
  Save,
  Users,
  X,
} from 'lucide-react';
import { ALL_DISTRICTS } from '../data/bdConfig';
import type {
  BusinessRegistration,
  Order,
  OrderStatus,
  PageId,
  Product,
  ProductCategory,
  Shop,
  UserProfile,
} from '../types';
import { api } from '../utils/api';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { BusinessRegistrationPage } from './BusinessRegistrationPage';

interface SellerPanelProps {
  currentPage: PageId;
  authToken: string | null;
  userProfile: UserProfile;
  registration: BusinessRegistration | null;
  onNavigate: (page: PageId) => void;
  onAddProduct: (payload: {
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
  }) => Promise<void>;
  onRegisterBusiness: (payload: {
    businessName: string;
    ownerName: string;
    phone: string;
    businessType: Shop['businessType'];
    category: Exclude<ProductCategory, 'সব পণ্য'>;
    division: string;
    district: string;
    address: string;
    tradeLicense: string;
  }) => Promise<void>;
  onNotify: (msg: string) => void;
  onViewProduct: (product: Product) => void;
  onProductUpdated?: (product: Product) => void;
}

const CATEGORIES: Exclude<ProductCategory, 'সব পণ্য'>[] = [
  'বস্ত্র ও হ্যান্ডলুম',
  'কৃষি ও খাদ্য',
  'চামড়াজাত পণ্য',
  'প্যাকেজিং',
  'সিরামিক ও হোমওয়্যার',
];

const SELLER_MENU: {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'seller-dashboard', label: 'বিক্রেতা ড্যাশবোর্ড', icon: LayoutDashboard },
  { id: 'seller-add-product', label: 'নতুন পণ্য যোগ', icon: PlusCircle },
  { id: 'seller-products', label: 'পণ্যের তালিকা', icon: Package },
  { id: 'seller-stock', label: 'স্টক ও ইনভেন্টরি', icon: Boxes },
  { id: 'seller-sales', label: 'বিক্রয় বিবরণী', icon: BarChart3 },
  { id: 'seller-orders', label: 'ক্রেতার অর্ডারসমূহ', icon: ClipboardList },
  { id: 'seller-customers', label: 'ক্রেতা প্রোফাইল', icon: Users },
  { id: 'seller-account', label: 'বিক্রেতা অ্যাকাউন্ট', icon: Building2 },
];

const ORDER_STATUSES: OrderStatus[] = [
  'নিশ্চিতকৃত',
  'প্রস্তুত হচ্ছে',
  'পাঠানো হয়েছে',
  'ডেলিভারি সম্পন্ন',
  'বাতিল',
];

export const SellerPanel: React.FC<SellerPanelProps> = ({
  currentPage,
  authToken,
  userProfile,
  registration,
  onNavigate,
  onAddProduct,
  onRegisterBusiness,
  onNotify,
  onViewProduct,
  onProductUpdated,
}) => {
  const [sellerProducts, setSellerProducts] = useState<Product[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Add Product Form State
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState(registration?.businessName ?? '');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'সব পণ্য'>>(
    registration?.category ?? 'বস্ত্র ও হ্যান্ডলুম'
  );
  const [district, setDistrict] = useState(registration?.district ?? userProfile.district ?? 'ঢাকা');
  const [unit, setUnit] = useState('পিস / ইউনিট');
  const [wholesalePrice, setWholesalePrice] = useState('1200');
  const [retailPrice, setRetailPrice] = useState('1500');
  const [minWholesaleQty, setMinWholesaleQty] = useState('5');
  const [stock, setStock] = useState('100');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Inline Stock Update edits
  const [stockEdits, setStockEdits] = useState<Record<string, string>>({});
  const [savingStockId, setSavingStockId] = useState<string | null>(null);

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editShopName, setEditShopName] = useState('');
  const [editCategory, setEditCategory] = useState<Exclude<ProductCategory, 'সব পণ্য'>>('বস্ত্র ও হ্যান্ডলুম');
  const [editDistrict, setEditDistrict] = useState('ঢাকা');
  const [editUnit, setEditUnit] = useState('');
  const [editWholesalePrice, setEditWholesalePrice] = useState('');
  const [editRetailPrice, setEditRetailPrice] = useState('');
  const [editMinWholesaleQty, setEditMinWholesaleQty] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    if (registration?.businessName) {
      setShopName((prev) => prev || registration.businessName);
    }
  }, [registration]);

  const loadSellerOverview = async () => {
    if (!authToken) return;
    setLoading(true);
    try {
      const data = await api.getSellerOverview(authToken);
      setSellerProducts(data.products);
      setSellerOrders(data.orders);
      const initialEdits: Record<string, string> = {};
      data.products.forEach((p) => {
        initialEdits[p.id] = String(p.stock);
      });
      setStockEdits(initialEdits);
    } catch {
      // Keep current list on transient error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSellerOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken, currentPage]);

  const totalRealSales = useMemo(
    () =>
      sellerOrders
        .filter((o) => o.status !== 'বাতিল')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [sellerOrders]
  );

  const totalInventoryUnits = useMemo(
    () => sellerProducts.reduce((sum, p) => sum + p.stock, 0),
    [sellerProducts]
  );

  const lowStockProducts = useMemo(
    () => sellerProducts.filter((p) => p.stock <= 15),
    [sellerProducts]
  );

  const customerProfiles = useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; district: string; ordersCount: number; totalSpent: number }
    >();
    sellerOrders.forEach((o) => {
      const key = o.phone || o.customerName;
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += o.status !== 'বাতিল' ? o.totalAmount : 0;
      } else {
        map.set(key, {
          name: o.customerName,
          phone: o.phone,
          district: o.district,
          ordersCount: 1,
          totalSpent: o.status !== 'বাতিল' ? o.totalAmount : 0,
        });
      }
    });
    return Array.from(map.values());
  }, [sellerOrders]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const wp = Number(wholesalePrice);
    const rp = Number(retailPrice);
    if (!name.trim() || !shopName.trim() || Number.isNaN(wp) || wp <= 0 || Number.isNaN(rp) || rp <= 0) {
      setFormError('পণ্যের নাম, দোকানের নাম এবং সঠিক মূল্য প্রদান করুন।');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await onAddProduct({
        name: name.trim(),
        shopName: shopName.trim(),
        category,
        district,
        unit: unit.trim() || 'ইউনিট',
        wholesalePrice: wp,
        retailPrice: Math.max(rp, wp),
        minWholesaleQty: Math.max(1, Number(minWholesaleQty) || 5),
        stock: Math.max(0, Number(stock) || 100),
        description: description.trim(),
      });
      setName('');
      setDescription('');
      await loadSellerOverview();
      onNavigate('seller-products');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'পণ্য যুক্ত করা যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStock = async (productId: string) => {
    if (!authToken) return;
    const nextVal = Number(stockEdits[productId]);
    if (!Number.isFinite(nextVal) || nextVal < 0) {
      onNotify('সঠিক স্টক সংখ্যা লিখুন');
      return;
    }
    setSavingStockId(productId);
    try {
      const { product } = await api.updateProductStock(authToken, productId, nextVal);
      setSellerProducts((prev) => prev.map((p) => (p.id === productId ? product : p)));
      onNotify(`“${product.name}”-এর স্টক ${toBanglaDigits(product.stock)} হালনাগাদ হয়েছে`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'স্টক হালনাগাদ করা যায়নি');
    } finally {
      setSavingStockId(null);
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!authToken) return;
    try {
      const { order } = await api.updateSellerOrderStatus(authToken, orderId, status);
      setSellerOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
      onNotify(`অর্ডার ${orderId}-এর অবস্থা “${status}” করা হয়েছে`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'অর্ডারের অবস্থা পরিবর্তন করা যায়নি');
    }
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setEditName(p.name);
    setEditShopName(p.shopName);
    setEditCategory(p.category);
    setEditDistrict(p.district);
    setEditUnit(p.unit);
    setEditWholesalePrice(String(p.wholesalePrice));
    setEditRetailPrice(String(p.retailPrice));
    setEditMinWholesaleQty(String(p.minWholesaleQty));
    setEditStock(String(p.stock));
    setEditDescription(p.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !editingProduct) return;
    const wp = Number(editWholesalePrice);
    const rp = Number(editRetailPrice);
    if (!editName.trim() || !editShopName.trim() || Number.isNaN(wp) || wp <= 0 || Number.isNaN(rp) || rp <= 0) {
      onNotify('সঠিক নাম ও মূল্য প্রদান করুন');
      return;
    }
    setEditSaving(true);
    try {
      const { product } = await api.updateProduct(authToken, editingProduct.id, {
        name: editName.trim(),
        shopName: editShopName.trim(),
        category: editCategory,
        district: editDistrict,
        unit: editUnit.trim() || 'ইউনিট',
        wholesalePrice: wp,
        retailPrice: Math.max(rp, wp),
        minWholesaleQty: Math.max(1, Number(editMinWholesaleQty) || 5),
        stock: Math.max(0, Number(editStock) || 0),
        description: editDescription.trim(),
      });
      setSellerProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
      setStockEdits((prev) => ({ ...prev, [product.id]: String(product.stock) }));
      onProductUpdated?.(product);
      onNotify(`“${product.name}” সফলভাবে সম্পাদনা ও হালনাগাদ হয়েছে`);
      setEditingProduct(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'পণ্য সম্পাদনা করা যায়নি');
    } finally {
      setEditSaving(false);
    }
  };

  const activeTitle =
    SELLER_MENU.find((m) => m.id === currentPage)?.label ?? 'বিক্রেতা ড্যাশবোর্ড';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Mobile Sidebar Toggle */}
        <div className="w-full lg:hidden flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3">
          <div>
            <p className="text-xs text-blue-700 font-semibold">বিক্রেতা প্যানেল</p>
            <p className="text-sm font-bold text-slate-900">{activeTitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>মেনু</span>
          </button>
        </div>

        {/* Left Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-4 space-y-4`}
        >
          <div className="pb-3 border-b border-slate-100 space-y-1">
            <p className="text-xs font-semibold text-blue-700">বিক্রেতা প্যানেল</p>
            <p className="text-sm font-bold text-slate-900 truncate">
              {registration?.businessName ?? userProfile.name}
            </p>
            <p className="text-xs text-slate-500">
              {registration ? 'নিবন্ধিত দোকান · বাস্তব' : 'দোকান নিবন্ধন বাকি'}
            </p>
          </div>

          <nav aria-label="বিক্রেতা মেনু" className="space-y-1">
            {SELLER_MENU.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-700 text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              ক্রেতা মার্কেটপ্লেসে ফিরুন
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {currentPage === 'seller-dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">বিক্রেতা ড্যাশবোর্ড</h1>
                  <p className="text-xs text-slate-600 mt-0.5">
                    এখানে শুধুমাত্র আপনার বাস্তব পণ্য, স্টক ও সার্ভার অর্ডারের হিসাব প্রদর্শিত হচ্ছে (কোনো ডেমো সংখ্যা মিশ্রিত নয়)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('seller-add-product')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>নতুন পণ্য যোগ করুন</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                  <p className="text-xs text-slate-500">মোট বাস্তব পণ্য</p>
                  <p className="text-2xl font-bold text-slate-900 tabular-nums">
                    {toBanglaDigits(sellerProducts.length)}টি
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                  <p className="text-xs text-slate-500">মোট স্টক ইউনিট</p>
                  <p className="text-2xl font-bold text-slate-900 tabular-nums">
                    {toBanglaDigits(totalInventoryUnits)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                  <p className="text-xs text-slate-500">ক্রেতার অর্ডার</p>
                  <p className="text-2xl font-bold text-slate-900 tabular-nums">
                    {toBanglaDigits(sellerOrders.length)}টি
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                  <p className="text-xs text-slate-500">মোট বাস্তব বিক্রয়</p>
                  <p className="text-2xl font-bold text-blue-700 tabular-nums">
                    {formatBDT(totalRealSales)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="text-base font-bold text-slate-900">দ্রুত কার্যক্রম</h2>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('seller-add-product')}
                      className="p-3 text-left bg-blue-50 hover:bg-blue-100 rounded-lg text-xs font-semibold text-blue-800 cursor-pointer"
                    >
                      + নতুন পণ্য যুক্ত করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('seller-stock')}
                      className="p-3 text-left bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      স্টক আপডেট করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('seller-orders')}
                      className="p-3 text-left bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      অর্ডার স্ট্যাটাস দেখুন
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('seller-account')}
                      className="p-3 text-left bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      দোকান প্রোফাইল / নিবন্ধন
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                  <h2 className="text-base font-bold text-slate-900">
                    কম স্টক সতর্কতা ({toBanglaDigits(lowStockProducts.length)})
                  </h2>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-xs text-slate-600">
                      বর্তমানে ১৫ ইউনিটের নিচে কোনো পণ্য নেই।
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100 text-xs">
                      {lowStockProducts.map((p) => (
                        <li key={p.id} className="py-2 flex items-center justify-between gap-2">
                          <span className="font-medium text-slate-900 truncate">{p.name}</span>
                          <span className="font-bold text-red-700 tabular-nums shrink-0">
                            বাকি {toBanglaDigits(p.stock)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentPage === 'seller-add-product' && (
            <form
              onSubmit={handleCreateProduct}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <div>
                <h1 className="text-xl font-bold text-slate-900">নতুন পাইকারি পণ্য যোগ করুন</h1>
                <p className="text-xs text-slate-600 mt-0.5">
                  যোগকৃত পণ্যটি আপনার স্টোরে সাথে সাথেই দেখা যাবে এবং অ্যাডমিন অনুমোদনের পর সকল ক্রেতার মার্কেটপ্লেসে প্রকাশিত হবে
                </p>
              </div>

              {formError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">পণ্যের নাম *</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: নরসিংদী সুতি গামছা বান্ডিল"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">দোকান বা কারখানার নাম *</span>
                  <input
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="আপনার দোকানের নাম"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">ক্যাটাগরি</span>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Exclude<ProductCategory, 'সব পণ্য'>)
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">জেলা</span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {ALL_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">পাইকারি দাম (৳)</span>
                  <input
                    type="number"
                    min={1}
                    value={wholesalePrice}
                    onChange={(e) => setWholesalePrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">খুচরা দাম (৳)</span>
                  <input
                    type="number"
                    min={1}
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">ন্যূনতম পাইকারি সংখ্যা</span>
                  <input
                    type="number"
                    min={1}
                    value={minWholesaleQty}
                    onChange={(e) => setMinWholesaleQty(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">প্রাথমিক স্টক সংখ্যা</span>
                  <input
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">ইউনিট</span>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">পণ্যের বিবরণ</span>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="মান ও ডেলিভারি তথ্য"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {submitting ? 'সংরক্ষণ হচ্ছে...' : 'বাস্তব পণ্য যুক্ত করুন'}
              </button>
            </form>
          )}

          {currentPage === 'seller-products' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-bold text-slate-900">
                  আমার পণ্যের তালিকা ({toBanglaDigits(sellerProducts.length)})
                </h1>
                <button
                  type="button"
                  onClick={() => onNavigate('seller-add-product')}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  + নতুন পণ্য
                </button>
              </div>

              {loading ? (
                <p className="text-sm text-slate-500">লোড হচ্ছে...</p>
              ) : sellerProducts.length === 0 ? (
                <p className="text-sm text-slate-600 py-6 text-center">
                  আপনি এখনো কোনো পণ্য যোগ করেননি।
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                      <tr>
                        <th className="py-2.5 pr-4">পণ্য</th>
                        <th className="py-2.5 pr-4">ক্যাটাগরি</th>
                        <th className="py-2.5 pr-4">পাইকারি / খুচরা</th>
                        <th className="py-2.5 pr-4">স্টক</th>
                        <th className="py-2.5 pr-4">অনুমোদন</th>
                        <th className="py-2.5">কার্যক্রম</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sellerProducts.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 pr-4 font-semibold text-slate-900">{p.name}</td>
                          <td className="py-3 pr-4 text-xs text-slate-600">{p.category}</td>
                          <td className="py-3 pr-4 tabular-nums text-xs">
                            {formatBDT(p.wholesalePrice)} / {formatBDT(p.retailPrice)}
                          </td>
                          <td className="py-3 pr-4 tabular-nums font-semibold">
                            {toBanglaDigits(p.stock)}
                          </td>
                          <td className="py-3 pr-4 text-xs font-semibold text-blue-700">
                            {p.approvalStatus ?? 'অপেক্ষমাণ'}
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => onViewProduct(p)}
                                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                              >
                                দেখুন
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>সম্পাদনা</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {editingProduct && (
                <div
                  className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
                  role="dialog"
                  aria-modal="true"
                  aria-label="পণ্য সম্পাদনা"
                >
                  <form
                    onSubmit={handleSaveEdit}
                    className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h2 className="text-lg font-bold text-slate-900">পণ্য সম্পাদনা করুন</h2>
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                        aria-label="বন্ধ করুন"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">পণ্যের নাম *</span>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">দোকানের নাম *</span>
                        <input
                          type="text"
                          value={editShopName}
                          onChange={(e) => setEditShopName(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">ক্যাটাগরি</span>
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value as Exclude<ProductCategory, 'সব পণ্য'>)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">জেলা</span>
                        <select
                          value={editDistrict}
                          onChange={(e) => setEditDistrict(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          {ALL_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">পাইকারি দাম (৳)</span>
                        <input
                          type="number"
                          min={1}
                          value={editWholesalePrice}
                          onChange={(e) => setEditWholesalePrice(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">খুচরা দাম (৳)</span>
                        <input
                          type="number"
                          min={1}
                          value={editRetailPrice}
                          onChange={(e) => setEditRetailPrice(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">ন্যূনতম পাইকারি সংখ্যা</span>
                        <input
                          type="number"
                          min={1}
                          value={editMinWholesaleQty}
                          onChange={(e) => setEditMinWholesaleQty(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">স্টক সংখ্যা</span>
                        <input
                          type="number"
                          min={0}
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">ইউনিট</span>
                        <input
                          type="text"
                          value={editUnit}
                          onChange={(e) => setEditUnit(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">বিবরণ</span>
                        <input
                          type="text"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={editSaving}
                        className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
                      >
                        {editSaving ? 'সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {currentPage === 'seller-stock' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900">স্টক / ইনভেন্টরি ও স্টক আপডেট</h1>
                <p className="text-xs text-slate-600 mt-0.5">
                  প্রতিটি বাস্তব পণ্যের বর্তমান স্টক সরাসরি এখান থেকে হালনাগাদ করুন
                </p>
              </div>

              {sellerProducts.length === 0 ? (
                <p className="text-sm text-slate-600 py-6 text-center">
                  স্টক পরিচালনার জন্য আগে একটি পণ্য যুক্ত করুন।
                </p>
              ) : (
                <div className="space-y-3">
                  {sellerProducts.map((p) => (
                    <div
                      key={p.id}
                      className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">
                          {p.category} · বর্তমান স্টক: {toBanglaDigits(p.stock)} {p.unit}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          value={stockEdits[p.id] ?? String(p.stock)}
                          onChange={(e) =>
                            setStockEdits((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          aria-label={`${p.name} স্টক সংখ্যা`}
                          className="w-28 px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                        <button
                          type="button"
                          disabled={savingStockId === p.id}
                          onClick={() => void handleUpdateStock(p.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{savingStockId === p.id ? 'সংরক্ষণ...' : 'আপডেট'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentPage === 'seller-sales' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900">বিক্রয় বিবরণী (Sales Details)</h1>
                <p className="text-xs text-slate-600 mt-0.5">
                  সার্ভার ডাটাবেসে সংরক্ষিত বাস্তব অর্ডারের আয় ও কমিশন হিসাব
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <p className="text-xs text-slate-500">মোট সক্রিয় অর্ডার</p>
                  <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                    {toBanglaDigits(sellerOrders.filter((o) => o.status !== 'বাতিল').length)}টি
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <p className="text-xs text-slate-500">মোট বিক্রয় মূল্য</p>
                  <p className="text-xl font-bold text-blue-700 tabular-nums mt-1">
                    {formatBDT(totalRealSales)}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <p className="text-xs text-slate-500">ডেলিভারি সম্পন্ন</p>
                  <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                    {toBanglaDigits(
                      sellerOrders.filter((o) => o.status === 'ডেলিভারি সম্পন্ন').length
                    )}
                    টি
                  </p>
                </div>
              </div>

              {sellerOrders.length === 0 ? (
                <p className="text-sm text-slate-600 py-4 text-center">
                  এখনো কোনো বিক্রয় লেনদেন রেকর্ড হয়নি।
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">অর্ডার আইডি</th>
                        <th className="py-2 pr-4">তারিখ</th>
                        <th className="py-2 pr-4">ক্রেতা</th>
                        <th className="py-2 pr-4">পেমেন্ট</th>
                        <th className="py-2">মোট মূল্য</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sellerOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-2.5 pr-4 font-mono text-xs font-bold">{o.id}</td>
                          <td className="py-2.5 pr-4 text-xs text-slate-600">
                            {formatBanglaDate(o.createdAt)}
                          </td>
                          <td className="py-2.5 pr-4 text-xs">{o.customerName}</td>
                          <td className="py-2.5 pr-4 text-xs">{o.paymentMethod}</td>
                          <td className="py-2.5 font-bold tabular-nums">{formatBDT(o.totalAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {currentPage === 'seller-orders' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">
                ক্রেতার অর্ডারসমূহ ({toBanglaDigits(sellerOrders.length)})
              </h1>

              {sellerOrders.length === 0 ? (
                <p className="text-sm text-slate-600 py-6 text-center">
                  এখনো কোনো ক্রেতার অর্ডার আসেনি।
                </p>
              ) : (
                <div className="space-y-3">
                  {sellerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-900">
                          <span className="font-mono">{o.id}</span> · {o.customerName} (
                          {toBanglaDigits(o.phone)})
                        </p>
                        <p className="text-xs text-slate-600">
                          {o.address}, {o.district} · মোট: {formatBDT(o.totalAmount)}
                        </p>
                      </div>

                      <select
                        aria-label={`অর্ডার ${o.id} স্ট্যাটাস`}
                        value={o.status}
                        onChange={(e) =>
                          void handleOrderStatusChange(o.id, e.target.value as OrderStatus)
                        }
                        className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentPage === 'seller-customers' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h1 className="text-xl font-bold text-slate-900">
                ক্রেতা প্রোফাইল ({toBanglaDigits(customerProfiles.length)})
              </h1>
              {customerProfiles.length === 0 ? (
                <p className="text-sm text-slate-600 py-6 text-center">
                  অর্ডার সম্পন্ন হলে ক্রেতাদের প্রোফাইল এখানে যুক্ত হবে।
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {customerProfiles.map((c) => (
                    <div
                      key={`${c.name}-${c.phone}`}
                      className="border border-slate-200 rounded-xl p-4 space-y-1.5"
                    >
                      <p className="text-sm font-bold text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        মোবাইল: {toBanglaDigits(c.phone)} · জেলা: {c.district}
                      </p>
                      <p className="text-xs font-semibold text-blue-700 tabular-nums">
                        মোট অর্ডার: {toBanglaDigits(c.ordersCount)}টি · মোট ক্রয়:{' '}
                        {formatBDT(c.totalSpent)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentPage === 'seller-account' && (
            <BusinessRegistrationPage
              registration={registration}
              onRegisterBusiness={onRegisterBusiness}
              onNavigate={onNavigate}
            />
          )}
        </div>
      </div>
    </div>
  );
};
