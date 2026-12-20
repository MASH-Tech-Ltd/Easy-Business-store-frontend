'use client';

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductCardActions from "./ProductCardActions";
import { getTranslation } from "@/utils/translations";
import { formatDiscountBadge, getContrastTextColor } from "@/utils/themeLabels";
import {
  getProductCardImageUrl,
  rememberLoadedProductImage,
  preloadProductMainImage,
} from "@/utils/imageOptimizer";
import { useProductTracker } from "@/hooks/useProductTracker";

interface ProductProps {
  product: any;
  isList?: boolean;
  isBestSelling?: boolean;
  theme?: any;
}

export default function Design02ProductCard({
  product,
  isList = false,
  isBestSelling = false,
  theme,
}: ProductProps) {
  const router = useRouter();
  const language = theme?.language || "en";
  const t = (key: any) => getTranslation(language, key);
  const price = product.discountedPrice || product.originalPrice || product.price || 0;
  const hasDiscount = product.originalPrice > (product.discountedPrice || 0);
  const savePercent = hasDiscount && product.originalPrice > 0
    ? Math.round(((product.originalPrice - price) / product.originalPrice) * 100)
    : 0;
  const primaryColor = theme?.primaryColor || "#111827";
  const productId = product._id || product.id;
  const productSlug = product.slug || productId;
  const imageUrl =
    product.images?.[0]?.secure_url ||
    product.image?.secure_url ||
    product.image;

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
        className="group flex bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-50 transition-all duration-300 overflow-hidden relative w-full"
      >
        <div className="w-48 h-48 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 relative">
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
              <span className="bg-gray-900/90 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg border border-white/20">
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
              onLoad={() =>
                rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))
              }
              className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${isOutOfStock ? "opacity-70 grayscale-[30%]" : ""}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              No Image
            </div>
          )}
          {isBestSelling && product.salesCount && product.salesCount > 20 && (
            <div className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10 shadow-sm flex items-center gap-1">
              🔥 {product.salesCount}+ Sold
            </div>
          )}
        </div>
        <div className="p-6 flex flex-col justify-center flex-1">
          <h4
            style={theme?.titleColor ? { color: theme.titleColor } : undefined}
            className="text-xl font-medium text-gray-900 group-hover:underline mb-2"
          >
            {product.title || product.name}
          </h4>
          {product.shortDescription && (
            <p className="text-sm text-gray-500 line-clamp-2 mb-4">
              {product.shortDescription}
            </p>
          )}
          <div className="mt-auto flex items-center gap-4">
            <span
              style={{ color: theme?.priceColor || theme?.primaryColor || "#111827" }}
              className="font-semibold text-gray-900 text-lg"
            >
              {theme?.currencySymbol || "৳"}{" "}
              {product.discountedPrice ||
                product.originalPrice ||
                product.price}
            </span>
            {product.originalPrice > (product.discountedPrice || 0) && (
              <span className="text-sm text-gray-400 line-through">
                {theme?.currencySymbol || "৳"} {product.originalPrice}
              </span>
            )}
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
      className="group block bg-white rounded-2xl border border-gray-50 shadow-sm hover:shadow-md p-2.5 sm:p-3 transition-all"
    >
      <div className="aspect-[4/5] bg-gray-50 rounded-2xl overflow-hidden mb-4 relative">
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
            onLoad={() =>
              rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))
            }
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${isOutOfStock ? "opacity-70 grayscale-[30%]" : ""}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-gray-400 text-sm">No Image</span>
          </div>
        )}
        <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-4 sm:right-4 flex justify-between gap-1 z-10 pointer-events-none">
          <div className="flex-1 flex justify-start overflow-hidden min-w-0">
            {hasDiscount && (
              <div
                style={{
                  backgroundColor: theme?.discountBadgeColor || primaryColor,
                  color: getContrastTextColor(theme?.discountBadgeColor || primaryColor, theme?.discountBadgeTextColor || theme?.primaryTextColor),
                }}
                className="px-1.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-xs font-bold uppercase tracking-wider rounded-sm shadow-sm truncate pointer-events-auto max-w-full"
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
          <div className="flex-1 flex justify-end overflow-hidden min-w-0">
            {isBestSelling && product.salesCount && product.salesCount > 20 && (
              <div className="px-1.5 py-0.5 sm:px-3 sm:py-1 bg-amber-500 text-white text-[9px] sm:text-xs font-bold uppercase tracking-wider rounded-sm shadow-sm truncate pointer-events-auto max-w-full">
                🔥 {product.salesCount}+ Sold
              </div>
            )}
          </div>
        </div>
        <div className="hidden lg:flex absolute inset-x-0 bottom-0 p-1.5 sm:p-2 bg-white/40 backdrop-blur-md border-t border-white/20 flex-col justify-end transition-all duration-300 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100">
          <ProductCardActions product={product} theme={theme} />
        </div>
      </div>
      <div className="lg:hidden mb-2.5">
        <ProductCardActions product={product} theme={theme} />
      </div>
      <h4
        style={theme?.titleColor ? { color: theme.titleColor } : undefined}
        className="text-xs sm:text-sm md:text-base lg:text-lg font-medium text-gray-900 group-hover:underline truncate"
      >
        {product.title || product.name}
      </h4>
      <div className="mt-1 sm:mt-2 flex items-center gap-2 sm:gap-3">
        <span
          style={{ color: theme?.priceColor || theme?.primaryColor || "#111827" }}
          className="text-xs sm:text-sm md:text-base font-semibold text-gray-900"
        >
          {theme?.currencySymbol || "৳"}{" "}
          {product.discountedPrice || product.originalPrice || product.price}
        </span>
        {product.originalPrice > (product.discountedPrice || 0) && (
          <span className="text-[11px] sm:text-xs md:text-sm text-gray-400 line-through">
            {theme?.currencySymbol || "৳"} {product.originalPrice}
          </span>
        )}
      </div>
    </Link>
  );
}
