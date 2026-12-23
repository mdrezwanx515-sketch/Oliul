import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PackageCheck,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { OfficialAdminSection } from './OfficialAdminSection';
import type {
  ApprovalStatus,
  CodStatus,
  ComplaintItem,
  OrderStatus,
  PageId,
  PlatformSettings,
} from '../types';
import { api, type AdminOverviewResponse } from '../utils/api';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';

interface AdminPanelProps {
  currentPage: PageId;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onNavigate: (page: PageId) => void;
  onSettingsUpdated: (settings: PlatformSettings) => void;
  onOfficialCatalogChanged?: () => void;
  onNotify: (msg: string) => void;
}

const ADMIN_MENU: {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'admin-official-market', label: 'DFH নিজস্ব বাজার', icon: ShoppingBag },
  { id: 'admin-users', label: 'User Management', icon: Users },
  { id: 'admin-sellers', label: 'Seller Management', icon: Store },
  { id: 'admin-approvals', label: 'Product Approval', icon: PackageCheck },
  { id: 'admin-orders', label: 'Order Management', icon: ClipboardList },
  { id: 'admin-delivery', label: 'Delivery and COD', icon: Truck },
  { id: 'admin-reviews', label: 'Review Management', icon: Star },
  { id: 'admin-complaints', label: 'Complaints', icon: AlertTriangle },
  { id: 'admin-analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'admin-settings', label: 'Settings', icon: Settings },
];

const ORDER_STATUSES: OrderStatus[] = [
  'নিশ্চিতকৃত',
  'প্রস্তুত হচ্ছে',
  'পাঠানো হয়েছে',
  'ডেলিভারি সম্পন্ন',
  'বাতিল',
];

