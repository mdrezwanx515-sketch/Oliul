import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Compass,
  Factory,
  Hotel,
  Info,
  MapPin,
  Navigation,
  Phone,
  Search,
  Store,
  Warehouse,
} from 'lucide-react';
import { ALL_DISTRICTS, DIVISIONS_WITH_DISTRICTS } from '../data/bdConfig';
import type { HotelListing, PageId, Shop, WarehouseListing } from '../types';
import { toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';

interface ShopMapDesignPageProps {
  shops: Shop[];
  hotels: HotelListing[];
  warehouses: WarehouseListing[];
  selectedShopId: string | null;
  onSelectShop: (shopId: string) => void;
  onOpenShopDetail: (shopId: string) => void;
  onNavigate: (page: PageId) => void;
}

const DIVISION_COORDS: Record<string, { lat: string; lng: string; xPct: number; yPct: number }> = {
  রংপুর: { lat: '25.7439° N', lng: '89.2752° E', xPct: 30, yPct: 18 },
  রাজশাহী: { lat: '24.3745° N', lng: '88.6042° E', xPct: 24, yPct: 38 },
  ময়মনসিংহ: { lat: '24.7471° N', lng: '90.4203° E', xPct: 50, yPct: 28 },
  সিলেট: { lat: '24.8949° N', lng: '91.8687° E', xPct: 76, yPct: 30 },
  ঢাকা: { lat: '23.8103° N', lng: '90.4125° E', xPct: 50, yPct: 50 },
  খুলনা: { lat: '22.8456° N', lng: '89.5403° E', xPct: 30, yPct: 68 },
  বরিশাল: { lat: '22.7010° N', lng: '90.3535° E', xPct: 52, yPct: 74 },
  চট্টগ্রাম: { lat: '22.3569° N', lng: '91.7832° E', xPct: 76, yPct: 68 },
};

const DIVISIONS = ['সব বিভাগ', ...Object.keys(DIVISIONS_WITH_DISTRICTS)];

export const ShopMapDesignPage: React.FC<ShopMapDesignPageProps> = ({
  shops,
  hotels,
  warehouses,
  selectedShopId,
  onSelectShop,
  onOpenShopDetail,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const [selectedDivision, setSelectedDivision] = useState('সব বিভাগ');
  const [searchQuery, setSearchQuery] = useState('');
  const [buyerDistrict, setBuyerDistrict] = useState('ঢাকা');

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shops.filter((s) => {
      if (selectedDivision !== 'সব বিভাগ' && s.division !== selectedDivision) return false;
      if (q) {
        const hay = `${s.name} ${s.area} ${s.district} ${s.address} ${s.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [shops, selectedDivision, searchQuery]);

  const activeShop = useMemo(() => {
    const bySelected = filteredShops.find((s) => s.id === selectedShopId);
    if (bySelected) return bySelected;
    const anySelected = shops.find((s) => s.id === selectedShopId);
    return filteredShops[0] ?? anySelected ?? shops[0] ?? null;
  }, [filteredShops, shops, selectedShopId]);

  const activeCoord = activeShop
    ? DIVISION_COORDS[activeShop.division] ?? DIVISION_COORDS['ঢাকা']
    : DIVISION_COORDS['ঢাকা'];

  const estimatedDistanceKm = useMemo(() => {
    if (!activeShop) return 0;
    if (activeShop.district === buyerDistrict) return 8;
    const activeDiv = Object.entries(DIVISIONS_WITH_DISTRICTS).find(([, list]) =>
      list.includes(buyerDistrict)
    )?.[0];
    if (activeDiv && activeDiv === activeShop.division) return 58;
    return 215;
  }, [activeShop, buyerDistrict]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{t('লোকেশন ও ম্যাপ প্রিভিউ কাঠামো', 'Location & Map Preview Design')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('Google Maps-এ দোকানের অবস্থান (পেজ ডিজাইন)', 'Shop Locations on Google Maps (UI Preview)')}
          </h1>
          <p className="text-sm text-slate-600 max-w-3xl">
            {t(
              'ভবিষ্যৎ Google Maps API সংযোগের জন্য প্রস্তুত লোকেশন প্রিভিউ, জেলা গ্রিড, ল্যান্ডমার্ক ও দূরত্ব হিসাবের পূর্ণাঙ্গ ডিজাইন।',
              'Structured location preview layout, Bangladesh division grid, landmark card and distance estimator ready for future Google Maps integration.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('shops')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
          >
            <Store className="w-4 h-4" aria-hidden="true" />
            <span>{t('দোকান তালিকা', 'Shop Directory')}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('factories')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <Factory className="w-4 h-4" aria-hidden="true" />
            <span>{t('কারখানা', 'Factories')}</span>
          </button>
        </div>
      </div>

      {/* Explicit Disabled API Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1 text-xs sm:text-sm text-blue-950">
          <p className="font-bold">
            {t(
              'Google Maps লাইভ API বর্তমানে বন্ধ রাখা হয়েছে (প্রিভিউ পেজ ডিজাইন)',
              'Google Maps Live API is currently disabled (UI Preview Mode)'
            )}
          </p>
          <p className="text-blue-800">
            {t(
              'আপনার নির্দেশনা অনুযায়ী এখন কোনো Google Maps SDK/API চালু করা হয়নি। এই পেজের ইন্টারঅ্যাক্টিভ লোকেশন গ্রিড ও পিন প্রিভিউ কাঠামো পরবর্তীতে সরাসরি ম্যাপ কী যুক্ত করার জন্য প্রস্তুত।',
              'Per your instruction, no Google Maps API or key is activated. This interactive location grid and pin preview layout is ready to connect when you enable Maps later.'
            )}
          </p>
        </div>
      </div>

      {/* Filters & Distance Estimator Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-4 relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('দোকান, এলাকা বা জেলার নাম লিখুন...', 'Search shop, area or district...')}
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label={t('বিভাগ নির্বাচন', 'Select division')}
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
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
            aria-label={t('ক্রেতার জেলা', 'Buyer district')}
            value={buyerDistrict}
            onChange={(e) => setBuyerDistrict(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            {ALL_DISTRICTS.map((dist) => (
              <option key={dist} value={dist}>
                {t(`আপনার অবস্থান: ${dist}`, `Your location: ${dist}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 flex items-center justify-between md:justify-center bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-xs">
          <span className="text-blue-800 font-medium">{t('আনুমানিক দূরত্ব', 'Est. distance')}:</span>
          <span className="font-bold text-blue-900 tabular-nums ml-1">
            {toBanglaDigits(estimatedDistanceKm)} {t('কিমি', 'km')}
          </span>
        </div>
      </div>

      {/* Main Split: Stylized Map Canvas + Shop Selector List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Stylized Interactive Map Preview Canvas */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="px-5 py-3.5 bg-blue-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
              <Compass className="w-4 h-4 text-blue-200" aria-hidden="true" />
              <span>
                {t('বাংলাদেশ বাণিজ্যিক লোকেশন ক্যানভাস (ম্যাপ প্রিভিউ)', 'Bangladesh Trade Location Canvas (Map UI)')}
              </span>
            </div>
            <span className="text-[11px] text-blue-200 font-mono">
              {activeCoord.lat}, {activeCoord.lng}
            </span>
          </div>

          {/* Interactive Division Map Grid */}
          <div className="relative h-[380px] sm:h-[430px] bg-slate-50 border-b border-slate-200 overflow-hidden p-4">
            {/* Subtle Coordinate Grid Lines */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />

            {/* Division Pins */}
            {Object.entries(DIVISION_COORDS).map(([divName, coord]) => {
              const divCount = shops.filter((s) => s.division === divName).length;
              const isSelectedDiv = activeShop?.division === divName;
              return (
                <button
                  key={divName}
                  type="button"
                  onClick={() => {
                    setSelectedDivision(divName);
                    const firstInDiv = shops.find((s) => s.division === divName);
                    if (firstInDiv) onSelectShop(firstInDiv.id);
                  }}
                  style={{ left: `${coord.xPct}%`, top: `${coord.yPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer shadow-sm ${
                    isSelectedDiv
                      ? 'bg-blue-700 text-white border-blue-800 scale-105 z-20'
                      : 'bg-white text-slate-800 border-slate-300 hover:border-blue-600 z-10'
                  }`}
                >
                  <span className="flex items-center gap-1.5 whitespace-nowrap">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{divName}</span>
                    <span className="tabular-nums opacity-80">({toBanglaDigits(divCount)})</span>
                  </span>
                </button>
              );
            })}

            {/* Floating Active Location Preview Card */}
            {activeShop && (
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md bg-white/95 backdrop-blur-sm border border-blue-200 rounded-xl p-4 shadow-lg z-30 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-blue-700">
                      {activeShop.businessType} · {activeShop.division} {t('বিভাগ', 'Division')}
                    </p>
                    <h2 className="text-base font-bold text-slate-900">{activeShop.name}</h2>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
                    {activeShop.dataSource === 'real' ? t('বাস্তব', 'Real') : t('ডেমো', 'Demo')}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {activeShop.address} ({activeShop.area}, {activeShop.district})
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                    {toBanglaDigits(activeShop.phone)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenShopDetail(activeShop.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                  >
                    <span>{t('দোকান প্রোফাইল দেখুন', 'View Shop Profile')}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Hub Summary Strip */}
          <div className="p-4 bg-white grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <Store className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-slate-900 tabular-nums">
                  {toBanglaDigits(shops.length)}টি {t('দোকান ও কারখানা', 'Shops & Factories')}
                </p>
                <p className="text-slate-500">{t('পিন ও ঠিকানাসহ প্রিভিউ', 'Pins & address preview')}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('hotels')}
              className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-500 text-left cursor-pointer"
            >
              <Hotel className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-slate-900 tabular-nums">
                  {toBanglaDigits(hotels.length)}টি {t('হোটেল ও রেস্তোরাঁ', 'Hotels & Restaurants')}
                </p>
                <p className="text-blue-700 font-medium">{t('তালিকা দেখুন →', 'View directory →')}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('warehouses')}
              className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-500 text-left cursor-pointer"
            >
              <Warehouse className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-slate-900 tabular-nums">
                  {toBanglaDigits(warehouses.length)}টি {t('গোডাউন ও ওয়্যারহাউস', 'Godowns & Warehouses')}
                </p>
                <p className="text-blue-700 font-medium">{t('তালিকা দেখুন →', 'View directory →')}</p>
              </div>
            </button>
          </div>
        </div>

        {/* Shop Selector Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {t('ম্যাপে অবস্থান নির্বাচন', 'Select Location Pin')}
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {toBanglaDigits(filteredShops.length)}টি {t('ঠিকানা পাওয়া গেছে', 'locations found')}
              </p>
            </div>
            <Navigation className="w-4 h-4 text-blue-700" aria-hidden="true" />
          </div>

          <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {filteredShops.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                {t('এই বিভাগে কোনো দোকান পাওয়া যায়নি।', 'No shops found in this division.')}
              </p>
            ) : (
              filteredShops.map((shop) => {
                const isSelected = activeShop?.id === shop.id;
                return (
                  <div
                    key={shop.id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectShop(shop.id)}
                      className="w-full text-left space-y-1 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-blue-700">{shop.businessType}</span>
                        <span className="text-slate-500">
                          {shop.district} · {shop.dataSource === 'real' ? t('বাস্তব', 'Real') : t('ডেমো', 'Demo')}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">{shop.name}</p>
                      <p className="text-xs text-slate-600 line-clamp-2">{shop.address}</p>
                    </button>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenShopDetail(shop.id)}
                        className="font-semibold text-blue-700 hover:underline cursor-pointer"
                      >
                        {t('বিস্তারিত প্রোফাইল →', 'Full Profile →')}
                      </button>
                      <span className="text-slate-500 tabular-nums">{toBanglaDigits(shop.phone)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <Building2 className="w-4 h-4" aria-hidden="true" />
            <span>{t('আপনার দোকানের ঠিকানা যোগ করুন', 'Add Your Shop Location')}</span>
          </button>
        </aside>
      </div>
    </div>
  );
};
