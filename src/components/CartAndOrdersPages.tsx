import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import { ALL_DISTRICTS } from '../data/bdConfig';
import type {
  CartItem,
  DataSource,
  Order,
  PageId,
  PaymentMethod,
  PlatformSettings,
  Product,
  ReviewItem,
  UserProfile,
} from '../types';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { ProductImage } from './ProductImage';

const PAYMENT_METHODS: PaymentMethod[] = [
  'ক্যাশ অন ডেলিভারি (COD)',
  'বিকাশ / নগদ',
  'ব্যাংক ট্রান্সফার',
];

interface CartPageProps {
  cart: CartItem[];
  products: Product[];
  userProfile: UserProfile;
  settings: PlatformSettings;
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onPlaceOrder: (payload: {
    items: { productId: string; variant: string; quantity: number }[];
    customerName: string;
    phone: string;
    district: string;
    address: string;
    paymentMethod: PaymentMethod;
  }) => Promise<Order>;
  onOrderConfirmed: (order: Order) => void;
  onNavigate: (page: PageId) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  cart,
  products,
  userProfile,
  settings,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onOrderConfirmed,
  onNavigate,
}) => {
  const resolvedName =
    userProfile.name && userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : '';

  const [customerName, setCustomerName] = useState(resolvedName);
  const [phone, setPhone] = useState(userProfile.phone);
  const [district, setDistrict] = useState(userProfile.district || 'ঢাকা');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.codEnabled ? 'ক্যাশ অন ডেলিভারি (COD)' : 'বিকাশ / নগদ'
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setCustomerName((prev) => prev || resolvedName);
    setPhone((prev) => prev || userProfile.phone);
  }, [resolvedName, userProfile.phone]);

  const detailedItems = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return null;
          const isWholesale = item.quantity >= product.minWholesaleQty;
          const unitPrice = isWholesale ? product.wholesalePrice : product.retailPrice;
          return {
            ...item,
            product,
            isWholesale,
            unitPrice,
            lineTotal: unitPrice * item.quantity,
          };
        })
        .filter((e): e is NonNullable<typeof e> => e !== null),
    [cart, products]
  );

  const subtotal = detailedItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const deliveryFee =
    subtotal === 0
      ? 0
      : subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.standardDeliveryFee;
  const grandTotal = subtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setError('অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং পূর্ণ ডেলিভারি ঠিকানা লিখুন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const order = await onPlaceOrder({
        items: detailedItems.map((e) => ({
          productId: e.productId,
          variant: e.variant,
          quantity: e.quantity,
        })),
        customerName: customerName.trim(),
        phone: phone.trim(),
        district,
        address: address.trim(),
        paymentMethod,
      });
      onOrderConfirmed(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'অর্ডার সম্পন্ন করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">কার্ট ও ক্যাশ অন ডেলিভারি চেকআউট</h1>
          <p className="text-sm text-slate-600">
            পাইকারি ও খুচরা পণ্যের পরিমাণ যাচাই করে ডেলিভারি ও পেমেন্ট মাধ্যম নির্বাচন করুন
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('marketplace')}
          className="px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
        >
          আরও পণ্য দেখুন
        </button>
      </div>

      {detailedItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
          <p className="text-lg font-bold text-slate-900">আপনার কার্টে কোনো পণ্য নেই</p>
          <p className="text-sm text-slate-600">
            মার্কেটপ্লেস বা ক্যাটাগরি পেজ থেকে প্রয়োজনীয় পণ্য কার্টে যোগ করুন
          </p>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            মার্কেটপ্লেসে যান
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              নির্বাচিত পণ্য ({toBanglaDigits(detailedItems.length)})
            </h2>
            <ul className="divide-y divide-slate-200">
              {detailedItems.map((entry) => (
                <li
                  key={`${entry.productId}-${entry.variant}`}
                  className="py-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    <ProductImage
                      src={entry.product.image}
                      alt={entry.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-sm font-bold text-slate-900">{entry.product.name}</p>
                    <p className="text-xs text-slate-500">
                      {entry.variant} · {entry.isWholesale ? 'পাইকারি দর প্রযোজ্য' : 'খুচরা দর'} ·{' '}
                      {formatBDT(entry.unitPrice)} / {entry.product.unit}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="inline-flex items-center border border-slate-300 rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(entry.productId, entry.variant, -1)}
                          aria-label="পরিমাণ কমান"
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-xs font-bold tabular-nums">
                          {toBanglaDigits(entry.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(entry.productId, entry.variant, 1)}
                          aria-label="পরিমাণ বাড়ান"
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-base font-bold text-slate-900 tabular-nums">
                          {formatBDT(entry.lineTotal)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.productId, entry.variant)}
                          aria-label="পণ্য সরান"
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Checkout Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
          >
            <h2 className="text-lg font-bold text-slate-900">ডেলিভারি ও পেমেন্ট নিশ্চিত করুন</h2>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">ক্রেতা / প্রতিষ্ঠানের নাম *</span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর *</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">ডেলিভারি জেলা</span>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {ALL_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">পূর্ণ ডেলিভারি ঠিকানা *</span>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="দোকান বা গোডাউনের ঠিকানা, বাজার ও থানা..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </label>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 block">পেমেন্ট মাধ্যম</span>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((method) => {
                    const isCodBlocked =
                      method === 'ক্যাশ অন ডেলিভারি (COD)' && !settings.codEnabled;
                    return (
                      <button
                        key={method}
                        type="button"
                        disabled={isCodBlocked}
                        onClick={() => setPaymentMethod(method)}
                        className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                          isCodBlocked
                            ? 'opacity-50 cursor-not-allowed border-slate-200 bg-slate-50'
                            : paymentMethod === method
                            ? 'border-blue-700 bg-blue-50 text-blue-950 cursor-pointer'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'
                        }`}
                      >
                        {method}
                        {isCodBlocked ? ' (সাময়িক বন্ধ)' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>সাবটোটাল</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatBDT(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  ডেলিভারি চার্জ ({formatBDT(settings.freeDeliveryThreshold)}+ ফ্রি)
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {deliveryFee === 0 ? 'ফ্রি' : formatBDT(deliveryFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
                <span>সর্বমোট বিল</span>
                <span className="tabular-nums text-blue-700">{formatBDT(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-6 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting
                ? 'অর্ডার সংরক্ষণ হচ্ছে...'
                : `অর্ডার নিশ্চিত করুন (${formatBDT(grandTotal)})`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

interface OrderConfirmationPageProps {
  order: Order | null;
  onTrackOrder: (orderId: string) => void;
  onNavigate: (page: PageId) => void;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({
  order,
  onTrackOrder,
  onNavigate,
}) => {
  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-center space-y-4">
        <p className="text-lg font-bold text-slate-900">সাম্প্রতিক কোনো অর্ডার রসিদ নেই</p>
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
        >
          আমার অর্ডারসমূহ দেখুন
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-blue-700 mx-auto" aria-hidden="true" />
          <p className="text-xs font-semibold text-blue-700">বাস্তব অর্ডার নিশ্চিত হয়েছে</p>
          <h1 className="text-2xl font-bold text-slate-900">ধন্যবাদ, {order.customerName}!</h1>
          <p className="text-sm text-slate-700">
            অর্ডার আইডি: <span className="font-mono font-bold text-slate-900">{order.id}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-500">ডেলিভারি ঠিকানা</p>
            <p className="font-semibold text-slate-900">
              {order.address}, {order.district}
            </p>
            <p className="text-xs text-slate-600 tabular-nums">মোবাইল: {toBanglaDigits(order.phone)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-500">পেমেন্ট ও COD তথ্য</p>
            <p className="font-semibold text-slate-900">{order.paymentMethod}</p>
            <p className="text-xs text-slate-600">
              COD অবস্থা: {order.codStatus ?? 'অপেক্ষমাণ'}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">পণ্যের চালান তালিকা</h2>
          <ul className="divide-y divide-slate-100 text-sm border border-slate-200 rounded-xl px-4">
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.variant}`}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.variant} · {toBanglaDigits(item.quantity)}টি × {formatBDT(item.unitPrice)}
                  </p>
                </div>
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatBDT(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="pt-2 flex justify-between text-base font-bold text-slate-900">
            <span>সর্বমোট পরিশোধযোগ্য</span>
            <span className="tabular-nums text-blue-700">{formatBDT(order.totalAmount)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <button
            type="button"
            onClick={() => onTrackOrder(order.id)}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            ডেলিভারি ট্র্যাক করুন
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            আমার অর্ডারসমূহ
          </button>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            মার্কেটপ্লেস
          </button>
        </div>
      </div>
    </div>
  );
};

interface MyOrdersPageProps {
  orders: Order[];
  onTrackOrder: (orderId: string) => void;
  onReorder: (order: Order) => void;
  onCancelOrder: (orderId: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const MyOrdersPage: React.FC<MyOrdersPageProps> = ({
  orders,
  onTrackOrder,
  onReorder,
  onCancelOrder,
  onNavigate,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">আমার অর্ডারসমূহ</h1>
          <p className="text-sm text-slate-600">
            সার্ভার ডাটাবেসে সংরক্ষিত আপনার সব বাস্তব ক্রয়ের অর্ডার, COD তথ্য ও ডেলিভারি অবস্থা
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('tracking')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
        >
          <Truck className="w-4 h-4" aria-hidden="true" />
          <span>ডেলিভারি ট্র্যাকিং দেখুন</span>
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <Package className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
          <p className="text-base font-bold text-slate-900">এখনো কোনো বাস্তব অর্ডার করা হয়নি</p>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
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
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-mono font-bold text-slate-900">{order.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-xs text-slate-500">{formatBanglaDate(order.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-xs text-slate-600">{order.paymentMethod}</span>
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
                        {item.variant} · {toBanglaDigits(item.quantity)}টি × {formatBDT(item.unitPrice)}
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
                    গন্তব্য: {order.address}, {order.district} · কুরিয়ার: {order.courierName ?? 'DFH এক্সপ্রেস কার্গো'}
                  </p>
                  <p className="text-base font-bold text-slate-900 tabular-nums">
                    মোট বিল: {formatBDT(order.totalAmount)} (COD: {order.codStatus ?? 'অপেক্ষমাণ'})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onTrackOrder(order.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ডেলিভারি ট্র্যাক করুন</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onReorder(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>পুনরায় অর্ডার</span>
                  </button>
                  {order.status !== 'বাতিল' && order.status !== 'ডেলিভারি সম্পন্ন' && (
                    <button
                      type="button"
                      onClick={() => void onCancelOrder(order.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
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
  );
};

interface DeliveryTrackingPageProps {
  orders: Order[];
  selectedOrderId: string | null;
  onNavigate: (page: PageId) => void;
}

const TRACKING_STEPS: Order['status'][] = [
  'নিশ্চিতকৃত',
  'প্রস্তুত হচ্ছে',
  'পাঠানো হয়েছে',
  'ডেলিভারি সম্পন্ন',
];

export const DeliveryTrackingPage: React.FC<DeliveryTrackingPageProps> = ({
  orders,
  selectedOrderId,
  onNavigate,
}) => {
  const [searchId, setSearchId] = useState(selectedOrderId ?? orders[0]?.id ?? '');

  useEffect(() => {
    if (selectedOrderId) {
      setSearchId(selectedOrderId);
    } else if (!searchId && orders[0]?.id) {
      setSearchId(orders[0].id);
    }
  }, [selectedOrderId, orders, searchId]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id.toLowerCase() === searchId.trim().toLowerCase()) ?? null,
    [orders, searchId]
  );

  const currentStepIndex = activeOrder ? TRACKING_STEPS.indexOf(activeOrder.status) : -1;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">ডেলিভারি ট্র্যাকিং ও COD অবস্থা</h1>
        <p className="text-sm text-slate-600">
          অর্ডার আইডি দিয়ে পণ্যের বর্তমান ধাপ, কুরিয়ার ও ক্যাশ অন ডেলিভারি সংগ্রহের তথ্য দেখুন
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="অর্ডার আইডি লিখুন (যেমন: DFH-123456)"
              className="w-full pl-10 pr-4 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>

          <div className="sm:col-span-5">
            <select
              aria-label="আপনার অর্ডার নির্বাচন করুন"
              value={activeOrder?.id ?? ''}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="">সাম্প্রতিক অর্ডার বাছাই করুন</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} ({o.status})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {activeOrder ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs text-slate-500">অর্ডার নম্বর</p>
              <p className="text-xl font-mono font-bold text-slate-900">{activeOrder.id}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">কুরিয়ার ও ট্র্যাকিং</p>
              <p className="text-sm font-semibold text-blue-700">
                {activeOrder.courierName ?? 'DFH এক্সপ্রেস কার্গো'}
              </p>
            </div>
          </div>

          {activeOrder.status === 'বাতিল' ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-800 font-semibold">
              এই অর্ডারটি বাতিল করা হয়েছে। নোট: {activeOrder.trackingNote ?? 'অর্ডার বাতিল'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {TRACKING_STEPS.map((step, idx) => {
                const done = idx <= currentStepIndex;
                return (
                  <div
                    key={step}
                    className={`p-4 rounded-xl border ${
                      done
                        ? 'border-blue-700 bg-blue-50/70'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-500 tabular-nums">
                      ধাপ {toBanglaDigits(idx + 1)}
                    </p>
                    <p
                      className={`text-sm font-bold mt-1 ${
                        done ? 'text-blue-800' : 'text-slate-500'
                      }`}
                    >
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">সর্বশেষ নোট</p>
              <p className="font-medium text-slate-900 mt-0.5">
                {activeOrder.trackingNote ?? 'ডেলিভারি প্রক্রিয়াধীন'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">গন্তব্য</p>
              <p className="font-medium text-slate-900 mt-0.5">
                {activeOrder.address}, {activeOrder.district}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">COD ও পেমেন্ট</p>
              <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
                {formatBDT(activeOrder.totalAmount)} · {activeOrder.codStatus ?? 'অপেক্ষমাণ'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <ClipboardList className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
          <p className="text-base font-semibold text-slate-900">
            {orders.length === 0
              ? 'এখনো কোনো বাস্তব অর্ডার করা হয়নি'
              : 'নির্বাচিত আইডির সাথে কোনো অর্ডার পাওয়া যায়নি'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            মার্কেটপ্লেস থেকে অর্ডার করুন
          </button>
        </div>
      )}
    </div>
  );
};

interface ReviewsPageProps {
  products: Product[];
  reviews: ReviewItem[];
  userProfile: UserProfile;
  onCreateReview: (payload: {
    productId: string;
    productName: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
}

export const ReviewsPage: React.FC<ReviewsPageProps> = ({
  products,
  reviews,
  userProfile,
  onCreateReview,
}) => {
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [authorName, setAuthorName] = useState(
    userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : ''
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const realCount = reviews.filter((r) => r.dataSource === 'real').length;
  const demoCount = reviews.filter((r) => r.dataSource === 'demo').length;

  const filteredReviews = useMemo(
    () =>
      reviews.filter((r) => (sourceFilter === 'all' ? true : r.dataSource === sourceFilter)),
    [reviews, sourceFilter]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = products.find((p) => p.id === productId);
    if (!chosen || !authorName.trim() || !comment.trim()) {
      setError('পণ্য, আপনার নাম এবং রিভিউ মন্তব্য লিখুন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreateReview({
        productId: chosen.id,
        productName: chosen.name,
        authorName: authorName.trim(),
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'রিভিউ জমা দিতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">ক্রেতাদের রিভিউ ও রেটিং</h1>
          <p className="text-sm text-slate-600">
            পণ্যের বাস্তব ক্রেতা মতামত ও ডেমো নমুনা রিভিউ আলাদাভাবে দেখুন এবং আপনার অভিজ্ঞতা লিখুন
          </p>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setSourceFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              sourceFilter === 'all' ? 'bg-white text-slate-900 font-semibold shadow-sm' : 'text-slate-600'
            }`}
          >
            সব ({toBanglaDigits(reviews.length)})
          </button>
          <button
            type="button"
            onClick={() => setSourceFilter('real')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              sourceFilter === 'real' ? 'bg-white text-blue-800 font-semibold shadow-sm' : 'text-slate-600'
            }`}
          >
            বাস্তব ({toBanglaDigits(realCount)})
          </button>
          <button
            type="button"
            onClick={() => setSourceFilter('demo')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              sourceFilter === 'demo' ? 'bg-white text-slate-900 font-semibold shadow-sm' : 'text-slate-600'
            }`}
          >
            ডেমো ({toBanglaDigits(demoCount)})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          {filteredReviews.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              {sourceFilter === 'real'
                ? 'এখনো কোনো বাস্তব রিভিউ জমা পড়েনি। ডানপাশের ফর্ম থেকে প্রথম রিভিউ দিন।'
                : 'কোনো রিভিউ পাওয়া যায়নি।'}
            </div>
          ) : (
            filteredReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-slate-900 text-sm">{rev.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        rev.dataSource === 'real' ? 'font-semibold text-blue-700' : 'text-slate-500'
                      }
                    >
                      {rev.dataSource === 'real' ? 'বাস্তব রিভিউ' : 'ডেমো নমুনা'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                </div>
                <p className="text-xs font-semibold text-blue-700">{rev.productName}</p>
                <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                <p className="text-xs text-slate-400">{formatBanglaDate(rev.createdAt)}</p>
              </article>
            ))
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">নতুন বাস্তব রিভিউ জমা দিন</h2>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">পণ্য নির্বাচন করুন</span>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">আপনার নাম *</span>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="আপনার নাম"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">রেটিং</span>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value={5}>৫ তারকা</option>
              <option value={4}>৪ তারকা</option>
              <option value={3}>৩ তারকা</option>
              <option value={2}>২ তারকা</option>
              <option value={1}>১ তারকা</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">আপনার মতামত *</span>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="পণ্যের মান ও ডেলিভারি সম্পর্কে লিখুন..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {submitting ? 'সংরক্ষণ হচ্ছে...' : 'রিভিউ প্রকাশ করুন'}
          </button>
        </form>
      </div>
    </div>
  );
};
