import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Lock,
  PackageCheck,
  PlusCircle,
  Power,
  Save,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { OFFICIAL_IMAGES } from '../data/bdConfig';
import type {
  OfficialCategory,
  OfficialOrder,
  OfficialOrderStatus,
  OfficialProduct,
} from '../types';
import { api } from '../utils/api';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';
import { ProductImage } from './ProductImage';

interface OfficialAdminSectionProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onCatalogChanged: () => void;
  onNotify: (msg: string) => void;
  onBackToOfficialHome?: () => void;
}

const OFFICIAL_CATEGORIES: Exclude<OfficialCategory, 'সব পণ্য'>[] = [
  'দোকান ও পিওএস সরঞ্জাম',
  'প্যাকেজিং ও কার্টন',
  'ডিজিটাল ওজন মেশিন',
  'নিরাপত্তা ও গুদাম সামগ্রী',
  'কর্পোরেট ও অফিস সরবরাহ',
];

const OFFICIAL_IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: 'পিওএস স্ক্যানার ও প্রিন্টার', url: OFFICIAL_IMAGES.posScanner },
  { label: 'শিপিং কার্টন ও টেপ', url: OFFICIAL_IMAGES.cartons },
  { label: 'ডিজিটাল ওজন স্কেল', url: OFFICIAL_IMAGES.digitalScale },
  { label: 'গোডাউন নিরাপত্তা কিট', url: OFFICIAL_IMAGES.safetyKit },
  { label: 'অফিস ও প্যাকেজিং প্যাক', url: OFFICIAL_IMAGES.packaging },
];

const ORDER_STATUSES: OfficialOrderStatus[] = [
  'নিশ্চিতকৃত',
  'প্রস্তুত হচ্ছে',
  'পাঠানো হয়েছে',
  'ডেলিভারি সম্পন্ন',
  'বাতিল',
];

