import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Clock,
  Factory,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Send,
  ShieldCheck,
  Store,
} from 'lucide-react';
import type { PageId, Product, Shop, UserProfile } from '../types';
import { toBanglaDigits } from '../utils/format';
import { ProductCard } from './ProductCard';

interface ShopDetailPageProps {
  shop: Shop | null;
  products: Product[];
  userProfile: UserProfile;
  onBack: () => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onSendInquiry: (payload: {
    shopId: string;
    shopName: string;
    senderName: string;
    senderPhone: string;
    message: string;
  }) => Promise<void>;
  onNavigate: (page: PageId) => void;
  onOpenShopMap?: (shopId: string) => void;
}

export const ShopDetailPage: React.FC<ShopDetailPageProps> = ({
  shop,
  products,
  userProfile,
  onBack,
  onViewProduct,
  onAddToCart,
  onSendInquiry,
  onNavigate,
  onOpenShopMap,
}) => {
  const [senderName, setSenderName] = useState(
    userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : ''
  );
  const [senderPhone, setSenderPhone] = useState(userProfile.phone);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!shop) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center space-y-4">
        <p className="text-lg font-bold text-slate-900">নির্বাচিত দোকান বা কারখানা পাওয়া যায়নি</p>
        <button
          type="button"
          onClick={() => onNavigate('shops')}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
        >
          দোকান তালিকায় ফিরে যান
        </button>
      </div>
    );
  }

  const shopProducts = products.filter((p) => p.shopId === shop.id);
  const whatsappDigits =
    shop.whatsapp || `88${shop.phone.replace(/[^0-9]/g, '')}`;
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম, DFH ব্যবসায়ী BD থেকে "${shop.name}"-এর পাইকারি পণ্য সম্পর্কে যোগাযোগ করছি।`
  )}`;

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderPhone.trim() || !message.trim()) {
      setError('অনুগ্রহ করে নাম, মোবাইল নম্বর এবং আপনার বার্তা লিখুন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onSendInquiry({
        shopId: shop.id,
        shopName: shop.name,
        senderName: senderName.trim(),
        senderPhone: senderPhone.trim(),
        message: message.trim(),
      });
      setMessage('');
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'বার্তা পাঠাতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>দোকান তালিকায় ফিরে যান</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-blue-700">{shop.businessType}</span>
          <span aria-hidden="true">·</span>
          <span>{shop.category}</span>
          <span aria-hidden="true">·</span>
          <span>{shop.dataSource === 'real' ? 'বাস্তব নিবন্ধিত' : 'ডেমো নমুনা'}</span>
        </div>
      </div>

      {/* Shop Header + Factory Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                {shop.businessType === 'উৎপাদক' ? (
                  <Factory className="w-6 h-6" aria-hidden="true" />
                ) : (
                  <Store className="w-6 h-6" aria-hidden="true" />
                )}
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl font-bold text-slate-900">{shop.name}</h1>
                <p className="text-xs text-slate-500">
                  স্বত্বাধিকারী: {shop.owner} · প্রতিষ্ঠিত {shop.establishedYear} ·{' '}
                  {shop.verifiedStatus ?? 'যাচাইকৃত'}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{shop.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-sm">
              <div className="flex items-start gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {shop.address}, {shop.district} ({shop.division} বিভাগ)
                </span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <Clock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{shop.openingHours}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`tel:${shop.phone.replace(/-/g, '')}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg tabular-nums"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>কল করুন: {toBanglaDigits(shop.phone)}</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>হোয়াটসঅ্যাপে কথা বলুন</span>
              </a>

              <button
                type="button"
                onClick={() => (onOpenShopMap ? onOpenShopMap(shop.id) : onNavigate('shop-map'))}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>ম্যাপ অবস্থান প্রিভিউ</span>
              </button>
            </div>
          </div>

          {/* Manufacturer / Factory Details Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Factory className="w-5 h-5 text-blue-700" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-900">উৎপাদক ও কারখানার বিস্তারিত তথ্য</h2>
            </div>

            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  <span>উৎপাদন / সরবরাহ ক্ষমতা</span>
                </dt>
                <dd className="font-medium text-slate-900">
                  {shop.factoryCapacity ?? 'চাহিদা অনুযায়ী নিয়মিত পাইকারি সরবরাহ'}
                </dd>
              </div>
              <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  <span>সর্বনিম্ন কারখানা অর্ডার (MOQ)</span>
                </dt>
                <dd className="font-medium text-slate-900">
                  {shop.minFactoryOrder ?? 'আলোচনা সাপেক্ষে নমনীয়'}
                </dd>
              </div>
              <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  <span>মান সনদ ও নিবন্ধন</span>
                </dt>
                <dd className="font-medium text-slate-900">
                  {shop.certifications ?? 'বাংলাদেশ অভ্যন্তরীণ বাণিজ্য মানদণ্ড'}
                </dd>
              </div>
              <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-slate-500">৬৪ জেলা ডেলিভারি</dt>
                <dd className="font-semibold text-blue-700">
                  {shop.deliveryAvailable ? 'সারাদেশে ট্রাক ও কুরিয়ারে পাঠানো হয়' : 'সরাসরি সংগ্রহ'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Direct Inquiry Form */}
        <form
          onSubmit={handleInquiry}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">সরাসরি কোটেশন বা বার্তা পাঠান</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              কারখানা বা পাইকারি দরের জন্য সরাসরি এই দোকানে বার্তা পাঠান
            </p>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          {sent && (
            <p className="text-xs text-blue-900 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
              আপনার বার্তা সফলভাবে পাঠানো হয়েছে। আপনার অ্যাকাউন্টে এটি সংরক্ষিত রয়েছে।
            </p>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">আপনার নাম *</span>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর *</span>
            <input
              type="tel"
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">প্রয়োজনীয় পণ্যের বিবরণ *</span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="কত পরিমাণ পণ্য প্রয়োজন, কাস্টম ব্র্যান্ডিং বা ডেলিভারি জেলা উল্লেখ করুন..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'পাঠানো হচ্ছে...' : 'কোটেশন বার্তা পাঠান'}</span>
          </button>
        </form>
      </div>

      {/* Shop's Product Catalog */}
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <h2 className="text-xl font-bold text-slate-900">
          এই দোকানের পণ্যসমূহ ({toBanglaDigits(shopProducts.length)})
        </h2>

        {shopProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            এই দোকানের নামে এখনো কোনো পণ্য তালিকাভুক্ত হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shopProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewProduct={onViewProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
