import React from 'react';
import { ArrowRight, Layers, Package, ShieldCheck, Wheat, Shirt, Briefcase, Box } from 'lucide-react';
import type { PageId, Product, ProductCategory } from '../types';
import { formatBDT, toBanglaDigits } from '../utils/format';

interface CategoriesPageProps {
  products: Product[];
  onSelectCategory: (category: ProductCategory, wholesaleOnly?: boolean) => void;
  onNavigate: (page: PageId) => void;
}

const CATEGORY_CARDS: {
  category: Exclude<ProductCategory, 'সব পণ্য'>;
  subtitle: string;
  hubs: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    category: 'বস্ত্র ও হ্যান্ডলুম',
    subtitle: 'তাঁতের জামদানি, মসলিন, থ্রি-পিস, লুঙ্গি ও সুতি থান কাপড়',
    hubs: 'ইসলামপুর (ঢাকা) · রূপগঞ্জ · সিলেট',
    icon: Shirt,
  },
  {
    category: 'কৃষি ও খাদ্য',
    subtitle: 'চিনিগুঁড়া, কাটারিভোগ, নাজিরশাইল চাল, ডাল ও মসলা পাইকারি বস্তা',
    hubs: 'দিনাজপুর · খাতুনগঞ্জ (চট্টগ্রাম)',
    icon: Wheat,
  },
  {
    category: 'চামড়াজাত পণ্য',
    subtitle: 'ফুল-গ্রেইন লেদার অফিস ব্যাগ, ব্রিফকেস, ওয়ালেট ও বেল্ট সেট',
    hubs: 'সাভার চামড়া শিল্প নগরী (ঢাকা)',
    icon: Briefcase,
  },
  {
    category: 'প্যাকেজিং',
    subtitle: '৫-প্লাই করোগেটেড শিপিং কার্টন, পাটের বস্তা ও জুট টোয়াইন',
    hubs: 'চকবাজার (ঢাকা) · দৌলতপুর (খুলনা)',
    icon: Box,
  },
  {
    category: 'সিরামিক ও হোমওয়্যার',
    subtitle: 'এক্সপোর্ট গ্রেড পোর্সেলিন ডিনার সেট, হোটেল ও রেস্তোরাঁ টেবিলওয়্যার',
    hubs: 'বগুড়া · গাজীপুর',
    icon: Package,
  },
];

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  products,
  onSelectCategory,
  onNavigate,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>পণ্য ক্যাটাগরি ডিরেক্টরি</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">পাইকারি ও খুচরা পণ্যের ক্যাটাগরি</h1>
          <p className="text-sm text-slate-600">
            ব্যবসার ধরন অনুযায়ী প্রধান ক্যাটাগরি বেছে নিয়ে সরাসরি উৎপাদক ও আড়তের পণ্য দেখুন
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectCategory('সব পণ্য', true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>সব পাইকারি পণ্য দেখুন</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORY_CARDS.map((item) => {
          const catProducts = products.filter((p) => p.category === item.category);
          const realCount = catProducts.filter((p) => p.dataSource === 'real').length;
          const demoCount = catProducts.filter((p) => p.dataSource === 'demo').length;
          const minPrice =
            catProducts.length > 0
              ? Math.min(...catProducts.map((p) => p.wholesalePrice))
              : 0;
          const Icon = item.icon;

          return (
            <article
              key={item.category}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    মোট {toBanglaDigits(catProducts.length)}টি পণ্য
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900">{item.category}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.subtitle}</p>
                <p className="text-xs text-slate-500">প্রধান বাজার: {item.hubs}</p>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 tabular-nums">
                    বাস্তব {toBanglaDigits(realCount)}টি · ডেমো {toBanglaDigits(demoCount)}টি
                  </span>
                  {minPrice > 0 && (
                    <span className="font-semibold text-blue-700 tabular-nums">
                      শুরু {formatBDT(minPrice)} থেকে
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(item.category, false)}
                    className="px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                  >
                    পণ্য দেখুন
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(item.category, true)}
                    className="px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    পাইকারি দর
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="bg-slate-100 border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-slate-900">আপনি কি সরাসরি উৎপাদক বা পাইকারি বিক্রেতা?</p>
            <p className="text-xs text-slate-600">
              বিক্রেতা প্যানেল থেকে আপনার নিজের ক্যাটাগরিতে বাস্তব পণ্য তালিকাভুক্ত করুন
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('seller-add-product')}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          পণ্য যোগ করুন
        </button>
      </div>
    </div>
  );
};
