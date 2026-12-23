import React from 'react';
import { Home, ShoppingBag, Store, Truck, User } from 'lucide-react';
import type { PageId } from '../types';
import { toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';

interface MobileBottomNavProps {
  currentPage: PageId;
  cartCount: number;
  onNavigate: (page: PageId) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentPage,
  cartCount,
  onNavigate,
}) => {
  const { lang, t } = useLanguage();

  const items: {
    id: PageId;
    bn: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', bn: 'হোম', en: 'Home', icon: Home },
    { id: 'marketplace', bn: 'মার্কেট', en: 'Market', icon: Store },
    { id: 'transport', bn: 'পরিবহন', en: 'Transport', icon: Truck },
    { id: 'cart', bn: 'কার্ট', en: 'Cart', icon: ShoppingBag, badge: cartCount },
    { id: 'account', bn: 'অ্যাকাউন্ট', en: 'Account', icon: User },
  ];

  return (
    <nav
      aria-label={t('মোবাইল নিচের নেভিগেশন', 'Mobile bottom navigation')}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 h-14 grid grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = currentPage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
              active ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            <span className="relative">
              <Icon className="w-4 h-4" aria-hidden="true" />
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-blue-700 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {lang === 'en' ? item.badge : toBanglaDigits(item.badge)}
                </span>
              )}
            </span>
            <span>{t(item.bn, item.en)}</span>
          </button>
        );
      })}
    </nav>
  );
};
