import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Factory,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Store,
} from 'lucide-react';
import type { PageId, Product, ReviewItem, Shop, UserProfile } from '../types';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductDetailsPageProps {
  product: Product | null;
  shop: Shop | null;
  reviews: ReviewItem[];
  isSaved: boolean;
  userProfile: UserProfile;
  onBack: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onBuyNow: (product: Product, variant: string, quantity: number) => void;
  onToggleSave: (productId: string) => void;
  onOpenShopDetail: (shopId: string) => void;
  onCreateReview: (payload: {
    productId: string;
    productName: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({
  product,
  shop,
  reviews,
  isSaved,
  userProfile,
  onBack,
  onAddToCart,
  onBuyNow,
  onToggleSave,
  onOpenShopDetail,
  onCreateReview,
  onNavigate,
}) => {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [authorName, setAuthorName] = useState(
    userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : ''
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? 'স্ট্যান্ডার্ড');
      setQuantity(1);
    }
  }, [product]);

  const productReviews = useMemo(
    () => (product ? reviews.filter((r) => r.productId === product.id) : []),
    [reviews, product]
  );

  const avgRating = useMemo(() => {
    if (productReviews.length === 0) return 0;
    return (
      productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
    );
  }, [productReviews]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center space-y-4">
        <p className="text-lg font-bold text-slate-900">কোনো পণ্য নির্বাচিত হয়নি</p>
        <button
          type="button"
          onClick={() => onNavigate('marketplace')}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
        >
          মার্কেটপ্লেস দেখুন
        </button>
      </div>
    );
  }

  const isWholesale = quantity >= product.minWholesaleQty;
  const activeUnitPrice = isWholesale ? product.wholesalePrice : product.retailPrice;
  const totalPrice = activeUnitPrice * quantity;

  const whatsappDigits =
    shop?.whatsapp ||
    (shop?.phone ? `88${shop.phone.replace(/[^0-9]/g, '')}` : '8801700001234');
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম, আমি DFH ব্যবসায়ী BD থেকে "${product.name}" সম্পর্কে পাইকারি তথ্য জানতে চাই।`
  )}`;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) {
      setReviewError('অনুগ্রহ করে আপনার নাম ও রিভিউ মন্তব্য লিখুন।');
      return;
    }
    setReviewSubmitting(true);
    setReviewError('');
    try {
      await onCreateReview({
        productId: product.id,
        productName: product.name,
        authorName: authorName.trim(),
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'রিভিউ সংরক্ষণ করা যায়নি');
    } finally {
      setReviewSubmitting(false);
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
          <span>ফিরে যান</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.district}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              product.dataSource === 'real' ? 'font-semibold text-blue-700' : 'text-slate-500'
            }
          >
            {product.dataSource === 'real' ? 'বাস্তব পণ্য' : 'ডেমো নমুনা'}
          </span>
        </div>
      </div>

      {/* Main Product Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Image & Specifications */}
        <div className="lg:col-span-6 space-y-6">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
            <ProductImage
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">পণ্যের প্রযুক্তিগত বিবরণী</h2>
            <dl className="divide-y divide-slate-100 text-sm">
              {product.specs.map((spec) => (
                <div key={spec.label} className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-500">{spec.label}</dt>
                  <dd className="font-medium text-slate-900 text-right">{spec.value}</dd>
                </div>
              ))}
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500">বর্তমান স্টক</dt>
                <dd className="font-semibold text-blue-700 tabular-nums">
                  {toBanglaDigits(product.stock)} {product.unit}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Purchase Controls & Shop/Factory Links */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <button
                type="button"
                onClick={() => onOpenShopDetail(product.shopId)}
                className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                <Store className="w-4 h-4" aria-hidden="true" />
                <span>{product.shopName}</span>
              </button>

              {productReviews.length > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-slate-700 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                  <span>
                    {toBanglaDigits(avgRating.toFixed(1))} ({toBanglaDigits(productReviews.length)}টি রিভিউ)
                  </span>
                </span>
              )}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
          </div>

          {/* Pricing Tiers */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className={`p-4 rounded-xl border transition-colors ${
                !isWholesale
                  ? 'border-blue-700 bg-blue-50/50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <p className="text-xs text-slate-600">খুচরা মূল্য</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                {formatBDT(product.retailPrice)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                ১ – {toBanglaDigits(Math.max(1, product.minWholesaleQty - 1))} {product.unit}
              </p>
            </div>

            <div
              className={`p-4 rounded-xl border transition-colors ${
                isWholesale
                  ? 'border-blue-700 bg-blue-50/50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <p className="text-xs text-blue-700 font-semibold">পাইকারি মূল্য</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                {formatBDT(product.wholesalePrice)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                সর্বনিম্ন {toBanglaDigits(product.minWholesaleQty)} {product.unit}
              </p>
            </div>
          </div>

          {/* Variant Picker */}
          {product.variants.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">ভ্যারিয়েন্ট নির্বাচন করুন</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Stepper */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">পরিমাণ ({product.unit})</span>
              {!isWholesale && (
                <button
                  type="button"
                  onClick={() => setQuantity(product.minWholesaleQty)}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  পাইকারি রেটে {toBanglaDigits(product.minWholesaleQty)}টি নিন
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="পরিমাণ কমান"
                  className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold text-slate-900 tabular-nums">
                  {toBanglaDigits(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="পরিমাণ বাড়ান"
                  className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-500">
                  মোট ({isWholesale ? 'পাইকারি দর' : 'খুচরা দর'})
                </p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {formatBDT(totalPrice)}
                </p>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => onAddToCart(product, selectedVariant, quantity)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>কার্টে যোগ করুন</span>
            </button>

            <button
              type="button"
              onClick={() => onBuyNow(product, selectedVariant, quantity)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>এখনই অর্ডার করুন (COD)</span>
            </button>
          </div>

          {/* Shop, Factory, Save & WhatsApp Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onOpenShopDetail(product.shopId)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <Factory className="w-3.5 h-3.5" aria-hidden="true" />
              <span>দোকান ও কারখানা</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>হোয়াটসঅ্যাপ যোগাযোগ</span>
            </a>

            <button
              type="button"
              onClick={() => onToggleSave(product.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${isSaved ? 'fill-blue-700 text-blue-700' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'সংরক্ষিত' : 'সংরক্ষণ করুন'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Product Reviews & Ratings */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4 border-t border-slate-200">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              ক্রেতাদের রিভিউ ও রেটিং ({toBanglaDigits(productReviews.length)})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              সব রিভিউ দেখুন
            </button>
          </div>

          {productReviews.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
              এই পণ্যের জন্য এখনো কোনো রিভিউ জমা পড়েনি। প্রথম বাস্তব রিভিউ দিন।
            </div>
          ) : (
            <div className="space-y-3">
              {productReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-bold text-slate-900">{rev.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`text-xs font-semibold ${
                          rev.dataSource === 'real' ? 'text-blue-700' : 'text-slate-500'
                        }`}
                      >
                        {rev.dataSource === 'real' ? 'বাস্তব রিভিউ' : 'ডেমো নমুনা'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                  <p className="text-xs text-slate-400">{formatBanglaDate(rev.createdAt)}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">আপনার বাস্তব রিভিউ লিখুন</h3>
            <p className="text-xs text-slate-500 mt-0.5">সার্ভার ডাটাবেসে সংরক্ষিত হবে</p>
          </div>

          {reviewError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {reviewError}
            </p>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">আপনার নাম *</span>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="আপনার নাম বা দোকানের নাম"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">রেটিং (১–৫ তারকা)</span>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value={5}>৫ - অসাধারণ মান</option>
              <option value={4}>৪ - ভালো মান</option>
              <option value={3}>৩ - মোটামুটি</option>
              <option value={2}>২ - উন্নতি প্রয়োজন</option>
              <option value={1}>১ - অসন্তোষজনক</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">মন্তব্য *</span>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="পণ্যের মান, প্যাকিং ও ডেলিভারি অভিজ্ঞতা লিখুন..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <button
            type="submit"
            disabled={reviewSubmitting}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {reviewSubmitting ? 'জমা হচ্ছে...' : 'রিভিউ প্রকাশ করুন'}
          </button>
        </form>
      </section>
    </div>
  );
};
