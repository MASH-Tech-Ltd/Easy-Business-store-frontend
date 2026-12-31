'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ShoppingCart, Zap } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { getTranslation } from '@/utils/translations';
import { formatDiscountBadge, getContrastTextColor } from '@/utils/themeLabels';
import {
  getProductCardImageUrl,
  rememberLoadedProductImage,
  preloadProductMainImage,
} from '@/utils/imageOptimizer';
import { useProductTracker } from '@/hooks/useProductTracker';

export default function ProductCard07({
  product,
  isList = false,
  isBestSelling = false,
  badgeText,
  theme,
}: {
  product: any;
  isList?: boolean;
  isBestSelling?: boolean;
  badgeText?: string;
  theme?: any;
}) {
  const language = theme?.language || 'en';
  const t = (key: any) => getTranslation(language || 'en', key);

  const { addToCart } = useCart();
  const router = useRouter();

  const imageUrl =
    product.images?.[0]?.secure_url ||
    product.image?.secure_url ||
    product.image ||
    '';
  const price = product.discountedPrice || product.originalPrice || product.price || 0;
  const hasDiscount = product.originalPrice && product.originalPrice > price;
  const productSlug = product.slug || product._id || product.id;
  const productId = product._id || product.id;

  const { trackRef, handleProductClick } = useProductTracker({
    productId,
    tenantId: product.tenantId,
    sourceSection: isBestSelling ? 'bestselling' : isList ? 'listing' : 'catalog',
  });

  const handleMouseEnter = () => {
    if (imageUrl) {
      rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl));
      preloadProductMainImage(imageUrl);
    }
    try {
      router.prefetch(`/product/${productSlug}`);
    } catch {}
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(
      {
        id: productId,
        title: product.title || product.name,
        price,
        image: imageUrl,
        tenantId: product.tenantId || 'main',
      },
      1
    );
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(
      {
        id: productId,
        title: product.title || product.name,
        price,
        image: imageUrl,
        tenantId: product.tenantId || 'main',
      },
      1
    );
    router.push('/checkout');
  };

  const isOutOfStock =
    product.isOutOfStock === true ||
    product.inStock === false ||
    product.status === 'out_of_stock' ||
    (typeof product.stock === 'number' && product.stock <= 0) ||
    (typeof product.quantity === 'number' && product.quantity <= 0);

  const displayBadge = useMemo(() => {
    if (isOutOfStock) return language === 'bn' ? 'স্টকে নেই' : 'Out of Stock';
    if (hasDiscount) {
      return formatDiscountBadge({
        theme,
        language,
        originalPrice: product.originalPrice,
        price,
        saveAmount: product.saveAmount,
      });
    }
    if (badgeText) return badgeText;
    if (product.badgeText) return product.badgeText;
    if (product.badge) return product.badge;
    if (isBestSelling) return language === 'bn' ? 'বেস্ট সেলার' : 'Best Seller';
    return '';
  }, [isOutOfStock, hasDiscount, badgeText, product.badgeText, product.badge, isBestSelling, language, theme, product.originalPrice, price, product.saveAmount]);

  const addBg = theme?.buttonColors?.addToCart || theme?.primaryColor || '#2563eb';
  const addText = getContrastTextColor(addBg, theme?.buttonColors?.addToCartText || theme?.primaryTextColor);
  const buyBg = theme?.buttonColors?.buyNow || theme?.primaryColor || '#0f172a';
  const buyText = getContrastTextColor(buyBg, theme?.buttonColors?.buyNowText || theme?.primaryTextColor);
  const badgeBg = theme?.discountBadgeColor || theme?.primaryColor || '#dc2626';
  const badgeTextColor = getContrastTextColor(badgeBg, theme?.discountBadgeTextColor || theme?.primaryTextColor);

  if (isList) {
    return (
      <Link
        ref={trackRef}
        onClick={handleProductClick}
        prefetch={false}
        href={`/product/${productSlug}`}
        onMouseEnter={handleMouseEnter}
        onTouchStart={handleMouseEnter}
        className="group flex flex-col sm:flex-row bg-white rounded-xl overflow-hidden border border-slate-200 hover:border-slate-300 transition-colors"
      >
        <div className="w-full sm:w-52 aspect-square bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden relative">
          {displayBadge && (
            <span
              style={{ backgroundColor: badgeBg, color: badgeTextColor }}
              className="absolute top-2.5 left-2.5 text-[10px] font-bold px-2 py-0.5 rounded-md z-10"
            >
              {displayBadge}
            </span>
          )}
          {imageUrl ? (
            <img
              src={getProductCardImageUrl(imageUrl)}
              alt={product.title || 'Product'}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover ${isOutOfStock ? 'opacity-60 grayscale' : ''}`}
            />
          ) : (
            <span className="text-slate-300 text-xs uppercase">No image</span>
          )}
        </div>

        <div className="flex flex-col flex-1 p-3.5 sm:p-5 justify-between gap-3">
          <div>
            {product.category?.name && (
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                {product.category.name}
              </span>
            )}
            <h3
              className="font-heading text-sm sm:text-base font-semibold text-slate-900 line-clamp-2"
              style={theme?.titleColor ? { color: theme.titleColor } : undefined}
            >
              {product.title || product.name}
            </h3>
            {product.shortDescription && (
              <p className="text-xs text-slate-500 line-clamp-2 mt-1.5">{product.shortDescription}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex items-baseline gap-2">
              <span
                className="font-bold text-base sm:text-lg text-slate-900"
                style={{ color: theme?.priceColor || theme?.primaryColor || '#0f172a' }}
              >
                {theme?.currencySymbol || '৳'} {price.toLocaleString()}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through">
                  {theme?.currencySymbol || '৳'} {product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart}
                disabled={isOutOfStock}
                style={!isOutOfStock ? { backgroundColor: addBg, color: addText } : undefined}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-opacity ${
                  isOutOfStock ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'hover:opacity-90 cursor-pointer'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>{t('addToCart') || 'Add to Cart'}</span>
              </button>
              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  style={{ backgroundColor: buyBg, color: buyText }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1 hover:opacity-90 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'অর্ডার করুন' : 'Buy Now'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      ref={trackRef}
      onClick={handleProductClick}
      prefetch={false}
      href={`/product/${productSlug}`}
      onMouseEnter={handleMouseEnter}
      onTouchStart={handleMouseEnter}
      className="group flex flex-col bg-white rounded-xl border border-slate-200 hover:border-slate-300 overflow-hidden transition-colors h-full"
    >
      {/* Square Image Box */}
      <div className="relative aspect-square bg-slate-50 overflow-hidden border-b border-slate-100">
        {displayBadge && (
          <span
            style={{ backgroundColor: badgeBg, color: badgeTextColor }}
            className="absolute top-2 left-2 z-10 text-[9px] sm:text-[11px] font-bold px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-md whitespace-nowrap"
          >
            {displayBadge}
          </span>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-20 pointer-events-none">
            <span className="bg-slate-900 text-white text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-md">
              {language === 'bn' ? 'স্টকে নেই' : 'Out of Stock'}
            </span>
          </div>
        )}

        {imageUrl ? (
          <img
            src={getProductCardImageUrl(imageUrl)}
            alt={product.title || 'Product'}
            loading="lazy"
            decoding="async"
            onLoad={() => rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
              isOutOfStock ? 'opacity-60 grayscale' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 text-[10px] uppercase">
            No image
          </div>
        )}
      </div>

      {/* Product Details + Always-Accessible Compact Actions */}
      <div className="p-2 sm:p-3 flex flex-col flex-1 justify-between gap-2">
        <div>
          {product.category?.name && (
            <span className="text-[9px] sm:text-[10px] font-medium text-slate-400 uppercase tracking-wide block truncate mb-0.5">
              {product.category.name}
            </span>
          )}

          <h3
            className="font-heading text-[11px] sm:text-sm font-semibold text-slate-900 line-clamp-2 leading-snug min-h-[2rem] sm:min-h-[2.5rem]"
            style={theme?.titleColor ? { color: theme.titleColor } : undefined}
          >
            {product.title || product.name}
          </h3>

          <div className="flex flex-wrap items-baseline gap-1.5 mt-1">
            <span
              className="font-bold text-xs sm:text-base text-slate-900"
              style={{ color: theme?.priceColor || theme?.primaryColor || '#0f172a' }}
            >
              {theme?.currencySymbol || '৳'} {price.toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                {theme?.currencySymbol || '৳'} {product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 pt-1 min-w-0">
          <button
            type="button"
            onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart}
            disabled={isOutOfStock}
            style={!isOutOfStock ? { backgroundColor: addBg, color: addText } : undefined}
            className={`flex-1 min-w-0 py-1.5 sm:py-2 px-1.5 sm:px-2 rounded-lg text-[10px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-opacity ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'hover:opacity-90 cursor-pointer'
            }`}
          >
            <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">{t('addToCart') || 'Add to Cart'}</span>
          </button>

          {!isOutOfStock && (
            <button
              type="button"
              onClick={handleBuyNow}
              style={{ backgroundColor: buyBg, color: buyText }}
              title={language === 'bn' ? 'এখনই কিনুন' : 'Buy Now'}
              className="p-1.5 sm:px-2.5 sm:py-2 rounded-lg text-[10px] sm:text-xs font-semibold flex items-center justify-center hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
