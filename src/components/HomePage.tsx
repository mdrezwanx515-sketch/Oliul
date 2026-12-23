import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardList,
  Factory,
  Hotel,
  Layers,
  MapPin,
  PackagePlus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  UserCheck,
  Warehouse,
} from 'lucide-react';
import { HERO_IMAGE } from '../data/bdConfig';
import type { PageId, Product, ProductCategory } from '../types';
import { toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';
import { ProductCard } from './ProductCard';
import { ProductImage } from './ProductImage';

interface HomePageProps {
  products: Product[];
  shopCount: number;
  officialProductCount?: number;
  hotelCount?: number;
  warehouseCount?: number;
  returnLoadCount?: number;
  onNavigate: (page: PageId) => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onSearchProducts: (query: string) => void;
  onSelectCategory: (category: ProductCategory, wholesaleOnly?: boolean) => void;
}

const HOME_CATEGORIES: Exclude<ProductCategory, 'সব পণ্য'>[] = [
  'বস্ত্র ও হ্যান্ডলুম',
  'কৃষি ও খাদ্য',
  'চামড়াজাত পণ্য',
  'প্যাকেজিং',
  'সিরামিক ও হোমওয়্যার',
];

export const HomePage: React.FC<HomePageProps> = ({
  products,
  shopCount,
  officialProductCount = 0,
  hotelCount = 0,
  warehouseCount = 0,
  returnLoadCount = 0,
  onNavigate,
  onViewProduct,
  onAddToCart,
  onSearchProducts,
  onSelectCategory,
}) => {
  const { t } = useLanguage();
  const [heroQuery, setHeroQuery] = useState('');
  const featuredProducts = products.slice(0, 6);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchProducts(heroQuery.trim());
  };

  const directoryHubs: {
    page: PageId;
    bn: string;
    en: string;
    subBn: string;
    subEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      page: 'official-home',
      bn: 'DFH নিজস্ব পণ্য বাজার',
      en: 'DFH Official Marketplace',
      subBn: `${toBanglaDigits(officialProductCount)}টি DFH সরাসরি পণ্য`,
      subEn: `${officialProductCount} direct DFH items`,
      icon: ShieldCheck,
    },
    {
      page: 'marketplace',
      bn: 'মার্কেটপ্লেস ও পণ্য',
      en: 'Marketplace & Trade',
      subBn: 'পাইকারি ও খুচরা কেনাবেচা',
      subEn: 'Wholesale & retail trading',
      icon: ShoppingBag,
    },
    {
      page: 'shops',
      bn: 'দোকান ও ব্যবসা খুঁজুন',
      en: 'Find Shops & Businesses',
      subBn: `${toBanglaDigits(shopCount)}+ যাচাইকৃত প্রতিষ্ঠান`,
      subEn: `${shopCount}+ verified listings`,
      icon: Store,
    },
    {
      page: 'shop-map',
      bn: 'Google Maps প্রিভিউ',
      en: 'Map Preview Design',
      subBn: 'দোকানের অবস্থান ও গ্রিড',
      subEn: 'Location pin layout UI',
      icon: MapPin,
    },
    {
      page: 'factories',
      bn: 'কারখানা ও উৎপাদক',
      en: 'Factories & Makers',
      subBn: 'MOQ ও উৎপাদন ক্ষমতা',
      subEn: 'MOQ & factory capacity',
      icon: Factory,
    },
    {
      page: 'hotels',
      bn: 'হোটেল ও রেস্তোরাঁ',
      en: 'Hotels & Restaurants',
      subBn: `${toBanglaDigits(hotelCount)}+ ব্যবসায়িক আবাসন`,
      subEn: `${hotelCount}+ business stays`,
      icon: Hotel,
    },
    {
      page: 'warehouses',
      bn: 'গোডাউন ও ওয়্যারহাউস',
      en: 'Godowns & Warehouses',
      subBn: `${toBanglaDigits(warehouseCount)}+ গুদাম ও কোল্ড স্টোরেজ`,
      subEn: `${warehouseCount}+ storage hubs`,
      icon: Warehouse,
    },
    {
      page: 'transport',
      bn: 'গাড়ি ভাড়া বুকিং',
      en: 'Vehicle Rental',
      subBn: '৬৪ জেলা ট্রাক ও পিকআপ',
      subEn: '64-district freight hire',
      icon: Truck,
    },
    {
      page: 'return-load',
      bn: 'ফিরতি গাড়ি খুঁজুন',
      en: 'Find Return Vehicle',
      subBn: `${toBanglaDigits(returnLoadCount)}+ সাশ্রয়ী ফিরতি ট্রিপ`,
      subEn: `${returnLoadCount}+ discounted return trips`,
      icon: RotateCcw,
    },
    {
      page: 'empty-vehicles',
      bn: 'খালি গাড়ির তালিকা',
      en: 'Empty Vehicles List',
      subBn: 'এলাকা ও ওজন অনুযায়ী খুঁজুন',
      subEn: 'Search by district & kg',
      icon: ClipboardList,
    },
    {
      page: 'driver-profiles',
      bn: 'মালিক ও ড্রাইভার',
      en: 'Owners & Drivers',
      subBn: 'যাচাইকৃত গাড়ি ও ড্রাইভার',
      subEn: 'Verified driver network',
      icon: UserCheck,
    },
    {
      page: 'seller-add-product',
      bn: 'পণ্য যোগ ও ব্যবস্থাপনা',
      en: 'Add & Manage Stock',
      subBn: 'যোগ, সম্পাদনা ও স্টক',
      subEn: 'Add, edit & inventory',
      icon: PackagePlus,
    },
    {
      page: 'seller-dashboard',
      bn: 'ব্যবসায়ী ড্যাশবোর্ড',
      en: 'Merchant Dashboard',
      subBn: 'বিক্রয়, অর্ডার ও প্রোফাইল',
      subEn: 'Sales, orders & profile',
      icon: Building2,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-8">
      <div className="mx-auto max-w-xl space-y-5 px-4 py-4">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-600">WELCOME TO</p>
            <h1 className="text-2xl font-extrabold text-slate-900">DFH <span className="text-blue-600">Business BD</span></h1>
            <p className="text-xs text-slate-500">আপনার ব্যবসার বিশ্বস্ত ঠিকানা</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
            <Store size={25} />
          </div>
        </header>

        <form onSubmit={handleHeroSearch} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <Search className="ml-2 text-slate-400" size={20} />
          <input value={heroQuery} onChange={(e) => setHeroQuery(e.target.value)} placeholder="পণ্য, দোকান, গাড়ি বা ব্যবসা খুঁজুন..." className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none" />
          <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white">খুঁজুন</button>
        </form>

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-5 text-white shadow-lg">
          <div className="relative z-10 max-w-[78%]">
            <p className="mb-2 text-xs font-bold tracking-wider text-blue-100">DFH BUSINESS BD</p>
            <h2 className="text-2xl font-extrabold leading-tight">এক জায়গায় সব ব্যবসার সমাধান</h2>
            <p className="mt-2 text-sm text-blue-50">পণ্য কিনুন, ব্যবসা খুঁজুন, সহজে অর্ডার দিন।</p>
            <button onClick={() => onNavigate('marketplace')} className="mt-4 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-700">এখনই শুরু করুন <ArrowRight className="ml-1 inline" size={16} /></button>
          </div>
          <ShoppingBag className="absolute -bottom-3 -right-2 text-white/20" size={132} />
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">সেবাসমূহ</h2>
            <span className="text-xs text-slate-500">আপনার প্রয়োজনীয় সবকিছু</span>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'অফিসিয়াল শপ', id: 'official-home', Icon: ShieldCheck, color: 'bg-blue-100 text-blue-700' },
              { label: 'মার্কেটপ্লেস', id: 'marketplace', Icon: ShoppingBag, color: 'bg-orange-100 text-orange-700' },
              { label: 'দোকান', id: 'shops', Icon: Store, color: 'bg-emerald-100 text-emerald-700' },
              { label: 'দোকান ম্যাপ', id: 'shop-map', Icon: MapPin, color: 'bg-rose-100 text-rose-700' },
              { label: 'কারখানা', id: 'factories', Icon: Factory, color: 'bg-violet-100 text-violet-700' },
              { label: 'হোটেল', id: 'hotels', Icon: Hotel, color: 'bg-amber-100 text-amber-700' },
              { label: 'গুদাম', id: 'warehouses', Icon: Warehouse, color: 'bg-cyan-100 text-cyan-700' },
              { label: 'পরিবহন', id: 'transport', Icon: Truck, color: 'bg-indigo-100 text-indigo-700' },
              { label: 'রিটার্ন লোড', id: 'return-load', Icon: RotateCcw, color: 'bg-lime-100 text-lime-700' },
              { label: 'খালি গাড়ি', id: 'empty-vehicles', Icon: Truck, color: 'bg-sky-100 text-sky-700' },
              { label: 'ড্রাইভার', id: 'driver-profiles', Icon: UserCheck, color: 'bg-pink-100 text-pink-700' },
              { label: 'পণ্য যোগ', id: 'seller-add-product', Icon: PackagePlus, color: 'bg-teal-100 text-teal-700' },
            ].map(({ label, id, Icon, color }) => (
              <button key={id} onClick={() => onNavigate(id as PageId)} className="flex flex-col items-center gap-2 rounded-2xl bg-white px-1 py-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}><Icon size={23} /></span>
                <span className="text-center text-[11px] font-semibold leading-tight text-slate-700">{label}</span>
              </button>
            ))}
          </div>
        </section>

        <button onClick={() => onNavigate('official-home')} className="flex w-full items-center justify-between overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 to-blue-900 p-4 text-left text-white shadow-md">
          <div>
            <p className="text-xs font-semibold text-blue-200">DFH OFFICIAL STORE</p>
            <h2 className="mt-1 text-xl font-extrabold">অফিসিয়াল পণ্য ও অফার</h2>
            <p className="mt-1 text-xs text-slate-300">বিশেষ ছাড়ে পছন্দের পণ্য অর্ডার করুন</p>
            <span className="mt-3 inline-flex items-center rounded-lg bg-white px-3 py-2 text-xs font-bold text-blue-800">শপে প্রবেশ করুন <ArrowRight className="ml-1" size={14} /></span>
          </div>
          <ShieldCheck size={68} className="shrink-0 text-blue-300" />
        </button>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">জনপ্রিয় পণ্য</h2>
            <button onClick={() => onNavigate('marketplace')} className="text-xs font-bold text-blue-600">সব পণ্য দেখুন <ArrowRight className="inline" size={14} /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {products.slice(0, 4).map((product, index) => (
              <div key={(product as any).id ?? index} className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                <div className="mb-3 flex h-24 items-center justify-center rounded-xl bg-slate-100 text-blue-500"><ShoppingBag size={34} /></div>
                <p className="text-sm font-bold text-slate-800">পণ্য {index + 1}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => onViewProduct(product)} className="flex-1 rounded-lg bg-blue-600 px-2 py-2 text-xs font-bold text-white">বিস্তারিত</button>
                  <button onClick={() => onAddToCart(product)} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">+</button>
                </div>
              </div>
            ))}
          </div>
          {products.length === 0 && <p className="rounded-2xl bg-white p-5 text-center text-sm text-slate-500">এখনো কোনো পণ্য যোগ করা হয়নি।</p>}
        </section>

        <section className="grid grid-cols-2 gap-3">
          <button onClick={() => onNavigate('seller-dashboard')} className="rounded-2xl bg-emerald-50 p-4 text-left">
            <PackagePlus className="mb-2 text-emerald-700" size={24} />
            <p className="font-bold text-slate-800">বিক্রেতা ড্যাশবোর্ড</p>
            <p className="mt-1 text-xs text-slate-500">পণ্য যোগ ও পরিচালনা</p>
          </button>
          <button onClick={() => onNavigate('shops')} className="rounded-2xl bg-violet-50 p-4 text-left">
            <Building2 className="mb-2 text-violet-700" size={24} />
            <p className="font-bold text-slate-800">ব্যবসা খুঁজুন</p>
            <p className="mt-1 text-xs text-slate-500">দোকান ও প্রতিষ্ঠান</p>
          </button>
        </section>
      </div>
    </div>
  );
};
