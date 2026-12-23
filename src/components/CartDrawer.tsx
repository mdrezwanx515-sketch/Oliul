import React, { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { ALL_DISTRICTS } from '../data/bdConfig';
import type {
  CartItem,
  Order,
  PaymentMethod,
  PlatformSettings,
  Product,
  UserProfile,
} from '../types';
import { formatBDT, toBanglaDigits } from '../utils/format';
import { ProductImage } from './ProductImage';

interface PlaceOrderPayload {
  items: { productId: string; variant: string; quantity: number }[];
  customerName: string;
  phone: string;
  district: string;
  address: string;
  paymentMethod: PaymentMethod;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  userProfile: UserProfile;
  settings: PlatformSettings;
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onPlaceOrder: (payload: PlaceOrderPayload) => Promise<Order>;
  onViewOrders: () => void;
  onBrowseMarketplace: () => void;
  onOpenFullCart: () => void;
  onOrderConfirmed: (order: Order) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'ক্যাশ অন ডেলিভারি (COD)',
  'বিকাশ / নগদ',
  'ব্যাংক ট্রান্সফার',
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  products,
  userProfile,
  settings,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onViewOrders,
  onBrowseMarketplace,
  onOpenFullCart,
  onOrderConfirmed,
}) => {
  const resolvedProfileName =
    userProfile.name && userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : '';

  const [customerName, setCustomerName] = useState(resolvedProfileName);
  const [phone, setPhone] = useState(userProfile.phone);
  const [district, setDistrict] = useState(userProfile.district);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.codEnabled ? 'ক্যাশ অন ডেলিভারি (COD)' : 'বিকাশ / নগদ'
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCustomerName((prev) => prev || resolvedProfileName);
      setPhone((prev) => prev || userProfile.phone);
      setDistrict((prev) => prev || userProfile.district);
      setError('');
    } else {
      setConfirmedOrder(null);
    }
  }, [isOpen, userProfile, resolvedProfileName]);

  if (!isOpen) return null;

  const detailedItems = cart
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
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee =
    subtotal === 0
      ? 0
      : subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.standardDeliveryFee;
  const grandTotal = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setError('অনুগ্রহ করে নাম, মোবাইল নম্বর এবং ডেলিভারি ঠিকানা পূরণ করুন।');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const created = await onPlaceOrder({
        items: detailedItems.map((entry) => ({
          productId: entry.productId,
          variant: entry.variant,
          quantity: entry.quantity,
        })),
        customerName: customerName.trim(),
        phone: phone.trim(),
        district,
        address: address.trim(),
        paymentMethod,
      });
      setConfirmedOrder(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'অর্ডার সম্পন্ন করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="শপিং কার্ট ও চেকআউট"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-700" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">
              {confirmedOrder ? 'অর্ডার নিশ্চিত হয়েছে' : 'আপনার শপিং কার্ট'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!confirmedOrder && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullCart();
                }}
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                পূর্ণ কার্ট পেজ
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="কার্ট বন্ধ করুন"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="space-y-6 py-4">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-blue-700 mx-auto" aria-hidden="true" />
                <h3 className="text-xl font-bold text-slate-900">ধন্যবাদ! আপনার অর্ডার গৃহীত হয়েছে</h3>
                <p className="text-sm text-slate-700">
                  অর্ডার নম্বর:{' '}
                  <span className="font-mono font-bold text-slate-900">{confirmedOrder.id}</span>
                </p>
                <p className="text-sm text-slate-600">
                  মোট বিল{' '}
                  <span className="font-bold tabular-nums">
                    {formatBDT(confirmedOrder.totalAmount)}
                  </span>{' '}
                  ({confirmedOrder.paymentMethod})
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOrderConfirmed(confirmedOrder);
                  }}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                >
                  রসিদ ও ট্র্যাকিং দেখুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewOrders();
                  }}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  আমার অর্ডারসমূহ
                </button>
              </div>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-base font-semibold text-slate-900">আপনার কার্ট বর্তমানে খালি</p>
                <p className="text-sm text-slate-500">
                  মার্কেটপ্লেস থেকে প্রয়োজনীয় পাইকারি বা খুচরা পণ্য কার্টে যোগ করুন।
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseMarketplace();
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                মার্কেটপ্লেসে যান
              </button>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-slate-200">
                {detailedItems.map((entry) => (
                  <li key={`${entry.productId}-${entry.variant}`} className="py-4 flex gap-4">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <ProductImage
                        src={entry.product.image}
                        alt={entry.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <p className="text-sm font-semibold text-slate-900 line-clamp-2">
                        {entry.product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {entry.variant} · {entry.isWholesale ? 'পাইকারি দর' : 'খুচরা দর'}
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center border border-slate-300 rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(entry.productId, entry.variant, -1)}
                            aria-label="পরিমাণ কমান"
                            className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold tabular-nums">
                            {toBanglaDigits(entry.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(entry.productId, entry.variant, 1)}
                            aria-label="পরিমাণ বাড়ান"
                            className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-slate-900 tabular-nums">
                            {formatBDT(entry.lineTotal)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(entry.productId, entry.variant)}
                            aria-label="পণ্য সরান"
                            className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>সাবটোটাল</span>
                  <span className="tabular-nums font-medium text-slate-900">
                    {formatBDT(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    ডেলিভারি চার্জ ({formatBDT(settings.freeDeliveryThreshold)}+ ফ্রি)
                  </span>
                  <span className="tabular-nums font-medium text-slate-900">
                    {deliveryFee === 0 ? 'ফ্রি' : formatBDT(deliveryFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
                  <span>সর্বমোট</span>
                  <span className="tabular-nums">{formatBDT(grandTotal)}</span>
                </div>
              </div>

              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900">ডেলিভারি ও পেমেন্ট তথ্য</h3>

                {error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">ক্রেতার নাম *</span>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700">মোবাইল নম্বর *</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">জেলা</span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    {ALL_DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">পূর্ণ ডেলিভারি ঠিকানা *</span>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="দোকানের নাম, বাজার/রাস্তা, থানা..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </label>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 block">পেমেন্ট মাধ্যম</span>
                  <div className="grid grid-cols-1 gap-2">
                    {PAYMENT_METHODS.map((method) => {
                      const isCodBlocked =
                        method === 'ক্যাশ অন ডেলিভারি (COD)' && !settings.codEnabled;
                      return (
                        <button
                          key={method}
                          type="button"
                          disabled={isCodBlocked}
                          onClick={() => setPaymentMethod(method)}
                          className={`text-left px-3.5 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                            isCodBlocked
                              ? 'opacity-50 cursor-not-allowed border-slate-200 bg-slate-50'
                              : paymentMethod === method
                              ? 'border-blue-700 bg-blue-50 text-blue-950 cursor-pointer'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </form>
            </>
          )}
        </div>

        {!confirmedOrder && detailedItems.length > 0 && (
          <div className="p-4 border-t border-slate-200 bg-white">
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3 px-6 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting
                ? 'অর্ডার সম্পন্ন হচ্ছে...'
                : `অর্ডার নিশ্চিত করুন (${formatBDT(grandTotal)})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
