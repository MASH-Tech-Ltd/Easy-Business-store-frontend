'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { getTranslation } from '@/utils/translations';
import { getContrastTextColor } from '@/utils/themeLabels';
import {
  getProductCardImageUrl,
  rememberLoadedProductImage,
  preloadProductMainImage,
} from '@/utils/imageOptimizer';
import { useProductTracker } from '@/hooks/useProductTracker';

interface CompactProductCardProps {
  product: any;
  theme?: any;
  variant?: 'default' | 'deal';
  badgeLabel?: string;
  className?: string;
}

export default function CompactProductCard08({
  product,
  theme,
  variant = 'default',
  badgeLabel,
  className = '',
}: CompactProductCardProps) {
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
    sourceSection: variant === 'deal' ? 'featured_deals' : 'catalog',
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
  const badgeBg = theme?.discountBadgeColor || '#059669';
  const badgeTextColor = getContrastTextColor(
    badgeBg,
    theme?.discountBadgeTextColor || '#ffffff'
  );
  const currency = theme?.currencySymbol || '৳';

  return (
    <Link
      ref={trackRef}
      onClick={handleProductClick}
      prefetch={false}
      href={`/product/${productSlug}`}
      onMouseEnter={handleMouseEnter}
      onTouchStart={handleMouseEnter}
      className={`group bg-white rounded-xl border border-slate-100 hover:border-orange-200 shadow-xs hover:shadow-md transition-all p-2 sm:p-3 flex flex-col justify-between min-w-0 relative ${className}`}
    >
      {/* Top Badges */}
      <div className="relative aspect-square w-full bg-slate-50 rounded-lg mb-2 flex items-center justify-center overflow-hidden">
        {imageUrl ? (
          <img
            src={getProductCardImageUrl(imageUrl)}
            alt={product.title || 'Product'}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
              isOutOfStock ? 'opacity-50 grayscale' : ''
            }`}
          />
        ) : (
          <span className="text-slate-300 text-[13px] uppercase font-semibold">No Image</span>
        )}

        {/* Top Badges Row (pinned strictly to left & right corners) */}
        {!isOutOfStock && (
          <div className="absolute top-1.5 left-0 right-0 px-1.5 flex items-center justify-between gap-1 z-10 pointer-events-none">
            {variant === 'deal' && savePercent > 0 ? (
              <span className="bg-emerald-600 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs whitespace-nowrap shrink-0">
                {isBn ? `সাশ্রয় ${savePercent}%` : `Save ${savePercent}%`}
              </span>
            ) : badgeLabel ? (
              <span
                style={{ backgroundColor: accentColor, color: buyText }}
                className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs truncate min-w-0"
              >
                {badgeLabel}
              </span>
            ) : (
              <span />
            )}

            {variant === 'deal' ? (
              <span
                style={{ backgroundColor: accentColor, color: buyText }}
                className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs truncate min-w-0"
              >
                {isBn ? 'বিশেষ অফার' : 'Special Offer'}
              </span>
            ) : savePercent > 0 ? (
              <span
                style={{ backgroundColor: badgeBg, color: badgeTextColor }}
                className="px-1.5 sm:px-2 py-0.5 rounded-md shadow-xs text-[9px] sm:text-[10px] font-bold leading-tight whitespace-nowrap shrink-0"
              >
                {isBn ? `সাশ্রয় ${savePercent}%` : `Save ${savePercent}%`}
              </span>
            ) : null}
          </div>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/75 flex items-center justify-center">
            <span className="text-[13px] font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
              {t('outOfStock') || 'Out of Stock'}
            </span>
          </div>
        )}
      </div>

      {/* Title & Price */}
      <div className="flex-1 flex flex-col justify-between gap-1.5">
        <h3
          className="text-[13px] sm:text-[14px] font-medium text-slate-800 line-clamp-2 leading-snug min-h-[2.45rem]"
          style={theme?.titleColor ? { color: theme.titleColor } : undefined}
        >
          {product.title || product.name}
        </h3>

        <div className="flex flex-wrap items-baseline gap-1.5">
          <span
            className="text-[14px] sm:text-[15px] font-extrabold"
            style={{ color: theme?.priceColor || accentColor }}
          >
            {currency}
            {price.toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-[12px] sm:text-[13px] text-slate-400 line-through">
              {currency}
              {product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>

        {/* Action Button */}
        {variant === 'deal' ? (
          <button
            type="button"
            onClick={
              isOutOfStock
                ? (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                : handleBuyNow
            }
            disabled={isOutOfStock}
            style={!isOutOfStock ? { backgroundColor: buyBg, color: buyText } : undefined}
            className={`w-full py-2.5 px-2.5 rounded-md text-[11px] sm:text-[13px] font-semibold flex items-center justify-center gap-1 transition-opacity mt-1 ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'hover:opacity-90 cursor-pointer'
            }`}
          >
            <span>{isOutOfStock ? t('outOfStock') || 'Out of Stock' : isBn ? 'এখনই কিনুন' : 'Buy Now'}</span>
          </button>
        ) : (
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
                ? {
                    borderColor: theme?.buttonColors?.addToCart || accentColor,
                    color: theme?.buttonColors?.addToCart || accentColor,
                  }
                : undefined
            }
            className={`w-full py-2.5 px-2.5 rounded-md border text-[11px] sm:text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-opacity mt-1 ${
              isOutOfStock
                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-white hover:opacity-85 cursor-pointer'
            }`}
          >
            <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">{t('addToCart') || 'Add To Cart'}</span>
          </button>
        )}
      </div>
    </Link>
  );
}
