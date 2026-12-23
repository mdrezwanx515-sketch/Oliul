import React, { useEffect, useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, X } from 'lucide-react';
import { ALL_DISTRICTS } from '../data/bdConfig';
import type { DataSource, Product, ProductCategory, Shop } from '../types';
import { toBanglaDigits } from '../utils/format';
import { ProductCard } from './ProductCard';

interface NewProductPayload {
  name: string;
  shopName: string;
  category: Exclude<ProductCategory, 'সব পণ্য'>;
  district: string;
  unit: string;
  wholesalePrice: number;
  retailPrice: number;
  minWholesaleQty: number;
  description: string;
}

interface MarketplacePageProps {
  products: Product[];
  shops: Shop[];
  selectedShopFilterId: string | null;
  initialSearchQuery?: string;
  initialCategory?: ProductCategory;
  initialWholesaleOnly?: boolean;
  onClearShopFilter: () => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onAddProduct: (payload: NewProductPayload) => Promise<void>;
}

const CATEGORIES: ProductCategory[] = [
  'সব পণ্য',
  'বস্ত্র ও হ্যান্ডলুম',
  'কৃষি ও খাদ্য',
  'চামড়াজাত পণ্য',
  'প্যাকেজিং',
  'সিরামিক ও হোমওয়্যার',
];

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  products,
  shops,
  selectedShopFilterId,
  initialSearchQuery = '',
  initialCategory = 'সব পণ্য',
  initialWholesaleOnly = false,
  onClearShopFilter,
  onViewProduct,
  onAddToCart,
  onAddProduct,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>(initialCategory);
  const [wholesaleOnly, setWholesaleOnly] = useState(initialWholesaleOnly);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('সব জেলা');
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  useEffect(() => {
    setActiveCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setWholesaleOnly(initialWholesaleOnly);
  }, [initialWholesaleOnly]);

  // Add Product Form State
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] =
    useState<Exclude<ProductCategory, 'সব পণ্য'>>('বস্ত্র ও হ্যান্ডলুম');
  const [newDistrict, setNewDistrict] = useState('ঢাকা');
  const [newShopName, setNewShopName] = useState('');
  const [newUnit, setNewUnit] = useState('পিস / ইউনিট');
  const [newWholesalePrice, setNewWholesalePrice] = useState('1200');
  const [newRetailPrice, setNewRetailPrice] = useState('1500');
  const [newMinQty, setNewMinQty] = useState('5');
  const [newDescription, setNewDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeShop = useMemo(
    () => shops.find((s) => s.id === selectedShopFilterId) ?? null,
    [shops, selectedShopFilterId]
  );

  const realCount = useMemo(
    () => products.filter((p) => p.dataSource === 'real').length,
    [products]
  );
  const demoCount = useMemo(
    () => products.filter((p) => p.dataSource === 'demo').length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      if (sourceFilter !== 'all' && product.dataSource !== sourceFilter) {
        return false;
      }
      if (selectedShopFilterId && product.shopId !== selectedShopFilterId) {
        return false;
      }
      if (activeCategory !== 'সব পণ্য' && product.category !== activeCategory) {
        return false;
      }
      if (wholesaleOnly && product.minWholesaleQty < 3) {
        return false;
      }
      if (selectedDistrict !== 'সব জেলা' && product.district !== selectedDistrict) {
        return false;
      }
      if (query) {
        const hay =
          `${product.name} ${product.category} ${product.district} ${product.shopName} ${product.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.wholesalePrice - b.wholesalePrice);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.wholesalePrice - a.wholesalePrice);
    }
    return list;
  }, [
    products,
    sourceFilter,
    selectedShopFilterId,
    activeCategory,
    wholesaleOnly,
    selectedDistrict,
    searchQuery,
    sortBy,
  ]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('সব পণ্য');
    setWholesaleOnly(false);
    setSelectedDistrict('সব জেলা');
    setSourceFilter('all');
    setSortBy('default');
    onClearShopFilter();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const wholesale = Number(newWholesalePrice);
    const retail = Number(newRetailPrice);
    const minQty = Number(newMinQty);

    if (!newName.trim() || !newShopName.trim()) {
      setFormError('অনুগ্রহ করে পণ্যের নাম এবং দোকানের নাম লিখুন।');
      return;
    }
    if (Number.isNaN(wholesale) || wholesale <= 0 || Number.isNaN(retail) || retail <= 0) {
      setFormError('সঠিক পাইকারি ও খুচরা মূল্য প্রদান করুন।');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await onAddProduct({
        name: newName.trim(),
        shopName: newShopName.trim(),
        category: newCategory,
        district: newDistrict,
        unit: newUnit.trim() || 'ইউনিট',
        wholesalePrice: wholesale,
        retailPrice: Math.max(retail, wholesale),
        minWholesaleQty: Math.max(1, Number.isNaN(minQty) ? 5 : minQty),
        description: newDescription.trim(),
      });
      setNewName('');
      setNewShopName('');
      setNewDescription('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'পণ্য যুক্ত করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Add Product Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">পাইকারি ও খুচরা মার্কেটপ্লেস</h1>
          <p className="text-sm text-slate-600">
            সরাসরি উৎপাদক ও পাইকারি বিক্রেতাদের পণ্য দেখুন, তুলনা করুন এবং অর্ডার করুন
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{showAddForm ? 'ফর্ম বন্ধ করুন' : 'নতুন পণ্য যোগ করুন (বাস্তব)'}</span>
        </button>
      </div>

      {/* Merchant Product Add Drawer/Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateProduct}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                মার্কেটপ্লেসে নতুন পণ্য তালিকাভুক্ত করুন
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                এই পণ্যটি সরাসরি সার্ভার ডাটাবেসে বাস্তব তথ্য হিসেবে সংরক্ষিত হবে
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-500 hover:text-slate-900 p-1 cursor-pointer"
              aria-label="ফর্ম বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">পণ্যের নাম *</span>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="যেমন: সিরাজগঞ্জ সুতি লুঙ্গি (১০ পিস)"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">দোকান বা প্রতিষ্ঠানের নাম *</span>
              <input
                type="text"
                value={newShopName}
                onChange={(e) => setNewShopName(e.target.value)}
                placeholder="যেমন: যমুনা টেক্সটাইল হাউস"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">ক্যাটাগরি</span>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as Exclude<ProductCategory, 'সব পণ্য'>)
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {CATEGORIES.filter((c) => c !== 'সব পণ্য').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">জেলা</span>
              <select
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {ALL_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">পাইকারি দাম (৳)</span>
              <input
                type="number"
                min={1}
                value={newWholesalePrice}
                onChange={(e) => setNewWholesalePrice(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">খুচরা দাম (৳)</span>
              <input
                type="number"
                min={1}
                value={newRetailPrice}
                onChange={(e) => setNewRetailPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">বিক্রয় ইউনিট</span>
              <input
                type="text"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="যেমন: বান্ডিল / বস্তা / পিস"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">ন্যূনতম পাইকারি সংখ্যা</span>
              <input
                type="number"
                min={1}
                value={newMinQty}
                onChange={(e) => setNewMinQty(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5 sm:col-span-2 lg:col-span-1">
              <span className="text-xs font-semibold text-slate-700">সংক্ষিপ্ত বিবরণ</span>
              <input
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="পণ্যের মান ও ডেলিভারি তথ্য"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'সংরক্ষণ হচ্ছে...' : 'পণ্য প্রকাশ করুন'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Controls */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="পণ্য, দোকান বা জেলার নাম দিয়ে খুঁজুন..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="জেলা ফিল্টার"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="সব জেলা">সব জেলা</option>
              {ALL_DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="দাম অনুযায়ী সাজান"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="default">জনপ্রিয় অনুযায়ী</option>
              <option value="price-asc">কম থেকে বেশি দাম</option>
              <option value="price-desc">বেশি থেকে কম দাম</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setWholesaleOnly((prev) => !prev)}
              className={`w-full h-full px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                wholesaleOnly
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {wholesaleOnly ? 'পাইকারি ফিল্টার চালু' : 'শুধু পাইকারি'}
            </button>
          </div>
        </div>

        {/* Category Filter Tabs + Data Source Segmented Control */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-lg">
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-blue-800 font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex items-center gap-1 bg-slate-100 p-1.5 rounded-lg self-start lg:self-auto"
            role="group"
            aria-label="তথ্যের উৎস ফিল্টার"
          >
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                sourceFilter === 'all'
                  ? 'bg-white text-slate-900 font-semibold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              সব ({toBanglaDigits(products.length)})
            </button>
            <button
              type="button"
              onClick={() => setSourceFilter('real')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                sourceFilter === 'real'
                  ? 'bg-white text-blue-800 font-semibold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাস্তব ({toBanglaDigits(realCount)})
            </button>
            <button
              type="button"
              onClick={() => setSourceFilter('demo')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                sourceFilter === 'demo'
                  ? 'bg-white text-slate-900 font-semibold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ডেমো ({toBanglaDigits(demoCount)})
            </button>
          </div>
        </div>

        {/* Active Shop Filter Bar */}
        {activeShop && (
          <div className="flex items-center justify-between gap-4 bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-sm">
            <p className="text-blue-950 font-medium">
              দোকান অনুযায়ী ফিল্টার: <span className="font-bold">{activeShop.name}</span>
            </p>
            <button
              type="button"
              onClick={onClearShopFilter}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:underline whitespace-nowrap cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ফিল্টার সরান</span>
            </button>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <p className="tabular-nums">মোট {toBanglaDigits(filteredProducts.length)}টি পণ্য পাওয়া গেছে</p>
        {(searchQuery ||
          activeCategory !== 'সব পণ্য' ||
          wholesaleOnly ||
          selectedDistrict !== 'সব জেলা' ||
          sourceFilter !== 'all' ||
          selectedShopFilterId) && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>সব ফিল্টার রিসেট করুন</span>
          </button>
        )}
      </div>

      {/* Product Grid or Empty State */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewProduct={onViewProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <p className="text-base font-semibold text-slate-900">
            {activeShop
              ? `“${activeShop.name}”-এ এখনো কোনো পণ্য যুক্ত করা হয়নি`
              : sourceFilter === 'real'
              ? 'এখনো কোনো বাস্তব পণ্য মার্কেটপ্লেসে যুক্ত করা হয়নি'
              : 'আপনার খোঁজার সাথে মিলে এমন কোনো পণ্য পাওয়া যায়নি'}
          </p>
          <p className="text-sm text-slate-600">
            {activeShop
              ? 'আপনি চাইলে এখনই এই দোকানের জন্য নতুন পণ্য যোগ করতে পারেন অথবা সব পণ্য দেখতে পারেন।'
              : sourceFilter === 'real'
              ? '“নতুন পণ্য যোগ করুন (বাস্তব)” বাটনে ক্লিক করে আপনার প্রথম বাস্তব পণ্য যুক্ত করুন অথবা সব পণ্য দেখুন।'
              : 'অন্য ক্যাটাগরি বা জেলা নির্বাচন করে আবার চেষ্টা করুন।'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {activeShop && (
              <button
                type="button"
                onClick={() => {
                  setNewShopName(activeShop.name);
                  setNewDistrict(activeShop.district);
                  setShowAddForm(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>এই দোকানে পণ্য যোগ করুন</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleResetFilters}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                activeShop
                  ? 'text-slate-800 bg-slate-100 hover:bg-slate-200'
                  : 'text-white bg-blue-700 hover:bg-blue-800'
              }`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>সব পণ্য দেখুন</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
