import React, { useMemo, useState } from 'react';
import {
  Award,
  Building2,
  Check,
  Copy,
  Factory,
  Hotel,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Utensils,
  Warehouse,
  X,
} from 'lucide-react';
import { DIVISIONS_WITH_DISTRICTS, HUB_IMAGES } from '../data/bdConfig';
import type {
  DataSource,
  HotelListing,
  PageId,
  Shop,
  WarehouseListing,
} from '../types';
import { formatBDT, toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';
import { ProductImage } from './ProductImage';

const DIVISIONS = ['সব বিভাগ', ...Object.keys(DIVISIONS_WITH_DISTRICTS)];

interface FactoriesPageProps {
  shops: Shop[];
  onOpenShopDetail: (shopId: string) => void;
  onOpenShopMap: (shopId: string) => void;
  onViewShopProducts: (shopId: string) => void;
  onNavigate: (page: PageId) => void;
}

export const FactoriesPage: React.FC<FactoriesPageProps> = ({
  shops,
  onOpenShopDetail,
  onOpenShopMap,
  onViewShopProducts,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('সব বিভাগ');
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');

  const manufacturers = useMemo(
    () => shops.filter((s) => s.businessType === 'উৎপাদক'),
    [shops]
  );

  const realCount = useMemo(
    () => manufacturers.filter((s) => s.dataSource === 'real').length,
    [manufacturers]
  );
  const demoCount = useMemo(
    () => manufacturers.filter((s) => s.dataSource === 'demo').length,
    [manufacturers]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return manufacturers.filter((shop) => {
      if (sourceFilter !== 'all' && shop.dataSource !== sourceFilter) return false;
      if (selectedDivision !== 'সব বিভাগ' && shop.division !== selectedDivision) return false;
      if (q) {
        const hay = `${shop.name} ${shop.category} ${shop.district} ${shop.area} ${shop.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [manufacturers, sourceFilter, selectedDivision, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <Factory className="w-4 h-4" aria-hidden="true" />
            <span>{t('সরাসরি কারখানা ও উৎপাদন কেন্দ্র', 'Direct Factories & Manufacturers')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('কারখানা ও উৎপাদক ডিরেক্টরি', 'Factories & Manufacturers Directory')}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            {t(
              'ইসলামপুর, সাভার, রূপগঞ্জ, বগুড়া ও দিনাজপুরসহ দেশের প্রধান শিল্পাঞ্চলের যাচাইকৃত কারখানা ও উৎপাদকদের উৎপাদন ক্ষমতা, সর্বনিম্ন অর্ডার (MOQ) এবং সরাসরি যোগাযোগ নম্বর দেখুন।',
              'Explore verified factories and manufacturers across Bangladesh with production capacity, MOQ, certifications, and direct contact.'
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t('কারখানা নিবন্ধন করুন', 'Register Your Factory')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shops')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              <span>{t('সব পাইকারি দোকান', 'All Wholesale Shops')}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 aspect-[16/9] lg:aspect-auto bg-slate-100 min-h-[220px]">
          <ProductImage
            src={HUB_IMAGES.factory}
            alt={t('বাংলাদেশের উৎপাদন কারখানা', 'Bangladesh manufacturing facility')}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('কারখানা, জেলা বা পণ্যের ধরন খুঁজুন...', 'Search factory, district or category...')}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>

          <select
            aria-label={t('বিভাগ', 'Division')}
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg self-start">
          {(['all', 'real', 'demo'] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                sourceFilter === src
                  ? 'bg-white text-blue-800 font-semibold shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              {src === 'all'
                ? `${t('সব', 'All')} (${toBanglaDigits(manufacturers.length)})`
                : src === 'real'
                ? `${t('বাস্তব', 'Real')} (${toBanglaDigits(realCount)})`
                : `${t('ডেমো', 'Demo')} (${toBanglaDigits(demoCount)})`}
            </button>
          ))}
        </div>
      </div>

      {/* Factory Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-bold text-slate-900">
            {sourceFilter === 'real'
              ? t('এখনো কোনো বাস্তব কারখানা নিবন্ধিত হয়নি', 'No real factories registered yet')
              : t('কোনো কারখানা পাওয়া যায়নি', 'No factories matched your filters')}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            {t('প্রথম কারখানা নিবন্ধন করুন', 'Register First Factory')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((shop) => (
            <article
              key={shop.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-blue-700">
                    {shop.category} · {shop.district}
                  </span>
                  <span
                    className={
                      shop.dataSource === 'real' ? 'font-semibold text-blue-700' : 'text-slate-500'
                    }
                  >
                    {shop.dataSource === 'real' ? t('বাস্তব নিবন্ধিত', 'Verified Real') : t('ডেমো নমুনা', 'Demo Sample')}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900">{shop.name}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{shop.description}</p>

                <dl className="divide-y divide-slate-100 text-xs pt-2 border-t border-slate-100">
                  <div className="py-2 flex justify-between gap-2">
                    <dt className="text-slate-500">{t('উৎপাদন ক্ষমতা', 'Capacity')}</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {shop.factoryCapacity ?? t('চাহিদা অনুযায়ী পাইকারি সরবরাহ', 'Bulk wholesale supply')}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between gap-2">
                    <dt className="text-slate-500">{t('সর্বনিম্ন অর্ডার (MOQ)', 'Minimum Order')}</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {shop.minFactoryOrder ?? t('আলোচনা সাপেক্ষে', 'Negotiable')}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between gap-2">
                    <dt className="text-slate-500 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                      <span>{t('মান সনদ', 'Certifications')}</span>
                    </dt>
                    <dd className="font-medium text-slate-800 text-right">
                      {shop.certifications ?? 'BSTI / BD Trade'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenShopDetail(shop.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  <Factory className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('প্রোফাইল', 'Profile')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onViewShopProducts(shop.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('পণ্য দেখুন', 'Products')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenShopMap(shop.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('ম্যাপ প্রিভিউ', 'Map UI')}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

interface HotelsPageProps {
  hotels: HotelListing[];
  onCreateHotel: (payload: {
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
  }) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

const HOTEL_TYPES: ('সব ধরন' | HotelListing['type'])[] = [
  'সব ধরন',
  'আবাসিক হোটেল',
  'রেস্তোরাঁ ও ডাইনিং',
  'ক্যাটারিং ও কনভেনশন',
];

export const HotelsPage: React.FC<HotelsPageProps> = ({ hotels, onCreateHotel, onNavigate }) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('সব বিভাগ');
  const [selectedType, setSelectedType] = useState<'সব ধরন' | HotelListing['type']>('সব ধরন');
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState<HotelListing['type']>('আবাসিক হোটেল');
  const [division, setDivision] = useState('ঢাকা');
  const [district, setDistrict] = useState('ঢাকা');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [priceRange, setPriceRange] = useState('৳ ১,৮০০ – ৳ ৪,৫০০ / রাত');
  const [capacityLabel, setCapacityLabel] = useState('৪০টি কক্ষ');
  const [facilities, setFacilities] = useState('ওয়াই-ফাই, পার্কিং, ২৪ ঘণ্টা নিরাপত্তা');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const realCount = hotels.filter((h) => h.dataSource === 'real').length;
  const demoCount = hotels.filter((h) => h.dataSource === 'demo').length;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hotels.filter((h) => {
      if (sourceFilter !== 'all' && h.dataSource !== sourceFilter) return false;
      if (selectedDivision !== 'সব বিভাগ' && h.division !== selectedDivision) return false;
      if (selectedType !== 'সব ধরন' && h.type !== selectedType) return false;
      if (q) {
        const hay = `${h.name} ${h.district} ${h.area} ${h.address} ${h.facilities}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [hotels, sourceFilter, selectedDivision, selectedType, searchQuery]);

  const handleCopy = (hotel: HotelListing) => {
    navigator.clipboard?.writeText(hotel.phone).catch(() => {});
    setCopiedId(hotel.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === hotel.id ? null : prev)), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setFormError(
        t('হোটেলের নাম, মোবাইল নম্বর এবং ঠিকানা দিন।', 'Please provide name, phone and address.')
      );
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await onCreateHotel({
        name: name.trim(),
        type,
        division,
        district,
        area: area.trim() || district,
        address: address.trim(),
        phone: phone.trim(),
        priceRange: priceRange.trim(),
        capacityLabel: capacityLabel.trim(),
        facilities: facilities.trim(),
        description: description.trim(),
      });
      setName('');
      setArea('');
      setAddress('');
      setPhone('');
      setDescription('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'যোগ করা যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  const availableDistricts = DIVISIONS_WITH_DISTRICTS[division] ?? ['ঢাকা'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <Hotel className="w-4 h-4" aria-hidden="true" />
            <span>{t('ব্যবসায়িক ভ্রমণ ও কর্পোরেট আতিথেয়তা', 'Business Stay & Hospitality')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('হোটেল ও রেস্তোরাঁ ডিরেক্টরি', 'Hotels & Restaurants')}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            {t(
              'পাইকারি ব্যবসার কাজে জেলা সফরে থাকা ব্যবসায়ীদের জন্য বাণিজ্যিক এলাকার কাছাকাছি আবাসিক হোটেল, রেস্তোরাঁ ও কর্পোরেট ক্যাটারিং সেবা খুঁজুন বা নিজের প্রতিষ্ঠান যোগ করুন।',
              'Find business-friendly hotels, restaurants and catering hubs near wholesale markets across Bangladesh, or list your own hospitality business.'
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>
                {showAddForm
                  ? t('ফর্ম বন্ধ করুন', 'Close Form')
                  : t('নতুন হোটেল/রেস্তোরাঁ যোগ করুন (বাস্তব)', 'Add Hotel/Restaurant (Real)')}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shop-map')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>{t('ম্যাপ প্রিভিউ', 'Map Preview')}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 aspect-[16/9] lg:aspect-auto bg-slate-100 min-h-[220px]">
          <ProductImage
            src={HUB_IMAGES.hotel}
            alt={t('ব্যবসায়িক হোটেল ও রেস্তোরাঁ', 'Business hotel & restaurant')}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Add Hotel Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-blue-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t('নতুন হোটেল বা রেস্তোরাঁ যুক্ত করুন', 'List a New Hotel or Restaurant')}
              </h2>
              <p className="text-xs text-slate-500">
                {t('সরাসরি সার্ভার ডাটাবেসে বাস্তব তথ্য হিসেবে সংরক্ষিত হবে', 'Saved as real data in the server database')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              aria-label={t('বন্ধ করুন', 'Close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('প্রতিষ্ঠানের নাম *', 'Business Name *')}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="যেমন: পদ্মা বিজনেস ইন"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('ধরন', 'Type')}</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as HotelListing['type'])}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="আবাসিক হোটেল">আবাসিক হোটেল</option>
                <option value="রেস্তোরাঁ ও ডাইনিং">রেস্তোরাঁ ও ডাইনিং</option>
                <option value="ক্যাটারিং ও কনভেনশন">ক্যাটারিং ও কনভেনশন</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('মোবাইল নম্বর *', 'Phone *')}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('বিভাগ', 'Division')}</span>
              <select
                value={division}
                onChange={(e) => {
                  const nextDiv = e.target.value;
                  setDivision(nextDiv);
                  const first = DIVISIONS_WITH_DISTRICTS[nextDiv]?.[0];
                  if (first) setDistrict(first);
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {Object.keys(DIVISIONS_WITH_DISTRICTS).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('জেলা', 'District')}</span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {availableDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('এলাকা / বাজার', 'Area')}</span>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="যেমন: মতিঝিল / আগ্রাবাদ"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('মূল্য পরিসর', 'Price Range')}</span>
              <input
                type="text"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('ধারণক্ষমতা', 'Capacity')}</span>
              <input
                type="text"
                value={capacityLabel}
                onChange={(e) => setCapacityLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('সুবিধাসমূহ', 'Facilities')}</span>
              <input
                type="text"
                value={facilities}
                onChange={(e) => setFacilities(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-semibold text-slate-700">{t('পূর্ণ ঠিকানা *', 'Full Address *')}</span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="রোড নম্বর, ভবন ও ল্যান্ডমার্ক"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('সংক্ষিপ্ত বিবরণ', 'Description')}</span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ব্যবসায়িক সুবিধা সম্পর্কে লিখুন"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
            >
              {t('বাতিল', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {submitting ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('তালিকায় যোগ করুন', 'Publish Listing')}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('হোটেল, এলাকা বা জেলা খুঁজুন...', 'Search hotel, area or district...')}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <select
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
          >
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as 'সব ধরন' | HotelListing['type'])}
            className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
          >
            {HOTEL_TYPES.map((tp) => (
              <option key={tp} value={tp}>
                {tp}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg self-start">
          {(['all', 'real', 'demo'] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                sourceFilter === src
                  ? 'bg-white text-blue-800 font-semibold shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              {src === 'all'
                ? `${t('সব', 'All')} (${toBanglaDigits(hotels.length)})`
                : src === 'real'
                ? `${t('বাস্তব', 'Real')} (${toBanglaDigits(realCount)})`
                : `${t('ডেমো', 'Demo')} (${toBanglaDigits(demoCount)})`}
            </button>
          ))}
        </div>
      </div>

      {/* Listings Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-600">
          {sourceFilter === 'real'
            ? t('এখনো কোনো বাস্তব হোটেল/রেস্তোরাঁ যুক্ত হয়নি।', 'No real hospitality listings added yet.')
            : t('কোনো হোটেল বা রেস্তোরাঁ পাওয়া যায়নি।', 'No matching hotels or restaurants found.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((hotel) => (
            <article
              key={hotel.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                    {hotel.type === 'রেস্তোরাঁ ও ডাইনিং' ? (
                      <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Hotel className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{hotel.type}</span>
                  </span>
                  <span className={hotel.dataSource === 'real' ? 'font-semibold text-blue-700' : 'text-slate-500'}>
                    {hotel.dataSource === 'real' ? t('বাস্তব', 'Real') : t('ডেমো', 'Demo')}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900">{hotel.name}</h2>
                <p className="text-xs text-slate-500">
                  {hotel.area}, {hotel.district} ({hotel.division})
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">{hotel.description}</p>

                <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-700">
                  <p>
                    <strong>{t('ভাড়া / খরচ:', 'Rates:')}</strong> {hotel.priceRange}
                  </p>
                  <p>
                    <strong>{t('ধারণক্ষমতা:', 'Capacity:')}</strong> {hotel.capacityLabel}
                  </p>
                  <p className="text-slate-500">{hotel.facilities}</p>
                  <p className="flex items-start gap-1.5 text-slate-600 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{hotel.address}</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={`tel:${hotel.phone.replace(/-/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{toBanglaDigits(hotel.phone)}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(hotel)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  {copiedId === hotel.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                      <span>{t('কপি হয়েছে', 'Copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('কপি', 'Copy')}</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

interface WarehousesPageProps {
  warehouses: WarehouseListing[];
  onCreateWarehouse: (payload: {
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
  }) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

const STORAGE_TYPES: ('সব ধরন' | WarehouseListing['storageType'])[] = [
  'সব ধরন',
  'শুকনো গুদাম',
  'কোল্ড স্টোরেজ',
  'কন্টেইনার ডিপো',
];

export const WarehousesPage: React.FC<WarehousesPageProps> = ({
  warehouses,
  onCreateWarehouse,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('সব বিভাগ');
  const [selectedType, setSelectedType] = useState<'সব ধরন' | WarehouseListing['storageType']>('সব ধরন');
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Warehouse Form
  const [name, setName] = useState('');
  const [storageType, setStorageType] = useState<WarehouseListing['storageType']>('শুকনো গুদাম');
  const [division, setDivision] = useState('ঢাকা');
  const [district, setDistrict] = useState('গাজীপুর');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [sizeSqFt, setSizeSqFt] = useState('8000');
  const [monthlyRent, setMonthlyRent] = useState('65000');
  const [availableSpaceLabel, setAvailableSpaceLabel] = useState('৪,০০০ বর্গফুট খালি');
  const [securityFeatures, setSecurityFeatures] = useState('সিসিটিভি, ২৪/৭ গার্ড, ফায়ার সেফটি');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const realCount = warehouses.filter((w) => w.dataSource === 'real').length;
  const demoCount = warehouses.filter((w) => w.dataSource === 'demo').length;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return warehouses.filter((w) => {
      if (sourceFilter !== 'all' && w.dataSource !== sourceFilter) return false;
      if (selectedDivision !== 'সব বিভাগ' && w.division !== selectedDivision) return false;
      if (selectedType !== 'সব ধরন' && w.storageType !== selectedType) return false;
      if (q) {
        const hay = `${w.name} ${w.district} ${w.area} ${w.address} ${w.securityFeatures}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [warehouses, sourceFilter, selectedDivision, selectedType, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setFormError(
        t('গোডাউনের নাম, মোবাইল নম্বর এবং ঠিকানা দিন।', 'Please provide warehouse name, phone and address.')
      );
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await onCreateWarehouse({
        name: name.trim(),
        storageType,
        division,
        district,
        area: area.trim() || district,
        address: address.trim(),
        phone: phone.trim(),
        sizeSqFt: Math.max(200, Number(sizeSqFt) || 3000),
        monthlyRent: Math.max(1000, Number(monthlyRent) || 30000),
        availableSpaceLabel: availableSpaceLabel.trim(),
        securityFeatures: securityFeatures.trim(),
        description: description.trim(),
      });
      setName('');
      setArea('');
      setAddress('');
      setPhone('');
      setDescription('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'গোডাউন যোগ করা যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  const availableDistricts = DIVISIONS_WITH_DISTRICTS[division] ?? ['ঢাকা'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <Warehouse className="w-4 h-4" aria-hidden="true" />
            <span>{t('পণ্য মজুত, কোল্ড স্টোরেজ ও লজিস্টিকস হাব', 'Storage, Cold Chain & Logistics Hubs')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('গোডাউন ও ওয়্যারহাউস ভাড়া', 'Godowns & Warehouses')}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            {t(
              'আপনার পাইকারি পণ্য নিরাপদে সংরক্ষণের জন্য গাজীপুর, নারায়ণগঞ্জ, চট্টগ্রাম ও বগুড়াসহ সারা দেশের শুকনো গুদাম, কোল্ড স্টোরেজ ও কন্টেইনার ডিপোর তথ্য দেখুন।',
              'Explore dry godowns, cold storage units, and container depots across Bangladesh with square footage, monthly rent, and security specs.'
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>
                {showAddForm
                  ? t('ফর্ম বন্ধ করুন', 'Close Form')
                  : t('নতুন গোডাউন যোগ করুন (বাস্তব)', 'Add Godown/Warehouse (Real)')}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('transport')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              <span>{t('ট্রাক পরিবহন বুকিং', 'Book Freight Transport')}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 aspect-[16/9] lg:aspect-auto bg-slate-100 min-h-[220px]">
          <ProductImage
            src={HUB_IMAGES.warehouse}
            alt={t('পাইকারি গোডাউন ও ওয়্যারহাউস', 'Wholesale godown & warehouse')}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Add Warehouse Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-blue-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t('নতুন গোডাউন বা ওয়্যারহাউস তালিকাভুক্ত করুন', 'List a New Godown or Warehouse')}
              </h2>
              <p className="text-xs text-slate-500">
                {t('সরাসরি সার্ভার ডাটাবেসে বাস্তব তথ্য হিসেবে সংরক্ষিত হবে', 'Saved directly as real listing in server database')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              aria-label={t('বন্ধ করুন', 'Close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('গোডাউনের নাম *', 'Warehouse Name *')}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="যেমন: মেঘনা লজিস্টিকস গুদাম"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('ধরন', 'Storage Type')}</span>
              <select
                value={storageType}
                onChange={(e) => setStorageType(e.target.value as WarehouseListing['storageType'])}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="শুকনো গুদাম">শুকনো গুদাম</option>
                <option value="কোল্ড স্টোরেজ">কোল্ড স্টোরেজ</option>
                <option value="কন্টেইনার ডিপো">কন্টেইনার ডিপো</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('যোগাযোগ নম্বর *', 'Phone *')}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('বিভাগ', 'Division')}</span>
              <select
                value={division}
                onChange={(e) => {
                  const nextDiv = e.target.value;
                  setDivision(nextDiv);
                  const first = DIVISIONS_WITH_DISTRICTS[nextDiv]?.[0];
                  if (first) setDistrict(first);
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {Object.keys(DIVISIONS_WITH_DISTRICTS).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('জেলা', 'District')}</span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {availableDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('এলাকা / শিল্পাঞ্চল', 'Area')}</span>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="যেমন: কোনাবাড়ী / ফতুল্লা"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('আয়তন (বর্গফুট)', 'Area (Sq. Ft)')}</span>
              <input
                type="number"
                min={100}
                value={sizeSqFt}
                onChange={(e) => setSizeSqFt(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('মাসিক ভাড়া (৳)', 'Monthly Rent (৳)')}</span>
              <input
                type="number"
                min={1000}
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('খালি জায়গা', 'Available Space')}</span>
              <input
                type="text"
                value={availableSpaceLabel}
                onChange={(e) => setAvailableSpaceLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-semibold text-slate-700">{t('পূর্ণ ঠিকানা *', 'Full Address *')}</span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="প্লট, সড়ক ও মহাসড়কের দূরত্ব"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('নিরাপত্তা ব্যবস্থা', 'Security Features')}</span>
              <input
                type="text"
                value={securityFeatures}
                onChange={(e) => setSecurityFeatures(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">{t('বিস্তারিত বিবরণ', 'Description')}</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ট্রাক আনলোডিং, ফর্কলিফট ও স্টোরেজ সুবিধা"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
            >
              {t('বাতিল', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {submitting ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('গোডাউন প্রকাশ করুন', 'Publish Warehouse')}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('গোডাউন, এলাকা বা জেলা খুঁজুন...', 'Search warehouse, area or district...')}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <select
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
          >
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={selectedType}
            onChange={(e) =>
              setSelectedType(e.target.value as 'সব ধরন' | WarehouseListing['storageType'])
            }
            className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
          >
            {STORAGE_TYPES.map((tp) => (
              <option key={tp} value={tp}>
                {tp}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg self-start">
          {(['all', 'real', 'demo'] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                sourceFilter === src
                  ? 'bg-white text-blue-800 font-semibold shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              {src === 'all'
                ? `${t('সব', 'All')} (${toBanglaDigits(warehouses.length)})`
                : src === 'real'
                ? `${t('বাস্তব', 'Real')} (${toBanglaDigits(realCount)})`
                : `${t('ডেমো', 'Demo')} (${toBanglaDigits(demoCount)})`}
            </button>
          ))}
        </div>
      </div>

      {/* Warehouses Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-600">
          {sourceFilter === 'real'
            ? t('এখনো কোনো বাস্তব গোডাউন যুক্ত হয়নি।', 'No real warehouses added yet.')
            : t('কোনো গোডাউন বা ওয়্যারহাউস পাওয়া যায়নি।', 'No matching warehouses found.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((wh) => (
            <article
              key={wh.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                    <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{wh.storageType}</span>
                  </span>
                  <span className={wh.dataSource === 'real' ? 'font-semibold text-blue-700' : 'text-slate-500'}>
                    {wh.dataSource === 'real' ? t('বাস্তব', 'Real') : t('ডেমো', 'Demo')}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900">{wh.name}</h2>
                <p className="text-xs text-slate-500">
                  {wh.area}, {wh.district} ({wh.division})
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">{wh.description}</p>

                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('মোট আয়তন', 'Total Size')}</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {toBanglaDigits(wh.sizeSqFt)} {t('বর্গফুট', 'sq ft')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('মাসিক ভাড়া', 'Monthly Rent')}</span>
                    <span className="font-bold text-blue-800 tabular-nums">
                      {formatBDT(wh.monthlyRent)}
                    </span>
                  </div>
                  <p className="text-blue-700 font-semibold">{wh.availableSpaceLabel}</p>
                  <p className="flex items-start gap-1.5 text-slate-600">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{wh.securityFeatures}</span>
                  </p>
                  <p className="flex items-start gap-1.5 text-slate-500">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{wh.address}</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={`tel:${wh.phone.replace(/-/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{toBanglaDigits(wh.phone)}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('shop-map')}
                  className="px-3 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                >
                  {t('ম্যাপ প্রিভিউ', 'Map UI')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
