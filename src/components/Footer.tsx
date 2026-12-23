import React from 'react';
import type { PageId, PlatformSettings } from '../types';
import { toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';

interface FooterProps {
  settings: PlatformSettings;
  onNavigate: (page: PageId) => void;
  onOpenCart: () => void;
  onShowSplash: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigate,
  onOpenCart,
  onShowSplash,
}) => {
  const { t } = useLanguage();

  const buyerLinks: { label: string; action: () => void }[] = [
    { label: t('হোম', 'Home'), action: () => onNavigate('home') },
    { label: t('DFH নিজস্ব বাজার', 'DFH Official Store'), action: () => onNavigate('official-home') },
    { label: t('DFH সব পণ্য ও কার্ট', 'DFH Official Cart'), action: () => onNavigate('official-cart') },
    { label: t('DFH ক্রয় ইতিহাস', 'DFH Purchase History'), action: () => onNavigate('official-orders') },
    { label: t('ক্যাটাগরি', 'Categories'), action: () => onNavigate('categories') },
    { label: t('মার্কেটপ্লেস', 'Marketplace'), action: () => onNavigate('marketplace') },
    { label: t('দোকান খুঁজুন', 'Find Shops'), action: () => onNavigate('shops') },
    { label: t('Google Maps প্রিভিউ', 'Map Preview Design'), action: () => onNavigate('shop-map') },
    { label: t('কারখানা ও উৎপাদক', 'Factories'), action: () => onNavigate('factories') },
    { label: t('হোটেল ও রেস্তোরাঁ', 'Hotels & Dining'), action: () => onNavigate('hotels') },
    { label: t('গোডাউন ও ওয়্যারহাউস', 'Warehouses'), action: () => onNavigate('warehouses') },
    { label: t('আমার কার্ট', 'Cart Drawer'), action: onOpenCart },
    { label: t('পূর্ণ কার্ট পেজ', 'Full Cart'), action: () => onNavigate('cart') },
  ];

  const businessLinks: { label: string; action: () => void }[] = [
    { label: t('DFH অফিসিয়াল অ্যাডমিন', 'DFH Official Admin'), action: () => onNavigate('official-admin') },
    { label: t('গাড়ি ভাড়া বুকিং', 'Vehicle Rental'), action: () => onNavigate('transport') },
    { label: t('ফিরতি গাড়ি খুঁজুন', 'Find Return Vehicle'), action: () => onNavigate('return-load') },
    { label: t('খালি গাড়ির তালিকা', 'Empty Vehicles'), action: () => onNavigate('empty-vehicles') },
    { label: t('ড্রাইভার প্রোফাইল', 'Driver Profiles'), action: () => onNavigate('driver-profiles') },
    { label: t('গাড়ি বুকিং ও ট্রিপ', 'Vehicle Trips'), action: () => onNavigate('vehicle-trips') },
    { label: t('বিক্রেতা ড্যাশবোর্ড', 'Seller Dashboard'), action: () => onNavigate('seller-dashboard') },
    { label: t('ব্যবসা নিবন্ধন', 'Business Registration'), action: () => onNavigate('register') },
    { label: t('অ্যাডমিন প্যানেল', 'Admin Panel'), action: () => onNavigate('admin-dashboard') },
    { label: t('অর্ডার ও ট্র্যাকিং', 'Orders & Tracking'), action: () => onNavigate('orders') },
    { label: t('অভিযোগ ও সহায়তা', 'Complaint & Support'), action: () => onNavigate('support') },
  ];

  return (
    <footer className="bg-white border-t border-slate-200 mt-16 pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-blue-700 text-white text-xs font-extrabold flex items-center justify-center">
                DFH
              </span>
              <p className="text-lg font-bold text-slate-900">DFH ব্যবসায়ী BD</p>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                'বাংলাদেশের পাইকারি ও খুচরা বিক্রেতা, উৎপাদক কারখানা, হোটেল-গোডাউন এবং ৬৪ জেলা পরিবহনের সমন্বিত ডিজিটাল বাণিজ্য প্ল্যাটফর্ম।',
                'Integrated digital B2B trade platform for wholesale shops, factories, hospitality, warehousing and 64-district freight in Bangladesh.'
              )}
            </p>
            <button
              type="button"
              onClick={onShowSplash}
              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              {t('স্বাগতম স্ক্রিন (Splash) দেখুন', 'View Splash Screen')}
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-900">
              {t('বাণিজ্য ও ডিরেক্টরি', 'Trade & Directories')}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {buyerLinks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="text-left text-xs sm:text-sm text-slate-600 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-900">
              {t('পরিবহন, বিক্রেতা ও প্যানেল', 'Transport & Portals')}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {businessLinks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="text-left text-xs sm:text-sm text-slate-600 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-900">
              {t('কেন্দ্রীয় বাণিজ্য ডেস্ক', 'Central Trade Desk')}
            </p>
            <p className="text-sm text-slate-600">
              {t('মতিঝিল বাণিজ্যিক এলাকা, ঢাকা-১০০০', 'Motijheel Commercial Area, Dhaka-1000')}
            </p>
            <p className="text-sm text-slate-600 tabular-nums">
              {t('সহায়তা নম্বর:', 'Helpline:')} {toBanglaDigits(settings.supportPhone)}
            </p>
            <a
              href={`https://wa.me/${settings.supportWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-semibold text-blue-700 hover:underline"
            >
              {t('হোয়াটসঅ্যাপ সাপোর্ট চ্যাট', 'WhatsApp Support Chat')}
            </a>
            <p className="text-xs text-slate-500 pt-1">
              {t('শনি – বৃহস্পতি: সকাল ৯টা – রাত ৮টা', 'Sat – Thu: 9 AM – 8 PM')}
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© ২০২৬ DFH ব্যবসায়ী BD। {t('সর্বস্বত্ব সংরক্ষিত।', 'All rights reserved.')}</p>
          <p>{t('বাংলাদেশি উদ্যোক্তা ও পাইকারি বাণিজ্য নেটওয়ার্ক', 'Bangladesh Entrepreneur & Wholesale Trade Network')}</p>
        </div>
      </div>
    </footer>
  );
};