export const OfficialAdminSection: React.FC<OfficialAdminSectionProps> = ({
  adminToken,
  onSetAdminToken,
  onCatalogChanged,
  onNotify,
  onBackToOfficialHome,
}) => {
  const { t } = useLanguage();
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<OfficialProduct[]>([]);
  const [orders, setOrders] = useState<OfficialOrder[]>([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    totalStockUnits: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  const [activeTab, setActiveTab] = useState<'products' | 'add' | 'orders'>('products');

  // Add Form State
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] =
    useState<Exclude<OfficialCategory, 'সব পণ্য'>>('দোকান ও পিওএস সরঞ্জাম');
  const [price, setPrice] = useState('1500');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [unit, setUnit] = useState('পিস');
  const [stock, setStock] = useState('25');
  const [image, setImage] = useState<string>(OFFICIAL_IMAGES.posScanner);
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [savingAdd, setSavingAdd] = useState(false);

  // Quick Inline Edits (Price & Stock)
  const [quickEdits, setQuickEdits] = useState<Record<string, { price: string; stock: string }>>({});
  const [savingRowId, setSavingRowId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Full Edit Modal
  const [editing, setEditing] = useState<OfficialProduct | null>(null);
  const [editName, setEditName] = useState('');
  const [editSku, setEditSku] = useState('');
  const [editCategory, setEditCategory] =
    useState<Exclude<OfficialCategory, 'সব পণ্য'>>('দোকান ও পিওএস সরঞ্জাম');
  const [editPrice, setEditPrice] = useState('');
  const [editComparePrice, setEditComparePrice] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editImage, setEditImage] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editActive, setEditActive] = useState(true);
  const [editFeatured, setEditFeatured] = useState(false);
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function checkStatus() {
      try {
        const res = await api.getAdminStatus();
        if (!cancelled) setConfigured(res.configured);
      } catch {
        // Ignore transient status error
      } finally {
        if (!cancelled) setStatusLoading(false);
      }
    }
    void checkStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadOverview = async (token: string) => {
    setLoading(true);
    try {
      const data = await api.getOfficialAdminOverview(token);
      setProducts(data.products);
      setOrders(data.orders);
      setStats(data.stats);
      const mapped: Record<string, { price: string; stock: string }> = {};
      for (const p of data.products) {
        mapped[p.id] = { price: String(p.price), stock: String(p.stock) };
      }
      setQuickEdits(mapped);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'অফিসিয়াল বাজার তথ্য লোড হয়নি');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      void loadOverview(adminToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().length < 6) {
      setAuthError('কমপক্ষে ৬ অক্ষরের DFH অ্যাডমিন পাসকোড দিন।');
      return;
    }
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = configured
        ? await api.loginAdmin(passcode.trim())
        : await api.setupAdmin(passcode.trim());
      onSetAdminToken(res.adminToken);
      setConfigured(true);
      setPasscode('');
      onNotify('DFH অফিসিয়াল অ্যাডমিন প্যানেলে প্রবেশ সফল হয়েছে');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'প্রবেশ করা যায়নি');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    if (!name.trim() || Number(price) < 1) {
      onNotify('পণ্যের নাম ও সঠিক বিক্রয় মূল্য লিখুন');
      return;
    }
    setSavingAdd(true);
    try {
      await api.createOfficialProduct(adminToken, {
        name: name.trim(),
        sku: sku.trim() || undefined,
        category,
        price: Number(price),
        compareAtPrice: Number(compareAtPrice) > Number(price) ? Number(compareAtPrice) : undefined,
        unit: unit.trim() || 'পিস',
        stock: Math.max(0, Number(stock) || 0),
        image: image.trim() || OFFICIAL_IMAGES.posScanner,
        description: description.trim() || 'DFH নিজস্ব মান-নিয়ন্ত্রিত পণ্য।',
        isActive,
        featured,
      });
      setName('');
      setSku('');
      setCompareAtPrice('');
      setDescription('');
      setActiveTab('products');
      await loadOverview(adminToken);
      onCatalogChanged();
      onNotify('DFH নিজস্ব বাজারে নতুন পণ্য যোগ হয়েছে');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'পণ্য যোগ করা যায়নি');
    } finally {
      setSavingAdd(false);
    }
  };

  const handleQuickSave = async (prod: OfficialProduct) => {
    if (!adminToken) return;
    const draft = quickEdits[prod.id];
    if (!draft) return;
    const nextPrice = Number(draft.price);
    const nextStock = Number(draft.stock);
    if (!Number.isFinite(nextPrice) || nextPrice < 1 || !Number.isFinite(nextStock) || nextStock < 0) {
      onNotify('সঠিক মূল্য ও স্টক সংখ্যা দিন');
      return;
    }
    setSavingRowId(prod.id);
    try {
      await api.updateOfficialProduct(adminToken, prod.id, {
        price: Math.round(nextPrice),
        stock: Math.round(nextStock),
      });
      await loadOverview(adminToken);
      onCatalogChanged();
      onNotify(`"${prod.name}"-এর দাম ও স্টক হালনাগাদ হয়েছে`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'আপডেট ব্যর্থ হয়েছে');
    } finally {
      setSavingRowId(null);
    }
  };

  const handleToggleActive = async (prod: OfficialProduct) => {
    if (!adminToken) return;
    setSavingRowId(prod.id);
    try {
      await api.updateOfficialProduct(adminToken, prod.id, {
        isActive: !prod.isActive,
      });
      await loadOverview(adminToken);
      onCatalogChanged();
      onNotify(!prod.isActive ? 'পণ্যটি বাজারে চালু করা হয়েছে' : 'পণ্যটি সাময়িকভাবে বন্ধ করা হয়েছে');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'অবস্থা পরিবর্তন করা যায়নি');
    } finally {
      setSavingRowId(null);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!adminToken) return;
    setSavingRowId(productId);
    try {
      await api.deleteOfficialProduct(adminToken, productId);
      setConfirmDeleteId(null);
      await loadOverview(adminToken);
      onCatalogChanged();
      onNotify('DFH অফিসিয়াল পণ্য স্থায়ীভাবে মুছে ফেলা হয়েছে');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'মুছে ফেলা যায়নি');
    } finally {
      setSavingRowId(null);
    }
  };

  const openEditModal = (prod: OfficialProduct) => {
    setEditing(prod);
    setEditName(prod.name);
    setEditSku(prod.sku);
    setEditCategory(prod.category);
    setEditPrice(String(prod.price));
    setEditComparePrice(prod.compareAtPrice ? String(prod.compareAtPrice) : '');
    setEditUnit(prod.unit);
    setEditStock(String(prod.stock));
    setEditImage(prod.image);
    setEditDesc(prod.description);
    setEditActive(prod.isActive);
    setEditFeatured(Boolean(prod.featured));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editing) return;
    if (!editName.trim() || Number(editPrice) < 1) {
      onNotify('পণ্যের নাম ও সঠিক মূল্য দিন');
      return;
    }
    setEditSaving(true);
    try {
      await api.updateOfficialProduct(adminToken, editing.id, {
        name: editName.trim(),
        sku: editSku.trim() || editing.sku,
        category: editCategory,
        price: Math.round(Number(editPrice)),
        compareAtPrice:
          Number(editComparePrice) > Number(editPrice) ? Math.round(Number(editComparePrice)) : 0,
        unit: editUnit.trim() || 'পিস',
        stock: Math.max(0, Math.round(Number(editStock) || 0)),
        image: editImage.trim() || editing.image,
        description: editDesc.trim(),
        isActive: editActive,
        featured: editFeatured,
      });
      setEditing(null);
      await loadOverview(adminToken);
      onCatalogChanged();
      onNotify('DFH পণ্যের তথ্য সফলভাবে আপডেট হয়েছে');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'সম্পাদনা ব্যর্থ হয়েছে');
    } finally {
      setEditSaving(false);
    }
  };

  if (!adminToken) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <form
          onSubmit={handleAuthSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {configured
                  ? t('DFH নিজস্ব বাজার অ্যাডমিন লগইন', 'DFH Official Admin Login')
                  : t('DFH অ্যাডমিন পাসকোড সেটআপ', 'Setup DFH Admin Passcode')}
              </h2>
              <p className="text-xs text-slate-600">
                {t(
                  'শুধুমাত্র অনুমোদিত DFH কর্তৃপক্ষ নিজস্ব পণ্য ও অর্ডার পরিচালনা করতে পারবেন',
                  'Only authorized DFH administrators can manage official inventory and orders'
                )}
              </p>
            </div>
          </div>

          {authError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {authError}
            </p>
          )}

          {statusLoading ? (
            <p className="text-xs text-slate-500">অ্যাডমিন স্ট্যাটাস যাচাই হচ্ছে...</p>
          ) : (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">অ্যাডমিন পাসকোড *</span>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={configured ? 'DFH অ্যাডমিন পাসকোড লিখুন' : 'নতুন পাসকোড (কমপক্ষে ৬ অক্ষর)'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={authSubmitting || statusLoading}
              className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {authSubmitting
                ? 'যাচাই হচ্ছে...'
                : configured
                ? 'অফিসিয়াল অ্যাডমিনে প্রবেশ করুন'
                : 'পাসকোড সেট করে প্রবেশ করুন'}
            </button>
            {onBackToOfficialHome && (
              <button
                type="button"
                onClick={onBackToOfficialHome}
                className="py-2.5 px-4 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                ফিরে যান
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {t('DFH নিজস্ব পণ্য বাজার — অ্যাডমিন নিয়ন্ত্রণ', 'DFH Official Marketplace Admin')}
            </h1>
            <p className="text-xs text-slate-600">
              {t(
                'নতুন DFH পণ্য যোগ, মূল্য-মজুত নিয়ন্ত্রণ, চালু/বন্ধ এবং অফিসিয়াল অর্ডার পরিচালনা করুন',
                'Add official products, control prices & stock, toggle visibility, and manage orders'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
              activeTab === 'products' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            পণ্য ও স্টক ({toBanglaDigits(products.length)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
              activeTab === 'add' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            + নতুন পণ্য যোগ
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
              activeTab === 'orders' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            অর্ডার ও বিক্রয় ({toBanglaDigits(orders.length)})
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">মোট অফিসিয়াল পণ্য</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {toBanglaDigits(stats.totalProducts)}টি
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">চালু (Active) পণ্য</p>
          <p className="text-2xl font-bold text-blue-700 tabular-nums mt-1">
            {toBanglaDigits(stats.activeProducts)}টি
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">মোট মজুত ইউনিট</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {toBanglaDigits(stats.totalStockUnits)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">মোট অফিসিয়াল অর্ডার</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {toBanglaDigits(stats.totalOrders)}টি
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 lg:col-span-1">
          <p className="text-xs text-slate-500">অফিসিয়াল বিক্রয় আয়</p>
          <p className="text-2xl font-bold text-blue-800 tabular-nums mt-1">
            {formatBDT(stats.totalRevenue)}
          </p>
        </div>
      </div>

      {/* Tab 1: Official Products List + Inline Price/Stock + Active Toggle + Edit/Delete */}
      {activeTab === 'products' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              DFH নিজস্ব পণ্যের তালিকা, মূল্য ও স্টক নিয়ন্ত্রণ
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('add')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>নতুন DFH পণ্য যোগ করুন</span>
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500 py-6 text-center">লোড হচ্ছে...</p>
          ) : products.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-slate-600">বর্তমানে কোনো DFH অফিসিয়াল পণ্য নেই।</p>
              <button
                type="button"
                onClick={() => setActiveTab('add')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg cursor-pointer"
              >
                প্রথম পণ্য যোগ করুন
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((p) => {
                const draft = quickEdits[p.id] ?? { price: String(p.price), stock: String(p.stock) };
                const isBusy = savingRowId === p.id;

                return (
                  <div
                    key={p.id}
                    className={`border rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                      p.isActive ? 'border-slate-200 bg-white' : 'border-slate-200 bg-slate-50 opacity-85'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                        <ProductImage src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-blue-700">{p.sku}</span>
                          <span aria-hidden="true">·</span>
                          <span>{p.category}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              p.isActive ? 'text-blue-700' : 'text-red-700'
                            }`}
                          >
                            {p.isActive ? 'চালু আছে' : 'বন্ধ আছে'}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                        <p className="text-xs text-slate-600">ইউনিট: {p.unit}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="space-y-0.5">
                        <span className="block text-[11px] text-slate-500">মূল্য (৳)</span>
                        <input
                          type="number"
                          min={1}
                          value={draft.price}
                          onChange={(e) =>
                            setQuickEdits((prev) => ({
                              ...prev,
                              [p.id]: { ...draft, price: e.target.value },
                            }))
                          }
                          aria-label={`${p.name} মূল্য`}
                          className="w-24 px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg tabular-nums bg-white"
                        />
                      </label>

                      <label className="space-y-0.5">
                        <span className="block text-[11px] text-slate-500">মজুত</span>
                        <input
                          type="number"
                          min={0}
                          value={draft.stock}
                          onChange={(e) =>
                            setQuickEdits((prev) => ({
                              ...prev,
                              [p.id]: { ...draft, stock: e.target.value },
                            }))
                          }
                          aria-label={`${p.name} স্টক`}
                          className="w-20 px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg tabular-nums bg-white"
                        />
                      </label>

                      <div className="flex items-center gap-1.5 pt-4">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleQuickSave(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
                          title="দাম ও স্টক সংরক্ষণ"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>আপডেট</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleActive(p)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                            p.isActive
                              ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                              : 'border-blue-600 text-blue-700 bg-blue-50 hover:bg-blue-100'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{p.isActive ? 'বন্ধ করুন' : 'চালু করুন'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => openEditModal(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>সম্পাদনা</span>
                        </button>

                        {confirmDeleteId === p.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDeleteProduct(p.id)}
                              className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                            >
                              নিশ্চিত মুছুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              বাতিল
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(p.id)}
                            aria-label={`${p.name} মুছুন`}
                            className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Add Official Product */}
      {activeTab === 'add' && (
        <form
          onSubmit={handleCreateProduct}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-blue-700" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">
              নতুন DFH নিজস্ব পণ্য যোগ করুন
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">পণ্যের নাম *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="যেমন: DFH বারকোড প্রিন্টার প্রো"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">পণ্য কোড (SKU)</span>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="যেমন: DFH-POS-08 (খালি রাখলে অটো হবে)"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">ক্যাটাগরি *</span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<OfficialCategory, 'সব পণ্য'>)
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {OFFICIAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">ইউনিট *</span>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="পিস / সেট / বান্ডিল / বক্স"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">বিক্রয় মূল্য (৳) *</span>
              <input
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">পূর্বের মূল্য / MRP (ঐচ্ছিক ৳)</span>
              <input
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="তুলনামূলক মূল্য"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">প্রাথমিক মজুত (Stock) *</span>
              <input
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">ছবির স্টুডিও প্রিসেট বেছে নিন</span>
              <select
                value={OFFICIAL_IMAGE_PRESETS.some((x) => x.url === image) ? image : ''}
                onChange={(e) => {
                  if (e.target.value) setImage(e.target.value);
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {OFFICIAL_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
                <option value="">কাস্টম ছবির লিংক ব্যবহার করুন</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <label className="sm:col-span-9 block space-y-1">
              <span className="text-xs font-semibold text-slate-700">পণ্যের ছবির URL বা পাথ</span>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://... অথবা স্টুডিও প্রিসেট"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <div className="sm:col-span-3 flex items-center gap-2">
              <div className="w-20 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                <ProductImage src={image} alt="প্রিভিউ" className="w-full h-full object-cover" />
              </div>
              <span className="text-xs text-slate-500">ছবির প্রিভিউ</span>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">পণ্যের বিস্তারিত বিবরণ *</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="পণ্যের মান, ব্যবহারবিধি ও ওয়ারেন্টি বিবরণ লিখুন"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </label>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-blue-700"
              />
              <span>এখনই বাজারে চালু (Active) রাখুন</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-blue-700"
              />
              <span>অফিসিয়াল হোম পেজে ফিচার্ড করুন</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              disabled={savingAdd}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {savingAdd ? 'সংরক্ষণ হচ্ছে...' : 'DFH অফিসিয়াল পণ্য প্রকাশ করুন'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              তালিকায় ফিরুন
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Official Orders & Sales */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              DFH নিজস্ব বাজারের অর্ডার ও বিক্রয় হিসাব ({toBanglaDigits(orders.length)})
            </h2>
            <span className="text-xs font-bold text-blue-800 tabular-nums">
              মোট আয়: {formatBDT(stats.totalRevenue)}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
              <p className="text-sm text-slate-600">
                DFH নিজস্ব পণ্য বাজারে এখনো কোনো অর্ডার আসেনি।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-sm font-bold text-slate-900">{o.id}</span>
                      <span className="text-xs text-slate-500 ml-2">
                        · {formatBanglaDate(o.createdAt)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`অর্ডার ${o.id} অবস্থা`}
                        value={o.status}
                        onChange={async (e) => {
                          try {
                            const res = await api.updateOfficialOrderStatus(adminToken, o.id, {
                              status: e.target.value as OfficialOrderStatus,
                            });
                            setOrders((prev) => prev.map((x) => (x.id === o.id ? res.order : x)));
                            onNotify('অর্ডার অবস্থা হালনাগাদ হয়েছে');
                          } catch (err) {
                            onNotify(err instanceof Error ? err.message : 'আপডেট ব্যর্থ হয়েছে');
                          }
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label={`অর্ডার ${o.id} পেমেন্ট অবস্থা`}
                        value={o.paymentStatus}
                        onChange={async (e) => {
                          try {
                            const res = await api.updateOfficialOrderStatus(adminToken, o.id, {
                              paymentStatus: e.target.value as OfficialOrder['paymentStatus'],
                            });
                            setOrders((prev) => prev.map((x) => (x.id === o.id ? res.order : x)));
                            onNotify('পেমেন্ট স্ট্যাটাস হালনাগাদ হয়েছে');
                          } catch (err) {
                            onNotify(err instanceof Error ? err.message : 'আপডেট ব্যর্থ হয়েছে');
                          }
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="অপেক্ষমাণ">পেমেন্ট: অপেক্ষমাণ</option>
                        <option value="সংগৃহীত">পেমেন্ট: সংগৃহীত</option>
                        <option value="অনলাইন গেটওয়ে অপেক্ষমাণ">অনলাইন গেটওয়ে অপেক্ষমাণ</option>
                      </select>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p>
                      <strong className="text-slate-900">{o.customerName}</strong> ({o.phone}) ·{' '}
                      {o.address}, {o.district}
                    </p>
                    <p>
                      পণ্য: {o.items.map((it) => `${it.name} (${it.quantity})`).join(', ')}
                    </p>
                    <p className="font-semibold text-blue-800 tabular-nums">
                      মোট: {formatBDT(o.totalAmount)} · মাধ্যম: {o.paymentMethod}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Official Product Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="DFH অফিসিয়াল পণ্য সম্পাদনা"
        >
          <form
            onSubmit={handleSaveEdit}
            className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-700" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-900">DFH অফিসিয়াল পণ্য সম্পাদনা</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="বন্ধ করুন"
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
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
                <span className="text-xs font-semibold text-slate-700">SKU</span>
                <input
                  type="text"
                  value={editSku}
                  onChange={(e) => setEditSku(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">ক্যাটাগরি</span>
                <select
                  value={editCategory}
                  onChange={(e) =>
                    setEditCategory(e.target.value as Exclude<OfficialCategory, 'সব পণ্য'>)
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {OFFICIAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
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
                <span className="text-xs font-semibold text-slate-700">বিক্রয় মূল্য (৳) *</span>
                <input
                  type="number"
                  min={1}
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">পূর্বের মূল্য (ঐচ্ছিক ৳)</span>
                <input
                  type="number"
                  min={0}
                  value={editComparePrice}
                  onChange={(e) => setEditComparePrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">মজুত (Stock)</span>
                <input
                  type="number"
                  min={0}
                  value={editStock}
                  onChange={(e) => setEditStock(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">ছবির URL / প্রিসেট</span>
                <input
                  type="text"
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">বিবরণ</span>
              <textarea
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>

            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editActive}
                  onChange={(e) => setEditActive(e.target.checked)}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>পণ্যটি চালু রাখুন</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                  className="w-4 h-4 accent-blue-700"
                />
                <span>হোম পেজে ফিচার্ড করুন</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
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
  );
};
