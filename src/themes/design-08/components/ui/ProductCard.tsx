'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Flame } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { getTranslation } from '@/utils/translations';
import { getContrastTextColor } from '@/utils/themeLabels';
import {
  getProductCardImageUrl,
  rememberLoadedProductImage,
  preloadProductMainImage,
} from '@/utils/imageOptimizer';
import { useProductTracker } from '@/hooks/useProductTracker';

interface ProductCardProps {
  product: any;
  isList?: boolean;
  isBestSelling?: boolean;
  badgeText?: string;
  theme?: any;
}

export default function ProductCard08({
  product,
  isList = false,
  isBestSelling = false,
  badgeText,
  theme,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const router = useRouter();
  const language = theme?.language || 'bn';
  const t = (key: any) => getTranslation(language || 'en', key);
  const isBn = language === 'bn';

  const productId = product._id || product.id;
  const productSlug = product.slug || productId;

  const { trackRef, handleProductClick } = useProductTracker({
    productId,
    tenantId: product.tenantId,
    sourceSection: isBestSelling ? 'bestselling' : isList ? 'listing' : 'catalog',
  });

  const getProductImage = () => {
    if (product.images && product.images.length > 0) {
      const firstImg = product.images[0];
      return typeof firstImg === 'string' ? firstImg : firstImg?.secure_url || firstImg?.url;
    }
    if (product.image) {
      return typeof product.image === 'string'
        ? product.image
        : product.image?.secure_url || product.image?.url;
    }
    return '';
  };

  const imageUrl = getProductImage();

  const handleMouseEnter = () => {
    if (imageUrl) {
      rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl));
      preloadProductMainImage(imageUrl);
    }
    try {
      router.prefetch(`/product/${productSlug}`);
    } catch {}
  };

  const price = product.discountedPrice || product.originalPrice || product.price || 0;
  const hasDiscount = product.originalPrice && product.originalPrice > price;
  const saveAmount = hasDiscount ? Math.round(product.originalPrice - price) : 0;
  const savePercent =
    hasDiscount && product.originalPrice > 0
      ? Math.round(((product.originalPrice - price) / product.originalPrice) * 100)
      : 0;

  const isOutOfStock =
    product.stock !== undefined && product.stock !== null && product.stock <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart({
      id: productId,
      productId,
      title: product.title || product.name,
      price,
      image: imageUrl || '',
      tenantId: product.tenantId || '',
      maxStock: product.stock,
    });
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart({
      id: productId,
      productId,
      title: product.title || product.name,
      price,
      image: imageUrl || '',
      tenantId: product.tenantId || '',
      maxStock: product.stock,
    });
    router.push('/checkout');
  };

  const accentColor = theme?.primaryColor || '#ea580c';
  const buyBg = theme?.buttonColors?.buyNow || accentColor;
  const buyText = getContrastTextColor(
    buyBg,
    theme?.buttonColors?.buyNowText || theme?.primaryTextColor
  );
  const addBg = theme?.buttonColors?.addToCart;
  const addText = addBg
    ? getContrastTextColor(addBg, theme?.buttonColors?.addToCartText || theme?.primaryTextColor)
    : accentColor;
  const badgeBg = theme?.discountBadgeColor || '#059669';
  const badgeTextColor = getContrastTextColor(
    badgeBg,
    theme?.discountBadgeTextColor || '#ffffff'
  );
  const currency = theme?.currencySymbol || '৳';
  const topTag = badgeText || (isBestSelling ? (isBn ? 'বেস্ট সেলিং' : 'Best Selling') : '');

  return (
    <Link
      ref={trackRef}
      onClick={handleProductClick}
      prefetch={false}
      href={`/product/${productSlug}`}
      onMouseEnter={handleMouseEnter}
      onTouchStart={handleMouseEnter}
      className={`group relative flex flex-row items-center bg-white rounded-xl border border-slate-100 hover:border-orange-200 shadow-xs hover:shadow-md transition-all p-2.5 sm:p-4 gap-2.5 sm:gap-4 min-w-0 ${
        isList ? 'w-full' : ''
      }`}
    >
      {/* Top-right Best Selling / Custom Tag */}
      {topTag && !isOutOfStock && (
        <span
          style={{ backgroundColor: accentColor, color: buyText }}
          className="absolute top-0 right-0 z-10 inline-flex items-center gap-1 text-[12px] sm:text-[14px] font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-bl-lg rounded-tr-xl shadow-xs"
        >
          <Flame className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
          <span>{topTag}</span>
        </span>
      )}

      {/* Left Image + Circular Discount Badge */}
      <div className="relative w-24 h-24 sm:w-36 sm:h-36 md:w-40 md:h-40 shrink-0 rounded-lg bg-slate-50 flex items-center justify-center overflow-visible">
        {imageUrl ? (
          <img
            src={getProductCardImageUrl(imageUrl)}
            alt={product.title || 'Product'}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 rounded-lg ${
              isOutOfStock ? 'opacity-50 grayscale' : ''
            }`}
          />
        ) : (
          <span className="text-slate-300 text-[13px] uppercase font-semibold">No Image</span>
        )}

        {/* Discount Pill Badge */}
        {savePercent > 0 && !isOutOfStock && (
          <span
            style={{ backgroundColor: badgeBg, color: badgeTextColor }}
            className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md shadow-xs text-[13px] sm:text-[14px] font-bold leading-tight whitespace-nowrap z-10"
          >
            {isBn ? `সাশ্রয় ${savePercent}%` : `Save ${savePercent}%`}
          </span>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/75 rounded-lg flex items-center justify-center z-10">
            <span className="text-[12px] sm:text-[14px] font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
              {t('outOfStock') || 'Out of Stock'}
            </span>
          </div>
        )}
      </div>

      {/* Right Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5 sm:gap-2 pt-1 sm:pt-2">
        <h3
          className="font-heading text-[15px] sm:text-[18px] font-semibold text-slate-800 line-clamp-2 leading-snug pr-10 sm:pr-14"
          style={theme?.titleColor ? { color: theme.titleColor } : undefined}
        >
          {product.title || product.name}
        </h3>

        {/* Price Row */}
        <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
          <span
            className="text-[17px] sm:text-[19px] font-extrabold"
            style={{ color: theme?.priceColor || accentColor }}
          >
            {currency}
            {price.toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-[14px] sm:text-[17px] text-slate-400 line-through">
              {currency}
              {product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>

        {/* Green Save Pill */}
        {saveAmount > 0 && (
          <div>
            <span className="inline-block bg-lime-100 text-lime-800 text-[12px] sm:text-[14px] font-semibold px-2 py-0.5 rounded-full">
              {isBn
                ? `সাশ্রয় ${currency}${saveAmount.toLocaleString()}`
                : `Save ${currency}${saveAmount.toLocaleString()}`}
            </span>
          </div>
        )}

        {/* Side-by-side Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 pt-1 min-w-0">
          <button
            type="button"
            onClick={
              isOutOfStock
                ? (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                : handleAddToCart
            }
            disabled={isOutOfStock}
            style={
              !isOutOfStock
                ? addBg
                  ? { backgroundColor: addBg, color: addText, borderColor: addBg }
                  : { borderColor: accentColor, color: accentColor }
                : undefined
            }
            className={`flex-1 min-w-0 py-2 sm:py-2.5 px-2 sm:px-3 rounded-md border text-[11px] sm:text-[13px] font-semibold flex items-center justify-center gap-1 transition-colors ${
              isOutOfStock
                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-white hover:bg-orange-50 cursor-pointer'
            }`}
          >
            <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">{t('addToCart') || 'Add To Cart'}</span>
          </button>

          {!isOutOfStock && (
            <button
              type="button"
              onClick={handleBuyNow}
              style={{ backgroundColor: buyBg, color: buyText }}
              className="flex-1 min-w-0 py-2 sm:py-2.5 px-2 sm:px-3 rounded-md text-[11px] sm:text-[13px] font-semibold flex items-center justify-center gap-1 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">{isBn ? 'অর্ডার করুন' : 'Buy now'}</span>
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
