import React, { useEffect } from 'react';
import { ArrowRight, ShieldCheck, Store, Truck } from 'lucide-react';
import { useLanguage } from '../utils/i18n';

interface SplashScreenProps {
  visible: boolean;
  onDismiss: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ visible, onDismiss }) => {
  const { t } = useLanguage();

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [visible, onDismiss]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DFH ব্যবসায়ী BD স্বাগতম স্ক্রিন"
      className="fixed inset-0 z-50 bg-blue-950/95 text-white flex items-center justify-center p-6"
    >
      <div className="max-w-md w-full bg-slate-900 border border-blue-800/70 rounded-2xl p-8 text-center space-y-6 shadow-2xl">
        <div className="w-14 h-14 mx-auto rounded-xl bg-blue-700 text-white flex items-center justify-center">
          <Store className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-blue-300">
            {t('বাংলাদেশের পাইকারি ও খুচরা বাণিজ্য নেটওয়ার্ক', 'Bangladesh Wholesale & Retail Trade Network')}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">DFH ব্যবসায়ী BD</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t(
              'উৎপাদক, পাইকারি আড়ত, হোটেল-গোডাউন, ৬৪ জেলা পরিবহন ও ফিরতি গাড়ি—সব এক প্ল্যাটফর্মে',
              'Factories, wholesale hubs, hotels, warehouses & 64-district freight—all in one platform'
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-left text-xs text-slate-300 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <span>{t('যাচাইকৃত দোকান ও কারখানা', 'Verified Shops & Factories')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <span>{t('ট্রাক ও ফিরতি গাড়ি বুকিং', 'Truck & Return-Load Booking')}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-600 rounded-lg transition-colors cursor-pointer"
        >
          <span>{t('এখনই প্রবেশ করুন', 'Enter Marketplace')}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
