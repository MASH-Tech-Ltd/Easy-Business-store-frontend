'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { getTranslation } from '@/utils/translations';
import { formatDiscountBadge, getThemeLabel, getContrastTextColor } from '@/utils/themeLabels';
import {
  getProductCardImageUrl,
  rememberLoadedProductImage,
  preloadProductMainImage,
} from '@/utils/imageOptimizer';
import { useProductTracker } from '@/hooks/useProductTracker';

export default function ProductCard04({ product, isList = false, isBestSelling = false, theme, language = 'en' }: { product: any; isList?: boolean; isBestSelling?: boolean; theme?: any, language?: string }) {
  const t = (key: any) => getTranslation(language, key);
  const { addToCart } = useCart();
  const router = useRouter();

  const imageUrl = product.images?.[0]?.secure_url || product.image?.secure_url || product.image || '';
  const price = product.discountedPrice || product.originalPrice || product.price || 0;
  const hasDiscount = product.originalPrice && product.originalPrice > price;
  const savePercent = hasDiscount
    ? Math.round(((product.originalPrice - price) / product.originalPrice) * 100)
    : 0;
  const productSlug = product.slug || product._id || product.id;
  const productId = product._id || product.id;
  const addToCartColor = theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827';

  const { trackRef, handleProductClick } = useProductTracker({
    productId,
    tenantId: product.tenantId,
    sourceSection: isBestSelling ? "bestselling" : isList ? "listing" : "catalog",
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
    addToCart({
      id: product._id || product.id,
      title: product.title || product.name,
      price,
      image: imageUrl,
      tenantId: product.tenantId || 'main',
    }, 1);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleAddToCart(e);
    router.push('/checkout');
  };

  const isOutOfStock = 
    product.isOutOfStock === true ||
    product.inStock === false ||
    product.status === 'out_of_stock' ||
    (typeof product.stock === 'number' && product.stock <= 0) ||
    (typeof product.quantity === 'number' && product.quantity <= 0);

  if (isList) {
    return (
      <Link ref={trackRef} onClick={handleProductClick} prefetch={false} href={`/product/${productSlug}`} onMouseEnter={handleMouseEnter} onTouchStart={handleMouseEnter} className="group flex bg-white border border-gray-50 shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden cursor-default">
        <div className="w-40 h-40 bg-gray-50 flex items-center justify-center shrink-0 p-4 relative">
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
              <span className="bg-gray-900/90 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg border border-white/20">
                Out of Stock
              </span>
            </div>
          )}
          {imageUrl ? (
            <img src={getProductCardImageUrl(imageUrl)} alt={product.title} loading="lazy" decoding="async" onLoad={() => rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))} className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${isOutOfStock ? "opacity-70 grayscale-[30%]" : ""}`} />
          ) : (
            <div className="text-gray-300 text-xs">No image</div>
          )}
          {(isBestSelling && product.salesCount && product.salesCount > 20) && (
            <div className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10 shadow-sm flex items-center gap-1">
              🔥 {product.salesCount}+ Sold
            </div>
          )}
        </div>
        <div className="flex flex-col flex-1 p-5 justify-center">
          <h4 className="text-base font-semibold text-gray-900 mb-1 line-clamp-2" style={theme?.titleColor ? { color: theme.titleColor } : undefined}>{product.title || product.name}</h4>
          {product.shortDescription && <p className="text-sm text-gray-400 line-clamp-2 mb-3">{product.shortDescription}</p>}
          <div className="flex items-center gap-2">
            <span className="font-black text-gray-900 text-lg" style={{ color: theme?.priceColor || theme?.primaryColor || '#111827' }}>{theme?.currencySymbol || '৳'}{' '}{price.toLocaleString()}</span>
            {hasDiscount && <span className="text-sm text-gray-400 line-through">{theme?.currencySymbol || '৳'}{' '}{product.originalPrice.toLocaleString()}</span>}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div ref={trackRef} className="group flex flex-col bg-white border border-gray-50 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
      <Link onClick={handleProductClick} prefetch={false} href={`/product/${productSlug}`} onMouseEnter={handleMouseEnter} onTouchStart={handleMouseEnter} className="block cursor-default">
        {/* Image */}
        <div className="relative bg-gray-50 aspect-square flex items-center justify-center overflow-hidden">
          <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 flex items-start justify-between flex-wrap gap-1 z-10 pointer-events-none">
            {savePercent > 0 && (
              <span
                style={{
                  backgroundColor: theme?.discountBadgeColor || theme?.primaryColor || '#111827',
                  color: getContrastTextColor(theme?.discountBadgeColor || theme?.primaryColor || '#111827', theme?.discountBadgeTextColor || theme?.primaryTextColor),
                }}
                className="text-[9px] sm:text-[11px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-xs whitespace-nowrap"
              >
                {formatDiscountBadge({
                  theme,
                  language,
                  originalPrice: product.originalPrice,
                  price,
                  saveAmount: product.saveAmount,
                })}
              </span>
            )}
            {(isBestSelling && product.salesCount && product.salesCount > 20) && (
              <div className="bg-amber-500 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full shadow-sm flex items-center gap-1 whitespace-nowrap ml-auto">
                {product.salesCount}+ Sold
              </div>
            )}
          </div>
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
              <span className="bg-gray-900/90 text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-lg border border-white/20 backdrop-blur-md">
                Out of Stock
              </span>
            </div>
          )}
          {imageUrl ? (
            <img
              src={getProductCardImageUrl(imageUrl)}
              alt={product.title || product.name}
              loading="lazy"
              decoding="async"
              onLoad={() => rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))}
              className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ${isOutOfStock ? "opacity-70 grayscale-[30%]" : ""}`}
            />
          ) : (
            <div className="text-gray-200 text-sm">No image</div>
          )}
        </div>
      </Link>

      {/* Details */}
      <div className="flex flex-col flex-1 p-4">
        <Link onClick={handleProductClick} prefetch={false} href={`/product/${productSlug}`} onMouseEnter={handleMouseEnter} onTouchStart={handleMouseEnter} className="cursor-default">
          <h4 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2 mb-1.5 sm:mb-2 min-h-[34px] sm:min-h-[40px] hover:text-gray-600 transition-colors" style={theme?.titleColor ? { color: theme.titleColor } : undefined}>
            {product.title || product.name}
          </h4>
        </Link>
        <div className="flex items-center gap-2 mb-4">
          <span className="font-black text-gray-900 text-base" style={{ color: theme?.priceColor || theme?.primaryColor || '#111827' }}>{theme?.currencySymbol || '৳'}{' '}{price.toLocaleString()}</span>
          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through">{theme?.currencySymbol || '৳'}{' '}{product.originalPrice.toLocaleString()}</span>
          )}
        </div>

        {/* Add to Cart button - always visible, styled like the screenshot */}
        <button
          onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-auto w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-xl transition-all ${isOutOfStock ? 'bg-gray-200 border border-gray-300 text-gray-400 opacity-50 cursor-not-allowed' : 'hover:opacity-90 active:scale-95 cursor-pointer'}`}
          style={!isOutOfStock ? { backgroundColor: addToCartColor, color: getContrastTextColor(addToCartColor, theme?.buttonColors?.addToCartText || theme?.primaryTextColor) } : {}}
        >
          <ShoppingCart className="w-4 h-4" />{t('addToCart') || 'Add to Cart'}</button>
      </div>
    </div>
  );
}
