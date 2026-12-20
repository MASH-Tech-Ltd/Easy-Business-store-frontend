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

export default function ProductCard05({ product, isList = false, isBestSelling = false, theme }: { product: any; isList?: boolean; isBestSelling?: boolean; theme?: any }) {
  const language = theme?.language || "en";
  const t = (key: any) => getTranslation(language || 'en', key);

  const { addToCart } = useCart();
  const router = useRouter();

  const imageUrl = product.images?.[0]?.secure_url || product.image?.secure_url || product.image || '';
  const price = product.discountedPrice || product.originalPrice || product.price || 0;
  const hasDiscount = product.originalPrice && product.originalPrice > price;
  const savePercent = hasDiscount ? Math.round(((product.originalPrice - price) / product.originalPrice) * 100) : 0;
  const productSlug = product.slug || product._id || product.id;
  const productId = product._id || product.id;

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
    e.preventDefault(); e.stopPropagation();
    addToCart({
      id: product._id || product.id,
      title: product.title || product.name,
      price,
      image: imageUrl,
      tenantId: product.tenantId || 'main',
    }, 1);
  };

  const isOutOfStock = 
    product.isOutOfStock === true ||
    product.inStock === false ||
    product.status === 'out_of_stock' ||
    (typeof product.stock === 'number' && product.stock <= 0) ||
    (typeof product.quantity === 'number' && product.quantity <= 0);

  if (isList) {
    return (
      <Link ref={trackRef} onClick={handleProductClick} prefetch={false} href={`/product/${productSlug}`} onMouseEnter={handleMouseEnter} onTouchStart={handleMouseEnter} className="group flex bg-white rounded-2xl overflow-hidden hover:bg-gray-50 transition-all border border-gray-50 shadow-sm hover:shadow-md">
        <div className="w-48 h-48 bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden mix-blend-multiply p-4 relative">
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
              <span className="bg-gray-900/90 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg border border-white/20">
                Out of Stock
              </span>
            </div>
          )}
          {imageUrl ? (
            <img src={getProductCardImageUrl(imageUrl)} alt={product.title} loading="lazy" decoding="async" onLoad={() => rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))} className={`w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500 ${isOutOfStock ? "opacity-70 grayscale-[30%]" : ""}`} />
          ) : (
            <div className="text-gray-300 text-xs font-medium uppercase tracking-widest">No image</div>
          )}
          {(isBestSelling && product.salesCount && product.salesCount > 20) && (
            <div className="absolute top-4 right-4 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10 shadow-sm flex items-center gap-1">
              🔥 {product.salesCount}+ Sold
            </div>
          )}
        </div>
        <div className="flex flex-col flex-1 p-6 justify-center">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{product.brand || 'Minimal'}</div>
          <h4
            style={theme?.titleColor ? { color: theme.titleColor } : undefined}
            className="text-lg font-medium text-gray-900 mb-2 line-clamp-2"
          >{product.title || product.name}</h4>
          {product.shortDescription && <p className="text-sm text-gray-500 line-clamp-2 mb-4 leading-relaxed">{product.shortDescription}</p>}
          <div className="flex items-center gap-3 mb-6">
            <span
              style={{ color: theme?.priceColor || theme?.primaryColor || '#111827' }}
              className="font-semibold text-gray-900 text-xl"
            >{theme?.currencySymbol || '৳'}{' '}{price.toLocaleString()}</span>
            {hasDiscount && <span className="text-sm text-gray-400 line-through">{theme?.currencySymbol || '৳'}{' '}{product.originalPrice.toLocaleString()}</span>}
          </div>
          <button 
            onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart} 
            disabled={isOutOfStock}
            style={!isOutOfStock ? { backgroundColor: theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827', borderColor: theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827', color: getContrastTextColor(theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827', theme?.buttonColors?.addToCartText || theme?.primaryTextColor) } : {}}
            className={`self-start px-6 py-2.5 text-sm font-semibold rounded-full transition-all ${isOutOfStock ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400 border border-gray-300" : "hover:opacity-90 cursor-pointer"}`}
          >
            {getThemeLabel(theme, 'addToCart', t('addToCart') || 'Add to Cart')}
          </button>
        </div>
      </Link>
    );
  }

  return (
    <div ref={trackRef} className="group flex flex-col bg-white rounded-2xl border border-gray-50 shadow-sm hover:shadow-md p-2.5 sm:p-3 overflow-hidden transition-all duration-300">
      <Link onClick={handleProductClick} prefetch={false} href={`/product/${productSlug}`} onMouseEnter={handleMouseEnter} onTouchStart={handleMouseEnter} className="block relative aspect-[4/5] bg-[#F8F9FA] rounded-2xl overflow-hidden mb-5">
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 right-2 sm:right-3 flex justify-between items-start flex-nowrap gap-1 sm:gap-2 z-10 pointer-events-none overflow-hidden">
          {savePercent > 0 && (
            <span
              style={{
                backgroundColor: theme?.discountBadgeColor || theme?.primaryColor || '#111827',
                color: getContrastTextColor(theme?.discountBadgeColor || theme?.primaryColor || '#111827', theme?.discountBadgeTextColor || theme?.primaryTextColor),
              }}
              className="text-[8px] sm:text-[9px] lg:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 lg:px-3 py-0.5 sm:py-1 lg:py-1.5 rounded-full shadow-sm pointer-events-auto whitespace-nowrap"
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
            <span className="bg-amber-500 text-white text-[8px] sm:text-[9px] lg:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 lg:px-3 py-0.5 sm:py-1 lg:py-1.5 rounded-full shadow-sm pointer-events-auto whitespace-nowrap">
              {product.salesCount}+ Sold
            </span>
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
          <img src={getProductCardImageUrl(imageUrl)} alt={product.title || product.name} loading="lazy" decoding="async" onLoad={() => rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))} className={`w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-out ${isOutOfStock ? "opacity-70 grayscale-[30%]" : ""}`} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs font-medium uppercase tracking-widest">No image</div>
        )}
        
        {/* Hover Add to Cart (desktop only) */}
        <div className="hidden md:block absolute inset-x-4 bottom-4 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-20">
          <button 
            onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart} 
            disabled={isOutOfStock}
            style={!isOutOfStock ? { backgroundColor: theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827', color: getContrastTextColor(theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827', theme?.buttonColors?.addToCartText || theme?.primaryTextColor) } : {}}
            className={`w-full py-3.5 text-sm font-semibold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 ${isOutOfStock ? "bg-gray-400 text-white cursor-not-allowed opacity-50 pointer-events-none" : "hover:opacity-90 cursor-pointer"}`}
          >
            <ShoppingCart className="w-4 h-4" />{getThemeLabel(theme, 'addToCart', t('addToCart') || 'Add to Cart')}</button>
        </div>
      </Link>

      {/* Mobile Add to Cart below image and above title/price */}
      <div className="md:hidden mb-3">
        <button 
          onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart} 
          disabled={isOutOfStock}
          style={!isOutOfStock ? { backgroundColor: theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827', color: 'var(--primary-foreground, #ffffff)' } : {}}
          className={`w-full py-2.5 text-xs font-semibold rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 ${isOutOfStock ? "bg-gray-400 text-white cursor-not-allowed opacity-50 pointer-events-none" : "hover:opacity-90 cursor-pointer"}`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />{getThemeLabel(theme, 'addToCart', t('addToCart') || 'Add to Cart')}</button>
      </div>

      <div className="flex flex-col px-1">
        <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{product.brand || 'Minimal'}</div>
        <Link onClick={handleProductClick} prefetch={false} href={`/product/${productSlug}`} onMouseEnter={handleMouseEnter} onTouchStart={handleMouseEnter}>
          <h4
            style={theme?.titleColor ? { color: theme.titleColor } : undefined}
            className="text-xs sm:text-sm md:text-[15px] font-medium text-gray-900 line-clamp-1 mb-1.5 sm:mb-2 hover:text-gray-600 transition-colors"
          >
            {product.title || product.name}
          </h4>
        </Link>
        <div className="flex items-center gap-2.5">
          <span
            style={{ color: theme?.priceColor || theme?.primaryColor || '#111827' }}
            className="font-semibold text-gray-900 text-base"
          >{theme?.currencySymbol || '৳'}{' '}{price.toLocaleString()}</span>
          {hasDiscount && <span className="text-xs text-gray-400 line-through">{theme?.currencySymbol || '৳'}{' '}{product.originalPrice.toLocaleString()}</span>}
        </div>
      </div>
    </div>
  );
}