const COD_STATUSES: CodStatus[] = ['অপেক্ষমাণ', 'সংগৃহীত', 'প্রযোজ্য নয়'];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentPage,
  adminToken,
  onSetAdminToken,
  onNavigate,
  onSettingsUpdated,
  onOfficialCatalogChanged,
  onNotify,
}) => {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settingsForm, setSettingsForm] = useState<PlatformSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function checkAdmin() {
      try {
        const res = await api.getAdminStatus();
        if (!cancelled) {
          setConfigured(res.configured);
        }
      } catch {
        // Ignore transient errors
      } finally {
        if (!cancelled) setStatusLoading(false);
      }
    }
    void checkAdmin();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadOverview = async (token: string) => {
    setLoadingOverview(true);
    try {
      const data = await api.getAdminOverview(token);
      setOverview(data);
      setSettingsForm(data.settings);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'অ্যাডমিন তথ্য লোড করা যায়নি');
    } finally {
      setLoadingOverview(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      void loadOverview(adminToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().length < 6) {
      setAuthError('কমপক্ষে ৬ অক্ষরের অ্যাডমিন পাসকোড দিন।');
      return;
    }
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = configured
        ? await api.loginAdmin(passcode.trim())
        : await api.setupAdmin(passcode.trim());
      onSetAdminToken(res.adminToken);
      setConfigured(true);
      setPasscode('');
      onNotify('অ্যাডমিন প্যানেলে প্রবেশ সফল হয়েছে');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'প্রবেশ করা যায়নি');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    onSetAdminToken(null);
    setOverview(null);
    onNotify('অ্যাডমিন প্যানেল থেকে লগ আউট হয়েছে');
    onNavigate('home');
  };

  const realRevenue = useMemo(
    () =>
      (overview?.orders ?? [])
        .filter((o) => o.status !== 'বাতিল')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [overview]
  );

  const categorySalesData = useMemo(() => {
    const productMap = new Map((overview?.products ?? []).map((p) => [p.id, p.category]));
    const counts: Record<string, number> = {
      'বস্ত্র ও হ্যান্ডলুম': 0,
      'কৃষি ও খাদ্য': 0,
      'চামড়াজাত পণ্য': 0,
      'প্যাকেজিং': 0,
      'সিরামিক ও হোমওয়্যার': 0,
    };
    (overview?.orders ?? [])
      .filter((o) => o.status !== 'বাতিল')
      .forEach((order) => {
        order.items.forEach((item) => {
          const cat = productMap.get(item.productId) ?? 'বস্ত্র ও হ্যান্ডলুম';
          counts[cat] = (counts[cat] ?? 0) + item.unitPrice * item.quantity;
        });
      });
    const maxVal = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).map(([category, amount]) => ({
      category,
      amount,
      percent: Math.round((amount / maxVal) * 100),
    }));
  }, [overview]);

  const dailySalesBars = useMemo(() => {
    const days = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র'];
    const totals = [0, 0, 0, 0, 0, 0, 0];
    (overview?.orders ?? [])
      .filter((o) => o.status !== 'বাতিল')
      .forEach((order) => {
        const d = new Date(order.createdAt);
        const dayIndex = Number.isNaN(d.getTime()) ? 0 : (d.getDay() + 1) % 7;
        totals[dayIndex] += order.totalAmount;
      });
    const maxVal = Math.max(1, ...totals);
    return days.map((label, idx) => ({
      label,
      amount: totals[idx],
      heightPct: totals[idx] === 0 ? 8 : Math.max(16, Math.round((totals[idx] / maxVal) * 100)),
    }));
  }, [overview]);

  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              {statusLoading
                ? 'অ্যাডমিন স্ট্যাটাস যাচাই হচ্ছে...'
                : configured
                ? 'অ্যাডমিন প্যানেল লগইন'
                : 'প্রথমবার অ্যাডমিন পাসকোড সেটআপ'}
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              {configured
                ? 'ড্যাশবোর্ড ও নিয়ন্ত্রণ প্যানেলে প্রবেশ করতে আপনার অ্যাডমিন পাসকোড দিন।'
                : 'এখনো কোনো অ্যাডমিন পাসকোড নির্ধারিত হয়নি। কমপক্ষে ৬ অক্ষরের পাসকোড তৈরি করুন।'}
            </p>
          </div>

          {authError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {authError}
            </p>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">অ্যাডমিন পাসকোড *</span>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="কমপক্ষে ৬ অক্ষর"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <button
              type="submit"
              disabled={authSubmitting || statusLoading}
              className="w-full py-2.5 px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {authSubmitting
                ? 'যাচাই হচ্ছে...'
                : configured
                ? 'অ্যাডমিন প্যানেলে প্রবেশ করুন'
                : 'পাসকোড সেট ও প্রবেশ করুন'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            হোম পেজে ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  const activeTitle = ADMIN_MENU.find((m) => m.id === currentPage)?.label ?? 'Dashboard';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Mobile Admin Header */}
        <div className="w-full lg:hidden flex items-center justify-between bg-slate-900 text-white rounded-xl px-4 py-3">
          <div>
            <p className="text-[11px] text-blue-400 font-semibold">অ্যাডমিন প্যানেল</p>
            <p className="text-sm font-bold">{activeTitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 rounded-lg cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>মেনু</span>
          </button>
        </div>

        {/* Left Sidebar: 11 Menu Items */}
        <aside
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 shrink-0 bg-slate-900 text-slate-100 rounded-xl p-4 space-y-4`}
        >
          <div className="pb-3 border-b border-slate-800">
            <p className="text-xs font-semibold text-blue-400">DFH ব্যবসায়ী BD</p>
            <p className="text-base font-bold text-white mt-0.5">Admin Panel</p>
          </div>

          <nav aria-label="অ্যাডমিন নেভিগেশন" className="space-y-1">
            {ADMIN_MENU.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-700 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* 11th Item: Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-red-300 hover:bg-red-950/60 hover:text-red-200 transition-colors cursor-pointer mt-2"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {loadingOverview && !overview ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              সার্ভার ডাটাবেস থেকে তথ্য লোড হচ্ছে...
            </div>
          ) : (
            <>
              {/* 1. Dashboard */}
              {currentPage === 'admin-dashboard' && overview && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-bold text-slate-900">অ্যাডমিন ড্যাশবোর্ড</h1>
                      <p className="text-xs text-slate-600 mt-0.5">
                        শুধুমাত্র সার্ভার ডাটাবেসে সংরক্ষিত বাস্তব তথ্যের সারসংক্ষেপ (ডেমো তথ্য যুক্ত করা হয়নি)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void loadOverview(adminToken)}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      রিফ্রেশ করুন
                    </button>
                  </div>

                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                      <p className="text-xs text-slate-500">নিবন্ধিত ব্যবহারকারী</p>
                      <p className="text-2xl font-bold text-slate-900 tabular-nums">
                        {toBanglaDigits(overview.users.length)}
                      </p>
                      <p className="text-[11px] text-blue-700">
                        দোকান: {toBanglaDigits(overview.businesses.length)}টি
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                      <p className="text-xs text-slate-500">বাস্তব পণ্য ও অনুমোদন</p>
                      <p className="text-2xl font-bold text-slate-900 tabular-nums">
                        {toBanglaDigits(overview.products.length)}টি
                      </p>
                      <p className="text-[11px] text-amber-700">
                        অপেক্ষমাণ:{' '}
                        {toBanglaDigits(
                          overview.products.filter((p) => p.approvalStatus === 'অপেক্ষমাণ').length
                        )}
                        টি
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                      <p className="text-xs text-slate-500">মোট বাস্তব অর্ডার</p>
                      <p className="text-2xl font-bold text-slate-900 tabular-nums">
                        {toBanglaDigits(overview.orders.length)}টি
                      </p>
                      <p className="text-[11px] text-slate-600">
                        অভিযোগ: {toBanglaDigits(overview.complaints.length)}টি
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
                      <p className="text-xs text-slate-500">মোট বাস্তব বিক্রয়</p>
                      <p className="text-2xl font-bold text-blue-700 tabular-nums">
                        {formatBDT(realRevenue)}
                      </p>
                      <p className="text-[11px] text-slate-500">লাইভ ডাটাবেস</p>
                    </div>
                  </div>

                  {/* Sales Chart + Category Sales */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">সাপ্তাহিক বিক্রয় চার্ট (বাস্তব অর্ডার)</h2>
                        <p className="text-xs text-slate-500">দিন অনুযায়ী মোট বাস্তব বিক্রয় পরিমাণ</p>
                      </div>

                      <div className="h-44 flex items-end justify-between gap-2 pt-4 border-b border-slate-200 pb-2">
                        {dailySalesBars.map((bar) => (
                          <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <span className="text-[10px] font-semibold text-slate-600 tabular-nums">
                              {bar.amount > 0 ? formatBDT(bar.amount) : '৳ ০'}
                            </span>
                            <div
                              className={`w-full max-w-[36px] rounded-t-md transition-all ${
                                bar.amount > 0 ? 'bg-blue-700' : 'bg-slate-200'
                              }`}
                              style={{ height: `${bar.heightPct}%` }}
                            />
                            <span className="text-xs text-slate-700">{bar.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">ক্যাটাগরি অনুযায়ী বিক্রয়</h2>
                        <p className="text-xs text-slate-500">পাইকারি ও খুচরা বিক্রয়ের বণ্টন</p>
                      </div>

                      <div className="space-y-3">
                        {categorySalesData.map((row) => (
                          <div key={row.category} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-slate-700">{row.category}</span>
                              <span className="font-bold text-slate-900 tabular-nums">
                                {formatBDT(row.amount)}
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-700 rounded-full"
                                style={{ width: `${row.amount > 0 ? Math.max(6, row.percent) : 0}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Recent Orders + Quick Actions */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900">সাম্প্রতিক অর্ডারসমূহ</h2>
                        <button
                          type="button"
                          onClick={() => onNavigate('admin-orders')}
                          className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          সব অর্ডার দেখুন
                        </button>
                      </div>

                      {overview.orders.length === 0 ? (
                        <p className="text-xs text-slate-600 py-4">
                          এখনো কোনো বাস্তব অর্ডার জমা পড়েনি।
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200 text-slate-500">
                              <tr>
                                <th className="py-2 pr-3">অর্ডার আইডি</th>
                                <th className="py-2 pr-3">ক্রেতা</th>
                                <th className="py-2 pr-3">মোট</th>
                                <th className="py-2">অবস্থা</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {overview.orders.slice(0, 5).map((o) => (
                                <tr key={o.id}>
                                  <td className="py-2.5 pr-3 font-mono font-bold">{o.id}</td>
                                  <td className="py-2.5 pr-3">{o.customerName}</td>
                                  <td className="py-2.5 pr-3 font-bold tabular-nums">
                                    {formatBDT(o.totalAmount)}
                                  </td>
                                  <td className="py-2.5 font-semibold text-blue-700">{o.status}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                      <h2 className="text-base font-bold text-slate-900">দ্রুত কার্যক্রম</h2>
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => onNavigate('admin-approvals')}
                          className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                        >
                          পণ্য অনুমোদন যাচাই করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('admin-delivery')}
                          className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          ডেলিভারি ও COD আপডেট
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('admin-complaints')}
                          className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          অভিযোগ নিষ্পত্তি করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('admin-settings')}
                          className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          ডেলিভারি ও প্ল্যাটফর্ম সেটিংস
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. User Management */}
              {currentPage === 'admin-users' && overview && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h1 className="text-xl font-bold text-slate-900">
                    ব্যবহারকারী ব্যবস্থাপনা ({toBanglaDigits(overview.users.length)})
                  </h1>
                  {overview.users.length === 0 ? (
                    <p className="text-sm text-slate-600 py-6 text-center">
                      এখনো কোনো স্থায়ী ব্যবহারকারী নিবন্ধিত হয়নি।
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                          <tr>
                            <th className="py-2 pr-3">নাম ও মোবাইল</th>
                            <th className="py-2 pr-3">জেলা</th>
                            <th className="py-2 pr-3">ধরন</th>
                            <th className="py-2 pr-3">অবস্থা</th>
                            <th className="py-2">কার্যক্রম</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {overview.users.map((u) => (
                            <tr key={u.id}>
                              <td className="py-3 pr-3">
                                <p className="font-semibold text-slate-900">{u.name}</p>
                                <p className="text-xs text-slate-500 tabular-nums">{u.phone}</p>
                              </td>
                              <td className="py-3 pr-3">{u.district}</td>
                              <td className="py-3 pr-3">
                                <select
                                  value={u.accountType}
                                  onChange={async (e) => {
                                    const res = await api.adminUpdateUser(adminToken, u.id, {
                                      status: u.status,
                                      accountType: e.target.value as 'buyer' | 'seller',
                                    });
                                    setOverview((prev) =>
                                      prev
                                        ? {
                                            ...prev,
                                            users: prev.users.map((x) =>
                                              x.id === u.id ? res.user : x
                                            ),
                                          }
                                        : prev
                                    );
                                    onNotify('ব্যবহারকারীর ধরন হালনাগাদ হয়েছে');
                                  }}
                                  className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                                >
                                  <option value="buyer">ক্রেতা</option>
                                  <option value="seller">বিক্রেতা</option>
                                </select>
                              </td>
                              <td className="py-3 pr-3 font-semibold">{u.status}</td>
                              <td className="py-3">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const nextStatus = u.status === 'সক্রিয়' ? 'স্থগিত' : 'সক্রিয়';
                                    const res = await api.adminUpdateUser(adminToken, u.id, {
                                      status: nextStatus,
                                      accountType: u.accountType,
                                    });
                                    setOverview((prev) =>
                                      prev
                                        ? {
                                            ...prev,
                                            users: prev.users.map((x) =>
                                              x.id === u.id ? res.user : x
                                            ),
                                          }
                                        : prev
                                    );
                                    onNotify(`অ্যাকাউন্ট ${nextStatus} করা হয়েছে`);
                                  }}
                                  className="px-3 py-1 text-xs font-semibold rounded bg-slate-100 hover:bg-slate-200 cursor-pointer"
                                >
                                  {u.status === 'সক্রিয়' ? 'স্থগিত করুন' : 'সক্রিয় করুন'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* 3. Seller Management */}
              {currentPage === 'admin-sellers' && overview && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h1 className="text-xl font-bold text-slate-900">
                    বিক্রেতা ও নিবন্ধিত ব্যবসা ({toBanglaDigits(overview.businesses.length)})
                  </h1>
                  {overview.businesses.length === 0 ? (
                    <p className="text-sm text-slate-600 py-6 text-center">
                      এখনো কোনো ব্যবসা নিবন্ধন জমা হয়নি।
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {overview.businesses.map((b) => (
                        <div
                          key={b.id}
                          className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-900">
                              {b.businessName} ({b.businessType})
                            </p>
                            <p className="text-xs text-slate-600">
                              মালিক: {b.ownerName} · {b.phone} · {b.district}
                            </p>
                            <p className="text-xs text-blue-700 font-semibold">{b.status}</p>
                          </div>

                          <button
                            type="button"
                            onClick={async () => {
                              const next =
                                b.status === 'যাচাইকৃত নিবন্ধন' ? 'স্থগিত' : 'যাচাইকৃত নিবন্ধন';
                              const res = await api.adminUpdateBusiness(adminToken, b.id, next);
                              setOverview((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      businesses: prev.businesses.map((x) =>
                                        x.id === b.id ? res.business : x
                                      ),
                                    }
                                  : prev
                              );
                              onNotify(`ব্যবসার অবস্থা “${next}” করা হয়েছে`);
                            }}
                            className="px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                          >
                            {b.status === 'যাচাইকৃত নিবন্ধন' ? 'স্থগিত করুন' : 'যাচাইকৃত করুন'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 4. Product Approval */}
              {currentPage === 'admin-approvals' && overview && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h1 className="text-xl font-bold text-slate-900">
                    পণ্য অনুমোদন ({toBanglaDigits(overview.products.length)})
                  </h1>
                  {overview.products.length === 0 ? (
                    <p className="text-sm text-slate-600 py-6 text-center">
                      এখনো কোনো বাস্তব পণ্য জমা পড়েনি।
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {overview.products.map((p) => (
                        <div
                          key={p.id}
                          className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-900">{p.name}</p>
                            <p className="text-xs text-slate-600">
                              দোকান: {p.shopName} · {p.category} · পাইকারি:{' '}
                              {formatBDT(p.wholesalePrice)}
                            </p>
                            <p className="text-xs font-semibold text-blue-700">
                              অবস্থা: {p.approvalStatus ?? 'অপেক্ষমাণ'}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {(['অনুমোদিত', 'অপেক্ষমাণ', 'বাতিল'] as ApprovalStatus[]).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={async () => {
                                  const res = await api.adminApproveProduct(adminToken, p.id, st);
                                  setOverview((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          products: prev.products.map((x) =>
                                            x.id === p.id ? res.product : x
                                          ),
                                        }
                                      : prev
                                  );
                                  onNotify(`পণ্য “${st}” করা হয়েছে`);
                                }}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                                  p.approvalStatus === st
                                    ? 'bg-blue-700 text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 5. Order Management */}
              {currentPage === 'admin-orders' && overview && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h1 className="text-xl font-bold text-slate-900">
                    অর্ডার ব্যবস্থাপনা ({toBanglaDigits(overview.orders.length)})
                  </h1>
                  {overview.orders.length === 0 ? (
                    <p className="text-sm text-slate-600 py-6 text-center">
                      এখনো কোনো বাস্তব অর্ডার জমা হয়নি।
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {overview.orders.map((o) => (
                        <div
                          key={o.id}
                          className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-900">
                              <span className="font-mono">{o.id}</span> · {o.customerName}
                            </p>
                            <p className="text-xs text-slate-600">
                              {o.address}, {o.district} · {formatBDT(o.totalAmount)} ({o.paymentMethod})
                            </p>
                          </div>
                          <select
                            value={o.status}
                            onChange={async (e) => {
                              const next = e.target.value as OrderStatus;
                              const res = await api.adminUpdateOrder(adminToken, o.id, {
                                status: next,
                              });
                              setOverview((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      orders: prev.orders.map((x) =>
                                        x.id === o.id ? res.order : x
                                      ),
                                    }
                                  : prev
                              );
                              onNotify(`অর্ডার ${o.id} হালনাগাদ হয়েছে`);
                            }}
                            className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 6. Delivery and COD */}
              {currentPage === 'admin-delivery' && overview && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h1 className="text-xl font-bold text-slate-900">ডেলিভারি ও COD নিয়ন্ত্রণ</h1>
                  {overview.orders.length === 0 ? (
                    <p className="text-sm text-slate-600 py-6 text-center">
                      COD ও ডেলিভারি পরিচালনা করার জন্য এখনো কোনো অর্ডার নেই।
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {overview.orders.map((o) => (
                        <div
                          key={o.id}
                          className="border border-slate-200 rounded-xl p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-sm font-bold text-slate-900">{o.id}</span>
                            <span className="text-xs font-semibold text-blue-700">
                              {o.status} · COD: {o.codStatus ?? 'অপেক্ষমাণ'}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <select
                              value={o.codStatus ?? 'অপেক্ষমাণ'}
                              onChange={async (e) => {
                                const res = await api.adminUpdateOrder(adminToken, o.id, {
                                  codStatus: e.target.value as CodStatus,
                                });
                                setOverview((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        orders: prev.orders.map((x) =>
                                          x.id === o.id ? res.order : x
                                        ),
                                      }
                                    : prev
                                );
                                onNotify('COD অবস্থা হালনাগাদ হয়েছে');
                              }}
                              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                            >
                              {COD_STATUSES.map((cs) => (
                                <option key={cs} value={cs}>
                                  COD: {cs}
                                </option>
                              ))}
                            </select>

                            <input
                              type="text"
                              defaultValue={o.courierName ?? 'DFH এক্সপ্রেস কার্গো'}
                              onBlur={async (e) => {
                                const val = e.target.value.trim();
                                if (val && val !== o.courierName) {
                                  const res = await api.adminUpdateOrder(adminToken, o.id, {
                                    courierName: val,
                                  });
                                  setOverview((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          orders: prev.orders.map((x) =>
                                            x.id === o.id ? res.order : x
                                          ),
                                        }
                                      : prev
                                  );
                                  onNotify('কুরিয়ার তথ্য সংরক্ষিত হয়েছে');
                                }
                              }}
                              placeholder="কুরিয়ারের নাম"
                              className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                            />

                            <input
                              type="text"
                              defaultValue={o.trackingNote ?? ''}
                              onBlur={async (e) => {
                                const val = e.target.value.trim();
                                if (val && val !== o.trackingNote) {
                                  const res = await api.adminUpdateOrder(adminToken, o.id, {
                                    trackingNote: val,
                                  });
                                  setOverview((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          orders: prev.orders.map((x) =>
                                            x.id === o.id ? res.order : x
                                          ),
                                        }
                                      : prev
                                  );
                                  onNotify('ট্র্যাকিং নোট সংরক্ষিত হয়েছে');
                                }
                              }}
                              placeholder="ডেলিভারি ট্র্যাকিং নোট"
                              className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 7. Review Management */}
              {currentPage === 'admin-reviews' && overview && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h1 className="text-xl font-bold text-slate-900">
                    রিভিউ ব্যবস্থাপনা ({toBanglaDigits(overview.reviews.length)})
                  </h1>
                  {overview.reviews.length === 0 ? (
                    <p className="text-sm text-slate-600 py-6 text-center">
                      কোনো বাস্তব ক্রেতা রিভিউ এখনো জমা পড়েনি।
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {overview.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-900">
                              {rev.authorName} · {toBanglaDigits(rev.rating)} তারকা
                            </p>
                            <p className="text-xs font-semibold text-blue-700">{rev.productName}</p>
                            <p className="text-xs text-slate-700">{rev.comment}</p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.adminDeleteReview(adminToken, rev.id);
                              setOverview((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      reviews: prev.reviews.filter((r) => r.id !== rev.id),
                                    }
                                  : prev
                              );
                              onNotify('রিভিউ অপসারণ করা হয়েছে');
                            }}
                            aria-label="রিভিউ মুছুন"
                            className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 8. Complaints */}
              {currentPage === 'admin-complaints' && overview && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h1 className="text-xl font-bold text-slate-900">
                    অভিযোগ নিষ্পত্তি ({toBanglaDigits(overview.complaints.length)})
                  </h1>
                  {overview.complaints.length === 0 ? (
                    <p className="text-sm text-slate-600 py-6 text-center">
                      এখনো কোনো অভিযোগ জমা পড়েনি।
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {overview.complaints.map((cmp) => (
                        <div key={cmp.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold">{cmp.id}</span>
                            <select
                              value={cmp.status}
                              onChange={async (e) => {
                                const res = await api.adminUpdateComplaint(adminToken, cmp.id, {
                                  status: e.target.value as ComplaintItem['status'],
                                  adminNote: cmp.adminNote,
                                });
                                setOverview((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        complaints: prev.complaints.map((c) =>
                                          c.id === cmp.id ? res.complaint : c
                                        ),
                                      }
                                    : prev
                                );
                                onNotify('অভিযোগের অবস্থা হালনাগাদ হয়েছে');
                              }}
                              className="px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded bg-white"
                            >
                              <option value="অপেক্ষমাণ">অপেক্ষমাণ</option>
                              <option value="তদন্তাধীন">তদন্তাধীন</option>
                              <option value="সমাধান হয়েছে">সমাধান হয়েছে</option>
                            </select>
                          </div>
                          <p className="text-sm font-bold text-slate-900">{cmp.subject}</p>
                          <p className="text-xs text-slate-600">{cmp.details}</p>
                          <p className="text-xs text-slate-400">
                            {cmp.complainantName} ({cmp.phone}) · {formatBanglaDate(cmp.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 9. Analytics */}
              {currentPage === 'admin-analytics' && overview && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                  <div>
                    <h1 className="text-xl font-bold text-slate-900">বিশ্লেষণ ও পরিসংখ্যান (Analytics)</h1>
                    <p className="text-xs text-slate-600 mt-0.5">
                      ডাটাবেসে থাকা বাস্তব অর্ডার, পরিবহন বুকিং এবং ক্যাটাগরি প্রবণতা
                    </p>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <p className="text-xs text-slate-500">পরিবহন বুকিং</p>
                      <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                        {toBanglaDigits(overview.transportBookings.length)}টি
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <p className="text-xs text-slate-500">রিটার্ন-লোড ট্রিপ</p>
                      <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                        {toBanglaDigits(overview.returnLoads.length)}টি
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <p className="text-xs text-slate-500">সাপোর্ট টিকিট</p>
                      <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                        {toBanglaDigits(overview.supportTickets.length)}টি
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <p className="text-xs text-slate-500">গড় অর্ডার মূল্য</p>
                      <p className="text-xl font-bold text-blue-700 tabular-nums mt-1">
                        {overview.orders.length > 0
                          ? formatBDT(realRevenue / overview.orders.length)
                          : '৳ ০'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 9B. DFH Official Marketplace Admin Control */}
              {currentPage === 'admin-official-market' && (
                <OfficialAdminSection
                  adminToken={adminToken}
                  onSetAdminToken={onSetAdminToken}
                  onCatalogChanged={() => onOfficialCatalogChanged?.()}
                  onNotify={onNotify}
                />
              )}

              {/* 10. Settings */}
              {currentPage === 'admin-settings' && settingsForm && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSavingSettings(true);
                    try {
                      const res = await api.adminUpdateSettings(adminToken, settingsForm);
                      onSettingsUpdated(res.settings);
                      setSettingsForm(res.settings);
                      onNotify('প্ল্যাটফর্ম সেটিংস সংরক্ষিত হয়েছে');
                    } catch (err) {
                      onNotify(err instanceof Error ? err.message : 'সেটিংস সংরক্ষণ করা যায়নি');
                    } finally {
                      setSavingSettings(false);
                    }
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-blue-700" aria-hidden="true" />
                    <h1 className="text-xl font-bold text-slate-900">প্ল্যাটফর্ম সেটিংস</h1>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">সাধারণ ডেলিভারি ফি (৳)</span>
                      <input
                        type="number"
                        min={0}
                        value={settingsForm.standardDeliveryFee}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            standardDeliveryFee: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">ফ্রি ডেলিভারি সীমা (৳)</span>
                      <input
                        type="number"
                        min={0}
                        value={settingsForm.freeDeliveryThreshold}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            freeDeliveryThreshold: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">কমিশন হার (%)</span>
                      <input
                        type="number"
                        min={0}
                        max={25}
                        value={settingsForm.commissionPercent}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            commissionPercent: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">সাপোর্ট নম্বর</span>
                      <input
                        type="text"
                        value={settingsForm.supportPhone}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, supportPhone: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">হোয়াটসঅ্যাপ নম্বর (880...)</span>
                      <input
                        type="text"
                        value={settingsForm.supportWhatsapp}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, supportWhatsapp: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </label>
                    <label className="flex items-center gap-2.5 pt-5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsForm.codEnabled}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, codEnabled: e.target.checked })
                        }
                        className="w-4 h-4 accent-blue-700"
                      />
                      <span className="text-sm font-semibold text-slate-800">
                        ক্যাশ অন ডেলিভারি (COD) সক্রিয় রাখুন
                      </span>
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">প্ল্যাটফর্ম ঘোষণা বার্তা</span>
                    <input
                      type="text"
                      value={settingsForm.announcement}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, announcement: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    {savingSettings ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সংরক্ষণ করুন'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
