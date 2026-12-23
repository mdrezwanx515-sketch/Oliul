import React from 'react';
import { Eye, ShoppingCart } from 'lucide-react';
import { Product } from '../types';
import { formatBDT, toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onViewProduct,
  onAddToCart,
}) => {
  const { t } = useLanguage();

  return (
    <article className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onViewProduct(product)}
        className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.district}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                product.dataSource === 'real'
                  ? 'font-semibold text-blue-700'
                  : 'text-slate-500'
              }
            >
              {product.dataSource === 'real' ? t('বাস্তব তথ্য', 'Real Data') : t('ডেমো নমুনা', 'Demo Sample')}
            </span>
          </div>

          <h3 className="text-base font-semibold text-slate-900 leading-snug line-clamp-2">
            <button
              type="button"
              onClick={() => onViewProduct(product)}
              className="text-left hover:text-blue-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              {product.name}
            </button>
          </h3>

          <p className="text-xs text-slate-500 truncate">{product.shopName}</p>
        </div>

        <div className="space-y-4 pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="text-lg font-bold text-slate-900 tabular-nums">
                {formatBDT(product.wholesalePrice)}
              </span>
              <span className="text-xs text-slate-500 ml-1">/ {product.unit}</span>
            </div>
            <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
              {t('খুচরা', 'Retail')} {formatBDT(product.retailPrice)}
            </span>
          </div>

          <p className="text-xs text-blue-700 font-medium tabular-nums">
            {t('পাইকারি সর্বনিম্ন', 'Wholesale min')} {toBanglaDigits(product.minWholesaleQty)}{' '}
            {t('ইউনিট', 'units')} · {t('স্টক', 'Stock')} {toBanglaDigits(product.stock)}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onViewProduct(product)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('পণ্য দেখুন', 'View Product')}</span>
            </button>
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('কার্টে যোগ করুন', 'Add to Cart')}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
