import React, { useState } from 'react';
import { Globe, Menu, ShoppingBag, X } from 'lucide-react';
import type { PageId, PortalMode } from '../types';
import { toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';

interface NavbarProps {
  currentPage: PageId;
  portalMode: PortalMode;
  onNavigate: (page: PageId) => void;
  cartCount: number;
  onOpenCart: () => void;
  announcement?: string;
}

const NAV_ITEMS: { id: PageId; bn: string; en: string }[] = [
  { id: 'home', bn: 'হোম', en: 'Home' },
  { id: 'official-home', bn: 'DFH নিজস্ব বাজার', en: 'DFH Official' },
  { id: 'marketplace', bn: 'মার্কেটপ্লেস', en: 'Marketplace' },
  { id: 'shops', bn: 'দোকান খুঁজুন', en: 'Find Shops' },
  { id: 'transport', bn: 'পরিবহন', en: 'Transport' },
  { id: 'account', bn: 'অ্যাকাউন্ট', en: 'Account' },
];

const QUICK_LINKS: { id: PageId; bn: string; en: string }[] = [
  { id: 'official-products', bn: 'DFH সব পণ্য', en: 'DFH Products' },
  { id: 'official-cart', bn: 'DFH কার্ট', en: 'DFH Cart' },
  { id: 'official-orders', bn: 'DFH ক্রয় ইতিহাস', en: 'DFH Orders' },
  { id: 'categories', bn: 'ক্যাটাগরি', en: 'Categories' },
  { id: 'shop-map', bn: 'ম্যাপ প্রিভিউ', en: 'Map Preview' },
  { id: 'factories', bn: 'কারখানা', en: 'Factories' },
  { id: 'hotels', bn: 'হোটেল ও রেস্তোরাঁ', en: 'Hotels' },
  { id: 'warehouses', bn: 'গোডাউন', en: 'Warehouses' },
  { id: 'return-load', bn: 'ফিরতি গাড়ি', en: 'Return Vehicle' },
  { id: 'empty-vehicles', bn: 'খালি গাড়ি', en: 'Empty Vehicles' },
  { id: 'driver-profiles', bn: 'ড্রাইভার', en: 'Drivers' },
  { id: 'orders', bn: 'আমার অর্ডার', en: 'Orders' },
  { id: 'tracking', bn: 'ট্র্যাকিং', en: 'Tracking' },
  { id: 'support', bn: 'সহায়তা', en: 'Support' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  portalMode,
  onNavigate,
  cartCount,
  onOpenCart,
  announcement,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-blue-950 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
          >
            <span className="w-7 h-7 rounded-lg bg-blue-700 text-white text-xs font-extrabold flex items-center justify-center">
              DFH
            </span>
            <span>DFH ব্যবসায়ী BD</span>
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label={t('প্রধান নেভিগেশন', 'Primary navigation')}
            className="hidden md:flex items-center gap-6 text-[15px] font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentPage === item.id ||
                (item.id === 'official-home' && currentPage.startsWith('official-'));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm ${
                    isActive
                      ? 'text-blue-700 font-semibold'
                      : 'text-slate-600 hover:text-blue-900'
                  }`}
                >
                  {t(item.bn, item.en)}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-blue-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary CTA (Cart) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:scale-[0.99] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('কার্ট', 'Cart')}</span>
              <span className="tabular-nums">
                ({lang === 'en' ? cartCount : toBanglaDigits(cartCount)})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t('মেনু বন্ধ করুন', 'Close menu') : t('মেনু খুলুন', 'Open menu')}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-blue-50 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3 max-h-[78vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg flex-1">
                <button
                  type="button"
                  onClick={() => handleNavClick('home')}
                  className={`py-1.5 text-[11px] font-semibold rounded-md cursor-pointer ${
                    portalMode === 'buyer' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {t('ক্রেতা প্যানেল', 'Buyer')}
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('seller-dashboard')}
                  className={`py-1.5 text-[11px] font-semibold rounded-md cursor-pointer ${
                    portalMode === 'seller' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {t('বিক্রেতা প্যানেল', 'Seller')}
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('admin-dashboard')}
                  className={`py-1.5 text-[11px] font-semibold rounded-md cursor-pointer ${
                    portalMode === 'admin' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {t('অ্যাডমিন প্যানেল', 'Admin')}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
                className="px-2.5 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer"
              >
                {lang === 'bn' ? 'EN' : 'বাংলা'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1">
              {[
                ...NAV_ITEMS,
                ...QUICK_LINKS,
                { id: 'vehicle-trips' as PageId, bn: 'গাড়ি বুকিং ও ট্রিপ', en: 'Vehicle Trips' },
                { id: 'delivery-info' as PageId, bn: 'ডেলিভারি তথ্য', en: 'Delivery Info' },
                { id: 'reviews' as PageId, bn: 'রিভিউ ও রেটিং', en: 'Reviews' },
                { id: 'complaint' as PageId, bn: 'অভিযোগ', en: 'Complaints' },
                { id: 'register' as PageId, bn: 'ব্যবসা নিবন্ধন', en: 'Business Reg.' },
                { id: 'login' as PageId, bn: 'লগইন / অ্যাকাউন্ট', en: 'Login / Account' },
              ].map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-blue-800 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t(item.bn, item.en)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Non-sticky Workspace & Utility Bar */}
      <div className="bg-slate-100 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Portal Switcher + Language Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t('প্যানেল পরিবর্তন', 'Portal Switcher')}>
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  portalMode === 'buyer'
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t('ক্রেতা প্যানেল', 'Buyer Portal')}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('seller-dashboard')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  portalMode === 'seller'
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t('বিক্রেতা প্যানেল', 'Seller Portal')}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('admin-dashboard')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  portalMode === 'admin'
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t('অ্যাডমিন প্যানেল', 'Admin Portal')}
              </button>
            </div>

            <div className="inline-flex items-center bg-white border border-slate-200 rounded-md p-0.5">
              <Globe className="w-3.5 h-3.5 text-blue-700 mx-1.5" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                  lang === 'bn' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                  lang === 'en' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="hidden xl:flex flex-wrap items-center gap-3.5 text-slate-600">
            {QUICK_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`hover:text-blue-700 transition-colors whitespace-nowrap cursor-pointer ${
                  currentPage === link.id ? 'text-blue-700 font-semibold' : ''
                }`}
              >
                {t(link.bn, link.en)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavClick('login')}
              className={`hover:text-blue-700 transition-colors whitespace-nowrap cursor-pointer ${
                currentPage === 'login' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              {t('লগইন', 'Login')}
            </button>
          </div>
        </div>
        {announcement && (
          <div className="bg-blue-900 text-blue-50 text-[11px] py-1.5 px-4 text-center">
            {announcement}
          </div>
        )}
      </div>
    </>
  );
};
