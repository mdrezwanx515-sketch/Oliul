import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Building2,
  Check,
  LogIn,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  User,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { ALL_DISTRICTS } from '../data/bdConfig';
import type {
  BusinessRegistration,
  Order,
  PageId,
  Product,
  ShopInquiry,
  TransportBooking,
  UserProfile,
} from '../types';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { ProductImage } from './ProductImage';

export type AccountTab = 'profile' | 'orders' | 'transport' | 'saved' | 'inquiries';

interface AccountPageProps {
  userProfile: UserProfile;
  registration: BusinessRegistration | null;
  orders: Order[];
  bookings: TransportBooking[];
  savedProductIds: string[];
  products: Product[];
  inquiries: ShopInquiry[];
  initialTab?: AccountTab;
  onSaveProfile: (profile: Omit<UserProfile, 'id' | 'isGuest' | 'isAdmin'>) => Promise<void>;
  onRegisterAccount: (payload: {
    name: string;
    phone: string;
    email: string;
    district: string;
    role: string;
    accountType: 'buyer' | 'seller';
    password: string;
  }) => Promise<void>;
  onLoginAccount: (payload: { phone: string; password: string }) => Promise<void>;
  onLogout: () => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
  onReorder: (order: Order) => void;
  onCancelBooking: (bookingId: string) => Promise<void>;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleSave: (productId: string) => Promise<void>;
  onTrackOrder: (orderId: string) => void;
  onNavigate: (page: PageId) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  userProfile,
  registration,
  orders,
  bookings,
  savedProductIds,
  products,
  inquiries,
  initialTab = 'profile',
  onSaveProfile,
  onRegisterAccount,
  onLoginAccount,
  onLogout,
  onCancelOrder,
  onReorder,
  onCancelBooking,
  onViewProduct,
  onAddToCart,
  onToggleSave,
  onTrackOrder,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);
  const [name, setName] = useState(userProfile.name);
  const [phone, setPhone] = useState(userProfile.phone);
  const [email, setEmail] = useState(userProfile.email);
  const [district, setDistrict] = useState(userProfile.district);
  const [role, setRole] = useState(userProfile.role);
  const [savedNotice, setSavedNotice] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Auth mode state (when guest wants to create/login real account)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [authAccountType, setAuthAccountType] = useState<'buyer' | 'seller'>('buyer');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setName(userProfile.name);
    setPhone(userProfile.phone);
    setEmail(userProfile.email);
    setDistrict(userProfile.district);
    setRole(userProfile.role);
  }, [userProfile]);

  const savedProducts = products.filter((p) => savedProductIds.includes(p.id));

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    try {
      await onSaveProfile({
        name: name.trim() || userProfile.name,
        phone: phone.trim(),
        email: email.trim(),
        district,
        role,
        accountType: userProfile.accountType ?? 'buyer',
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'প্রোফাইল সংরক্ষণে সমস্যা হয়েছে');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      if (authMode === 'login') {
        await onLoginAccount({ phone: authPhone.trim(), password: authPassword });
      } else {
        await onRegisterAccount({
          name: authName.trim(),
          phone: authPhone.trim(),
          email: authEmail.trim(),
          district,
          role:
            authAccountType === 'seller' ? 'দোকান মালিক ও সরবরাহকারী' : 'পাইকারি ও খুচরা ক্রেতা',
          accountType: authAccountType,
          password: authPassword,
        });
      }
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'অ্যাকাউন্ট প্রক্রিয়ায় সমস্যা হয়েছে');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const tabs: { id: AccountTab; label: string; count?: number }[] = [
    { id: 'profile', label: 'প্রোফাইল ও ব্যবসা' },
    { id: 'orders', label: 'আমার অর্ডারসমূহ', count: orders.length },
    { id: 'transport', label: 'পরিবহন বুকিং', count: bookings.length },
    { id: 'saved', label: 'সংরক্ষিত পণ্য', count: savedProducts.length },
    { id: 'inquiries', label: 'দোকানে বার্তা', count: inquiries.length },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">আমার অ্যাকাউন্ট</h1>
            <span className="text-xs font-semibold text-blue-700">
              {userProfile.isGuest ? 'অতিথি সেশন' : 'নিবন্ধিত অ্যাকাউন্ট'}
            </span>
          </div>
          <p className="text-sm text-slate-600">
            ব্যক্তিগত তথ্য, ব্যবসায়িক নিবন্ধন, ক্রয়ের অর্ডার এবং পরিবহন বুকিং সার্ভার ডাটাবেস থেকে পরিচালনা করুন
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!userProfile.isGuest && (
            <button
              type="button"
              onClick={() => void onLogout()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>লগ আউট</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('seller-dashboard')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>বিক্রেতা প্যানেল</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{registration ? 'ব্যবসা নিবন্ধন সনদ' : 'ব্যবসা নিবন্ধন করুন'}</span>
          </button>
        </div>
      </div>

      {/* Quick Portal & Account Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="bg-white border border-slate-200 hover:border-blue-700 rounded-xl p-3.5 text-left text-xs font-semibold text-slate-800 cursor-pointer"
        >
          অর্ডার ও চালান দেখুন →
        </button>
        <button
          type="button"
          onClick={() => onNavigate('tracking')}
          className="bg-white border border-slate-200 hover:border-blue-700 rounded-xl p-3.5 text-left text-xs font-semibold text-slate-800 cursor-pointer"
        >
          ডেলিভারি ট্র্যাকিং →
        </button>
        <button
          type="button"
          onClick={() => onNavigate('complaint')}
          className="bg-white border border-slate-200 hover:border-blue-700 rounded-xl p-3.5 text-left text-xs font-semibold text-slate-800 cursor-pointer"
        >
          অভিযোগ ও সহায়তা →
        </button>
        <button
          type="button"
          onClick={() => onNavigate('admin-dashboard')}
          className="bg-white border border-slate-200 hover:border-blue-700 rounded-xl p-3.5 text-left text-xs font-semibold text-blue-800 flex items-center gap-1.5 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>অ্যাডমিন প্যানেল →</span>
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-lg">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-blue-800 font-semibold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
              {typeof tab.count === 'number' && (
                <span className="ml-1.5 tabular-nums text-slate-500">
                  ({toBanglaDigits(tab.count)})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Profile, Auth & Business */}
      {activeTab === 'profile' && (
        <div className="space-y-8">
          {userProfile.isGuest && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">
                    স্থায়ী ব্যবসায়ী অ্যাকাউন্ট তৈরি বা সাইন ইন করুন
                  </h2>
                  <p className="text-xs text-slate-600">
                    স্থায়ী অ্যাকাউন্ট খুললে আপনার অর্ডার, ব্যবসা নিবন্ধন ও পরিবহন বুকিং সবসময় সংরক্ষিত থাকবে
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex bg-slate-100 p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setAuthError('');
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        authMode === 'register'
                          ? 'bg-white text-blue-800 shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      নতুন অ্যাকাউন্ট
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError('');
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        authMode === 'login'
                          ? 'bg-white text-blue-800 shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      সাইন ইন
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('forgot-password')}
                    className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                </div>
              </div>

              {authError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              {authMode === 'register' && (
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-semibold text-slate-700">অ্যাকাউন্ট ধরন:</span>
                  <button
                    type="button"
                    onClick={() => setAuthAccountType('buyer')}
                    className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                      authAccountType === 'buyer'
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    ক্রেতা
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthAccountType('seller')}
                    className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                      authAccountType === 'seller'
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    বিক্রেতা
                  </button>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                {authMode === 'register' && (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700">পূর্ণ নাম *</span>
                    <input
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="আপনার নাম"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </label>
                )}

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর *</span>
                  <input
                    type="tel"
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </label>

                {authMode === 'register' && (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700">ইমেইল (ঐচ্ছিক)</span>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </label>
                )}

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *</span>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </label>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {authMode === 'login' ? (
                    <>
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>{authSubmitting ? 'সাইন ইন হচ্ছে...' : 'সাইন ইন করুন'}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                      <span>{authSubmitting ? 'তৈরি হচ্ছে...' : 'অ্যাকাউন্ট খুলুন'}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleProfileSubmit}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <div className="flex items-center gap-2.5">
                <User className="w-5 h-5 text-blue-700" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-900">ব্যক্তিগত তথ্য</h2>
              </div>

              {profileError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {profileError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">পূর্ণ নাম</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">ইমেইল</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="merchant@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">জেলা</span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    {ALL_DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-700">অ্যাকাউন্টের ধরন</span>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="পাইকারি ও খুচরা ক্রেতা">পাইকারি ও খুচরা ক্রেতা</option>
                    <option value="দোকান মালিক ও সরবরাহকারী">দোকান মালিক ও সরবরাহকারী</option>
                    <option value="উৎপাদক ও পরিবেশক">উৎপাদক ও পরিবেশক</option>
                  </select>
                </label>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                {savedNotice ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>প্রোফাইল তথ্য সংরক্ষিত হয়েছে</span>
                  </span>
                ) : (
                  <span />
                )}

                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                >
                  তথ্য সংরক্ষণ করুন
                </button>
              </div>
            </form>

            {/* Business Summary Card */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-5 h-5 text-blue-700" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-900">ব্যবসায়িক নিবন্ধন অবস্থা</h2>
                </div>

                {registration ? (
                  <div className="space-y-3 text-sm">
                    <p className="text-xs font-semibold text-blue-700">
                      {registration.status} · বাস্তব তথ্য
                    </p>
                    <p className="text-base font-bold text-slate-900">{registration.businessName}</p>
                    <p className="text-slate-600">
                      {registration.businessType} · {registration.category}
                    </p>
                    <p className="text-slate-600">
                      {registration.address}, {registration.district}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">আইডি: {registration.id}</p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 leading-relaxed">
                    আপনি এখনো কোনো ব্যবসা নিবন্ধন করেননি। নিবন্ধন করলে আপনার দোকান দেশের ক্রেতাদের
                    কাছে বাস্তব ব্যবসা হিসেবে দৃশ্যমান হবে।
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
              >
                {registration ? 'নিবন্ধন সনদ দেখুন ও সম্পাদনা করুন' : 'এখনই ব্যবসা নিবন্ধন করুন'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: My Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
              <Package className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
              <p className="text-base font-semibold text-slate-900">এখনো কোনো অর্ডার নেই</p>
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                মার্কেটপ্লেস থেকে কেনাকাটা করুন
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3 text-sm">
                      <span className="font-mono font-bold text-slate-900">{order.id}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatBanglaDate(order.createdAt)}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        order.status === 'বাতিল' ? 'text-red-700' : 'text-blue-700'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <ul className="divide-y divide-slate-100 text-sm">
                    {order.items.map((item) => (
                      <li
                        key={`${item.productId}-${item.variant}`}
                        className="py-2 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500">
                            {item.variant} · {toBanglaDigits(item.quantity)}টি ×{' '}
                            {formatBDT(item.unitPrice)}
                          </p>
                        </div>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {formatBDT(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="text-xs text-slate-600 space-y-0.5">
                      <p>
                        ডেলিভারি: {order.address}, {order.district} ({order.paymentMethod})
                      </p>
                      <p className="text-base font-bold text-slate-900 tabular-nums">
                        সর্বমোট: {formatBDT(order.totalAmount)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onTrackOrder(order.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>ট্র্যাক করুন</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onReorder(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>পুনরায় অর্ডার</span>
                      </button>

                      {order.status !== 'বাতিল' && (
                        <button
                          type="button"
                          onClick={() => void onCancelOrder(order.id)}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>বাতিল</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Transport Bookings */}
      {activeTab === 'transport' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
              <Truck className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
              <p className="text-base font-semibold text-slate-900">কোনো পরিবহন বুকিং নেই</p>
              <button
                type="button"
                onClick={() => onNavigate('transport')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                পরিবহন বুকিং করুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-900">{booking.id}</span>
                    <span
                      className={`text-xs font-semibold ${
                        booking.status === 'বাতিল' ? 'text-red-700' : 'text-blue-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {booking.pickupDistrict} → {booking.deliveryDistrict}
                  </p>
                  <p className="text-xs text-slate-600">
                    {booking.vehicleLabel} · {booking.cargoType} ({toBanglaDigits(booking.weightKg)}{' '}
                    কেজি)
                  </p>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatBDT(booking.estimatedFare)}
                    </span>
                    {booking.status !== 'বাতিল' && (
                      <button
                        type="button"
                        onClick={() => void onCancelBooking(booking.id)}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        বুকিং বাতিল করুন
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Saved Products */}
      {activeTab === 'saved' && (
        <div>
          {savedProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
              <p className="text-base font-semibold text-slate-900">সংরক্ষিত কোনো পণ্য নেই</p>
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                মার্কেটপ্লেস দেখুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-[4/3] bg-slate-100">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="text-sm font-bold text-blue-700 tabular-nums">
                      {formatBDT(product.wholesalePrice)} / {product.unit}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onViewProduct(product)}
                        className="flex-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                      >
                        পণ্য দেখুন
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>কার্টে যোগ করুন</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onToggleSave(product.id)}
                      className="w-full text-xs text-slate-500 hover:text-red-700 py-1 cursor-pointer"
                    >
                      তালিকা থেকে সরান
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Shop Inquiries */}
      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
              <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
              <p className="text-base font-semibold text-slate-900">কোনো দোকানে বার্তা পাঠানো হয়নি</p>
              <button
                type="button"
                onClick={() => onNavigate('shops')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                দোকান খুঁজুন
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">{inq.shopName}</p>
                    <span className="text-xs text-slate-500">
                      {formatBanglaDate(inq.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{inq.message}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    প্রেরক: {inq.senderName} ({toBanglaDigits(inq.senderPhone)})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
