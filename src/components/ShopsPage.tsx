import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Clock,
  Copy,
  Factory,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  RotateCcw,
  Search,
  Send,
  X,
} from 'lucide-react';
import { DIVISIONS_WITH_DISTRICTS } from '../data/bdConfig';
import type { DataSource, PageId, Shop, UserProfile } from '../types';
import { toBanglaDigits } from '../utils/format';

interface InquiryPayload {
  shopId: string;
  shopName: string;
  senderName: string;
  senderPhone: string;
  message: string;
}

interface ShopsPageProps {
  shops: Shop[];
  userProfile: UserProfile;
  highlightedShopId: string | null;
  onClearHighlight: () => void;
  onViewShopProducts: (shopId: string) => void;
  onOpenShopDetail: (shopId: string) => void;
  onSendInquiry: (payload: InquiryPayload) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

const DIVISIONS = ['সব বিভাগ', ...Object.keys(DIVISIONS_WITH_DISTRICTS)];
const BUSINESS_TYPES: ('সব ধরন' | Shop['businessType'])[] = [
  'সব ধরন',
  'পাইকারি',
  'উৎপাদক',
  'খুচরা ও পরিবেশক',
];

export const ShopsPage: React.FC<ShopsPageProps> = ({
  shops,
  userProfile,
  highlightedShopId,
  onClearHighlight,
  onViewShopProducts,
  onOpenShopDetail,
  onSendInquiry,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('সব বিভাগ');
  const [selectedType, setSelectedType] = useState<'সব ধরন' | Shop['businessType']>('সব ধরন');
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');
  const [copiedShopId, setCopiedShopId] = useState<string | null>(null);

  // Inquiry Modal State
  const [inquiryShop, setInquiryShop] = useState<Shop | null>(null);
  const [senderName, setSenderName] = useState(userProfile.name);
  const [senderPhone, setSenderPhone] = useState(userProfile.phone);
  const [message, setMessage] = useState('');
  const [inquiryError, setInquiryError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const realCount = useMemo(() => shops.filter((s) => s.dataSource === 'real').length, [shops]);
  const demoCount = useMemo(() => shops.filter((s) => s.dataSource === 'demo').length, [shops]);

  const filteredShops = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return shops.filter((shop) => {
      if (sourceFilter !== 'all' && shop.dataSource !== sourceFilter) return false;
      if (highlightedShopId && shop.id !== highlightedShopId) return false;
      if (selectedDivision !== 'সব বিভাগ' && shop.division !== selectedDivision) return false;
      if (selectedType !== 'সব ধরন' && shop.businessType !== selectedType) return false;
      if (query) {
        const hay =
          `${shop.name} ${shop.category} ${shop.district} ${shop.area} ${shop.address}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [shops, sourceFilter, highlightedShopId, selectedDivision, selectedType, searchQuery]);

  const handleCopyPhone = (shop: Shop) => {
    navigator.clipboard?.writeText(shop.phone).catch(() => {});
    setCopiedShopId(shop.id);
    window.setTimeout(() => {
      setCopiedShopId((current) => (current === shop.id ? null : current));
    }, 2000);
  };

  const handleOpenInquiry = (shop: Shop) => {
    setInquiryShop(shop);
    setSenderName(userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : '');
    setSenderPhone(userProfile.phone);
    setMessage('');
    setInquiryError('');
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryShop) return;
    if (!senderName.trim() || !senderPhone.trim() || !message.trim()) {
      setInquiryError('অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং বার্তা লিখুন।');
      return;
    }

    setSubmitting(true);
    setInquiryError('');
    try {
      await onSendInquiry({
        shopId: inquiryShop.id,
        shopName: inquiryShop.name,
        senderName: senderName.trim(),
        senderPhone: senderPhone.trim(),
        message: message.trim(),
      });
      setInquiryShop(null);
    } catch (err) {
      setInquiryError(err instanceof Error ? err.message : 'বার্তা পাঠাতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedDivision('সব বিভাগ');
    setSelectedType('সব ধরন');
    setSourceFilter('all');
    onClearHighlight();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">যাচাইকৃত দোকান ও কারখানা খুঁজুন</h1>
          <p className="text-sm text-slate-600">
            বিভাগ, জেলা ও ব্যবসার ধরন অনুযায়ী দেশের পাইকারি আড়ত ও উৎপাদকদের ঠিকানা ও নম্বর দেখুন
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('shop-map')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>ম্যাপ প্রিভিউ ডিজাইন</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>নিজের দোকান যুক্ত করুন</span>
          </button>
        </div>
      </div>

      {/* Directory Search & Filters (No Google Maps) */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="দোকানের নাম, এলাকা (যেমন: ইসলামপুর, খাতুনগঞ্জ) বা পণ্যের ধরন লিখুন..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="বিভাগ নির্বাচন"
              value={selectedDivision}
              onChange={(e) => setSelectedDivision(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              {DIVISIONS.map((div) => (
                <option key={div} value={div}>
                  {div}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="ব্যবসার ধরন"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as 'সব ধরন' | Shop['businessType'])}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Division quick filter tabs + Data source separation */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-lg">
            {DIVISIONS.map((div) => {
              const active = selectedDivision === div;
              return (
                <button
                  key={div}
                  type="button"
                  onClick={() => {
                    onClearHighlight();
                    setSelectedDivision(div);
                  }}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-blue-800 font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {div}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex items-center gap-1 bg-slate-100 p-1.5 rounded-lg self-start lg:self-auto"
            role="group"
            aria-label="দোকানের তথ্যের উৎস"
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
              সব ({toBanglaDigits(shops.length)})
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
              নিবন্ধিত বাস্তব ({toBanglaDigits(realCount)})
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

        {highlightedShopId && (
          <div className="flex items-center justify-between gap-4 bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-sm">
            <p className="text-blue-950 font-medium">নির্বাচিত একটি দোকানের তথ্য দেখানো হচ্ছে</p>
            <button
              type="button"
              onClick={onClearHighlight}
              className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
            >
              সব দোকান দেখুন
            </button>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <p className="tabular-nums">মোট {toBanglaDigits(filteredShops.length)}টি দোকান পাওয়া গেছে</p>
        {(searchQuery ||
          selectedDivision !== 'সব বিভাগ' ||
          selectedType !== 'সব ধরন' ||
          sourceFilter !== 'all' ||
          highlightedShopId) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ফিল্টার রিসেট করুন</span>
          </button>
        )}
      </div>

      {/* Shop Directory Grid */}
      {filteredShops.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredShops.map((shop) => (
            <article
              key={shop.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700">{shop.businessType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{shop.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {shop.area}, {shop.district}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      shop.dataSource === 'real' ? 'font-semibold text-blue-700' : 'text-slate-500'
                    }
                  >
                    {shop.dataSource === 'real' ? 'বাস্তব নিবন্ধিত' : 'ডেমো নমুনা'}
                  </span>
                </div>

                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => onOpenShopDetail(shop.id)}
                    className="text-left text-lg font-bold text-slate-900 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    {shop.name}
                  </button>
                  <p className="text-xs text-slate-500">
                    স্বত্বাধিকারী: {shop.owner} · প্রতিষ্ঠিত {shop.establishedYear}
                  </p>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{shop.description}</p>

                <div className="pt-2 space-y-2 text-sm text-slate-700 border-t border-slate-100">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{shop.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{shop.openingHours}</span>
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={`tel:${shop.phone.replace(/-/g, '')}`}
                      className="inline-flex items-center gap-2 font-semibold text-slate-900 hover:text-blue-700 tabular-nums"
                    >
                      <Phone className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>{toBanglaDigits(shop.phone)}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopyPhone(shop)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                    >
                      {copiedShopId === shop.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                          <span className="text-blue-700">কপি হয়েছে</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>নম্বর কপি</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenShopDetail(shop.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Factory className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>দোকান ও কারখানা</span>
                </button>

                <button
                  type="button"
                  onClick={() => onViewShopProducts(shop.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>পণ্য তালিকা</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenInquiry(shop)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>বার্তা</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <p className="text-base font-semibold text-slate-900">
            {sourceFilter === 'real'
              ? 'এখনো কোনো বাস্তব দোকান নিবন্ধিত হয়নি'
              : 'এই বিভাগ বা ক্যাটাগরিতে কোনো দোকান পাওয়া যায়নি'}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {sourceFilter === 'real' && (
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                ব্যবসা নিবন্ধন করুন
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>সব দোকান দেখুন</span>
            </button>
          </div>
        </div>
      )}

      {/* Inquiry Modal */}
      {inquiryShop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setInquiryShop(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">দোকানে বার্তা পাঠান</h3>
                <p className="text-xs text-slate-600 mt-0.5">{inquiryShop.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setInquiryShop(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inquiryError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {inquiryError}
              </p>
            )}

            <form onSubmit={handleSubmitInquiry} className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">আপনার নাম *</span>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">মোবাইল নম্বর *</span>
                <input
                  type="tel"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">আপনার বার্তা বা পণ্যের চাহিদা *</span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="কত পরিমাণ পণ্য প্রয়োজন, দাম ও ডেলিভারি সম্পর্কে জানতে লিখুন..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInquiryShop(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{submitting ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
