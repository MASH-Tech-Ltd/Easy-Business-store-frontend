'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProductCardActions03 from './ProductCardActions';
import { getTranslation } from '@/utils/translations';
import { formatDiscountBadge, getContrastTextColor } from '@/utils/themeLabels';
import {
  getProductCardImageUrl,
  rememberLoadedProductImage,
  preloadProductMainImage,
} from '@/utils/imageOptimizer';
import { useProductTracker } from '@/hooks/useProductTracker';

interface ProductProps {
  product: any;
  isList?: boolean;
  isBestSelling?: boolean;
  theme?: any;
}

export default function Design03ProductCard({ product, isList = false, isBestSelling = false, theme }: ProductProps) {
  const router = useRouter();
  const language = theme?.language || 'en';
  const t = (key: any) => getTranslation(language, key);
  const productId = product._id || product.id;
  const productSlug = product.slug || productId;
  const imageUrl = product.images?.[0]?.secure_url || product.image?.secure_url || product.image;
  const price = product.discountedPrice || product.originalPrice || product.price;
  const hasDiscount = product.originalPrice > (product.discountedPrice || 0);
  const savePercent = hasDiscount && product.originalPrice > 0
    ? Math.round(((product.originalPrice - price) / product.originalPrice) * 100)
    : 0;
  const primaryColor = theme?.primaryColor || '#111827';

  const { trackRef, handleProductClick } = useProductTracker({
    productId,
    tenantId: product.tenantId,
    sourceSection: isBestSelling ? "bestselling" : isList ? "listing" : "catalog",
  });

  const isOutOfStock = 
    product.isOutOfStock === true ||
    product.inStock === false ||
    product.status === 'out_of_stock' ||
    (typeof product.stock === 'number' && product.stock <= 0) ||
    (typeof product.quantity === 'number' && product.quantity <= 0);

  const handleMouseEnter = () => {
    if (imageUrl) {
      rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl));
      preloadProductMainImage(imageUrl);
    }
    try {
      router.prefetch(`/product/${productSlug}`);
    } catch {}
  };

  if (isList) {
    return (
      <Link
        ref={trackRef}
        onClick={handleProductClick}
        prefetch={false}
        href={`/product/${productSlug}`}
        onMouseEnter={handleMouseEnter}
        onTouchStart={handleMouseEnter}
        className="group flex bg-[#050505] border border-white/10 hover:border-cyan-400 transition-colors duration-300 w-full rounded-none"
      >
        <div className="w-48 h-48 bg-[#111] border-r border-white/10 flex items-center justify-center shrink-0 relative p-4 group-hover:bg-black transition-colors">
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
              <span className="bg-black/90 text-white text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 border border-white/30">
                [ OUT OF STOCK ]
              </span>
            </div>
          )}
          {imageUrl ? (
            <img src={getProductCardImageUrl(imageUrl)} alt={product.title || product.name} loading="lazy" decoding="async" onLoad={() => rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))} className={`w-full h-full object-contain mix-blend-luminosity group-hover:mix-blend-normal transition-all duration-300 ${isOutOfStock ? "opacity-60 grayscale" : ""}`} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs font-mono uppercase tracking-widest">No Signal</div>
          )}
          {(isBestSelling && product.salesCount && product.salesCount > 20) && (
            <div className="absolute top-0 right-0 bg-amber-500 text-black px-2 py-1 text-[10px] font-black uppercase tracking-widest z-10">
              🔥 {product.salesCount}+ SOLD
            </div>
          )}
          {hasDiscount && (
            <div
              style={{
                backgroundColor: theme?.discountBadgeColor || primaryColor,
                color: getContrastTextColor(theme?.discountBadgeColor || primaryColor, theme?.discountBadgeTextColor || theme?.primaryTextColor),
              }}
              className="absolute top-0 left-0 px-2 py-1 text-[10px] font-black uppercase tracking-widest border-r border-b border-white/20"
            >
              {formatDiscountBadge({
                theme,
                language,
                originalPrice: product.originalPrice,
                price,
                saveAmount: product.saveAmount,
              })}
            </div>
          )}
        </div>
        <div className="p-6 flex flex-col justify-center flex-1">
          <div className="text-[10px] text-cyan-400 font-mono mb-2 uppercase tracking-widest">ID: {product._id?.substring(0,8) || product.id?.substring(0,8) || 'UNK'}</div>
          <h4
            style={theme?.titleColor ? { color: theme.titleColor } : undefined}
            className="text-xl font-black uppercase tracking-tighter text-white mb-2"
          >{product.title || product.name}</h4>
          {product.shortDescription && (
            <p className="text-sm text-gray-500 line-clamp-2 mb-4 font-mono">{product.shortDescription}</p>
          )}
          <div className="mt-auto flex items-end gap-3">
            <span
              style={theme?.priceColor ? { color: theme.priceColor } : undefined}
              className="font-black text-white text-2xl tracking-tighter"
            >{theme?.currencySymbol || '৳'}{' '}{price}</span>
            {hasDiscount && <span className="text-sm text-gray-600 line-through font-mono mb-1">{theme?.currencySymbol || '৳'}{' '}{product.originalPrice}</span>}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div ref={trackRef} className="group block relative h-full bg-[#050505] hover:bg-black transition-colors">
      <Link
        onClick={handleProductClick}
        prefetch={false}
        href={`/product/${productSlug}`}
        onMouseEnter={handleMouseEnter}
        onTouchStart={handleMouseEnter}
        className="block"
      >
        <div className="aspect-square bg-[#111] relative border-b border-white/10 p-6 overflow-hidden">
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
              <span className="bg-black/90 text-white text-[10px] font-black uppercase tracking-[0.2em] px-3.5 py-1.5 border border-white/30">
                [ OUT OF STOCK ]
              </span>
            </div>
          )}
          {imageUrl ? (
            <img src={getProductCardImageUrl(imageUrl)} alt={product.title || product.name} loading="lazy" decoding="async" onLoad={() => rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))} className={`w-full h-full object-contain mix-blend-luminosity group-hover:mix-blend-normal transition-all duration-500 scale-95 group-hover:scale-105 ${isOutOfStock ? "opacity-60 grayscale" : ""}`} />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-gray-600 text-xs font-mono uppercase tracking-widest">No Signal</span>
            </div>
          )}
          
          <div className="absolute top-2 sm:top-4 left-0 right-0 flex items-start justify-between flex-wrap gap-1 z-10 pointer-events-none">
            {hasDiscount && (
              <div
                style={{
                  backgroundColor: theme?.discountBadgeColor || primaryColor,
                  color: getContrastTextColor(theme?.discountBadgeColor || primaryColor, theme?.discountBadgeTextColor || theme?.primaryTextColor),
                }}
                className="px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest border-y border-r border-white/20 whitespace-nowrap"
              >
                {formatDiscountBadge({
                  theme,
                  language,
                  originalPrice: product.originalPrice,
                  price,
                  saveAmount: product.saveAmount,
                })}
              </div>
            )}
            
            {(isBestSelling && product.salesCount && product.salesCount > 20) && (
              <div className="bg-amber-500 text-black px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest whitespace-nowrap ml-auto">
                🔥 {product.salesCount}+ SOLD
              </div>
            )}
          </div>
          
          {/* Tech crosshairs */}
          <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-white/30" />
          <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-white/30" />
          <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-white/30" />
          <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-white/30" />
        </div>
      </Link>

      {/* Mobile: show action buttons below image and above title/price */}
      <div className="md:hidden border-b border-white/10">
        <ProductCardActions03 product={product} theme={theme} />
      </div>

      <Link
        onClick={handleProductClick}
        prefetch={false}
        href={`/product/${productSlug}`}
        onMouseEnter={handleMouseEnter}
        onTouchStart={handleMouseEnter}
        className="block"
      >
        <div className="p-6">
          <div className="text-[10px] text-gray-500 font-mono mb-2 uppercase tracking-widest flex justify-between">
            <span>SKU</span>
            <span>{product._id?.substring(0,6) || product.id?.substring(0,6) || 'N/A'}</span>
          </div>
          <h4
            style={theme?.titleColor ? { color: theme.titleColor } : undefined}
            className="text-lg font-black uppercase tracking-tighter text-white truncate mb-2"
          >{product.title || product.name}</h4>
          <div className="flex items-center gap-3">
            <span
              style={theme?.priceColor ? { color: theme.priceColor } : undefined}
              className="font-black text-cyan-400 tracking-tighter text-xl"
            >{theme?.currencySymbol || '৳'}{' '}{price}</span>
            {hasDiscount && <span className="text-xs text-gray-600 line-through font-mono">{theme?.currencySymbol || '৳'}{' '}{product.originalPrice}</span>}
          </div>
        </div>
      </Link>
      
      {/* Brutalist hover actions block (desktop only) */}
      <div className="hidden md:block absolute top-0 left-0 w-full h-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10">
         <div className="absolute bottom-0 left-0 w-full p-4 pointer-events-auto">
            <ProductCardActions03 product={product} theme={theme} />
         </div>
      </div>
    </div>
  );
}
